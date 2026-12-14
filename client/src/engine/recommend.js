/**
 * Deterministic, UI-independent recommendation engine.
 *
 * Inputs follow docs/DATA_CONTRACTS.md. This module deliberately does not read
 * localStorage, import React, call a network, or generate facts with an LLM.
 */
export const ENGINE_VERSION = '1.0.0';

const DEFAULTS = {
  minEvidenceCoverage: 0.6,
  minFit: 0.6,
  baselineFacts: ['trust.baselineSafety', 'trust.recognition'],
};

const DEFAULT_FACT_PATHS = {
  curriculum: 'curricula',
  teachingApproach: 'learning.teachingApproach',
  assessment: 'learning.assessment',
  languageMedium: 'languages.mediumOfInstruction',
  additionalLanguages: 'languages.additionalLanguages',
  inclusion: 'trust.inclusionSupport',
  coCurricular: 'learning.coCurricular',
  communicationLanguage: 'languages.parentCommunication',
  schoolFormat: 'practical.formats',
};

const get = (object, path) => path.split('.').reduce((value, key) => value?.[key], object);
const isVerified = fact => fact && fact.status === 'verified' && fact.value !== null && fact.value !== undefined;
const norm = value => String(value ?? '').trim().toLocaleLowerCase();
const list = value => Array.isArray(value) ? value : value == null ? [] : [value];

function valuesMatch(preference, factValue, key) {
  const wanted = norm(preference.value);
  if (key === 'additionalLanguages') {
    return list(factValue).some(entry => {
      const language = typeof entry === 'string' ? entry : entry?.language;
      const deliveryOK = !preference.acceptableDelivery?.length ||
        preference.acceptableDelivery.includes(entry?.delivery);
      return norm(language) === wanted && deliveryOK;
    });
  }
  return list(factValue).some(value => norm(value) === wanted);
}

function factResult(school, path) {
  const fact = get(school, path);
  if (!isVerified(fact)) return { outcome: 'unconfirmed', fact: fact ?? null };
  return { outcome: 'verified', value: fact.value, fact };
}

function filterResult(id, outcome, detail, source) {
  return { id, outcome, detail, source: source ?? null };
}

function evaluateBaseline(school, config) {
  const filters = [];
  let heldForVerification = false;
  let failed = false;
  for (const path of config.baselineFacts) {
    const result = factResult(school, path);
    if (result.outcome === 'unconfirmed') {
      heldForVerification = true;
      filters.push(filterResult(path, 'unconfirmed', 'Baseline information has not been verified.', result.fact?.source));
    } else if (result.value !== true) {
      failed = true;
      filters.push(filterResult(path, 'fail', 'A verified baseline requirement is not met.', result.fact?.source));
    } else {
      filters.push(filterResult(path, 'pass', 'Verified baseline requirement met.', result.fact?.source));
    }
  }
  return { filters, heldForVerification, failed };
}

function evaluateAdmission(family, school) {
  const filters = [];
  const grade = family.admission?.grade;
  const session = family.admission?.session;
  for (const [label, path, wanted] of [
    ['grade', 'gradesOffered', grade],
    ['session', 'admission.sessions', session],
  ]) {
    if (!wanted) continue;
    const result = factResult(school, path);
    if (result.outcome === 'unconfirmed') {
      filters.push(filterResult(label, 'unconfirmed', 'School information is not verified.', result.fact?.source));
    } else {
      const pass = list(result.value).some(value => norm(value) === norm(wanted));
      filters.push(filterResult(label, pass ? 'pass' : 'fail', pass ? 'The requested option is listed.' : 'The verified school information does not include the requested option.', result.fact?.source));
    }
  }
  return filters;
}

function evaluateBudget(family, school) {
  const budget = family.constraints?.annualBudgetINR;
  if (!budget || typeof budget.amount !== 'number' || !Number.isFinite(budget.amount)) return null;
  const feePaths = ['fees.tuitionAnnualINR', 'fees.mandatoryAnnualFeesINR'];
  if (budget.includesTransport) feePaths.push('fees.transportAnnualINR');
  const facts = feePaths.map(path => ({ path, ...factResult(school, path) }));
  const unknown = facts.filter(item => item.outcome !== 'verified');
  if (unknown.length) {
    return filterResult('annualBudget', 'unconfirmed', 'One or more required fee components are not verified; no total has been assumed.', unknown.map(item => item.fact?.source).filter(Boolean));
  }
  const total = facts.reduce((sum, item) => sum + Number(item.value), 0);
  const pass = total <= budget.amount;
  return filterResult('annualBudget', pass ? 'pass' : 'fail',
    pass ? 'Verified included fees are within the stated budget.' : 'Verified included fees exceed the stated budget.',
    facts.map(item => item.fact?.source).filter(Boolean));
}

function preferenceDimensions(family, school, config) {
  const rows = [];
  const exclusions = [];
  let totalWeight = 0;
  let knownWeight = 0;
  let earnedWeight = 0;
  const preferences = family.preferences ?? {};

  for (const [key, items] of Object.entries(preferences)) {
    const path = config.preferencePaths[key] ?? DEFAULT_FACT_PATHS[key];
    if (!path) continue;
    for (const preference of list(items)) {
      if (!preference || preference.value == null || preference.value === '') continue;
      const priority = preference.priority ?? 'preferred';
      const domain = preference.domain ?? key;
      const weight = Math.max(0, Number(family.weights?.[domain] ?? 1));
      if (weight === 0) continue;
      totalWeight += weight;
      const result = factResult(school, path);
      if (result.outcome !== 'verified') {
        rows.push({ key, domain, value: preference.value, priority, outcome: 'unknown', weight, source: result.fact?.source ?? null });
        continue;
      }
      knownWeight += weight;
      const matched = valuesMatch(preference, result.value, key);
      if (matched) earnedWeight += weight;
      const outcome = matched ? 'match' : 'gap';
      rows.push({ key, domain, value: preference.value, priority, outcome, weight, source: result.fact?.source ?? null });
      if (!matched && priority === 'must_have') {
        exclusions.push({ id: key, outcome: 'fail', detail: 'A verified school fact does not meet this must-have preference.', source: result.fact?.source ?? null });
      }
    }
  }

  return {
    rows,
    exclusions,
    totalWeight,
    knownWeight,
    earnedWeight,
    evidenceCoverage: totalWeight ? knownWeight / totalWeight : 0,
    fit: knownWeight ? earnedWeight / knownWeight : null,
    hasUnknownMustHave: rows.some(row => row.priority === 'must_have' && row.outcome === 'unknown'),
  };
}

function evaluateSchool(family, school, config) {
  const baseline = evaluateBaseline(school, config);
  const admission = evaluateAdmission(family, school);
  const budget = evaluateBudget(family, school);
  const preferences = preferenceDimensions(family, school, config);
  const filters = [...baseline.filters, ...admission, ...(budget ? [budget] : []), ...preferences.exclusions];

  const failed = baseline.failed ||
    filters.some(item => item.outcome === 'fail');
  const unconfirmed = baseline.heldForVerification ||
    filters.some(item => item.outcome === 'unconfirmed') ||
    preferences.hasUnknownMustHave;

  let group;
  if (failed) group = 'excluded';
  else if (unconfirmed) group = 'needsVerification';
  else if (preferences.evidenceCoverage < config.minEvidenceCoverage || preferences.fit === null) group = 'insufficientEvidence';
  else if (preferences.fit >= config.minFit) group = 'recommended';
  else group = 'partial';

  return {
    schoolId: school.id,
    schoolName: school.name,
    group,
    fit: preferences.fit === null || preferences.evidenceCoverage < config.minEvidenceCoverage ? null : Math.round(preferences.fit * 100),
    evidenceCoverage: Math.round(preferences.evidenceCoverage * 100),
    matches: preferences.rows.filter(row => row.outcome === 'match'),
    gaps: preferences.rows.filter(row => row.outcome === 'gap'),
    unknowns: preferences.rows.filter(row => row.outcome === 'unknown'),
    filters,
    engineVersion: ENGINE_VERSION,
    demo: Boolean(school.demo),
  };
}

/**
 * @param {object} familyProfile normalized family preferences and constraints
 * @param {object[]} schools campus records with evidence-wrapped facts
 * @param {object} options optional thresholds, baseline paths and preference paths
 */
export function recommend(familyProfile, schools, options = {}) {
  const config = { ...DEFAULTS, ...options,
    baselineFacts: options.baselineFacts ?? DEFAULTS.baselineFacts,
    preferencePaths: { ...DEFAULT_FACT_PATHS, ...(options.preferencePaths ?? {}) },
  };
  const results = (schools ?? []).map(school => evaluateSchool(familyProfile ?? {}, school, config));
  const order = (a, b) => (b.fit ?? -1) - (a.fit ?? -1) || a.schoolName.localeCompare(b.schoolName);
  for (const key of ['recommended', 'partial', 'needsVerification', 'excluded', 'insufficientEvidence']) {
    results.filter(item => item.group === key).sort(order);
  }
  return {
    engineVersion: ENGINE_VERSION,
    recommended: results.filter(item => item.group === 'recommended').sort(order),
    partial: results.filter(item => item.group === 'partial').sort(order),
    needsVerification: results.filter(item => item.group === 'needsVerification').sort(order),
    excluded: results.filter(item => item.group === 'excluded').sort(order),
    insufficientEvidence: results.filter(item => item.group === 'insufficientEvidence').sort(order),
    all: results,
  };
}
