/**
 * Deterministic, evidence-aware recommendation engine.
 * Pure JavaScript: no React, storage, network, or AI dependencies.
 */
export const ENGINE_VERSION = "1.1.0";

const DEFAULTS = Object.freeze({
  minEvidenceCoverage: 0.6,
  minFit: 0.6,
  baselineFacts: ["trust.baselineSafety", "trust.recognition"],
  asOf: null,
  preferencePaths: {},
});

const FACT_PATHS = Object.freeze({
  curriculum: "curricula",
  teachingApproach: "learning.teachingApproach",
  assessment: "learning.assessment",
  languageMedium: "languages.mediumOfInstruction",
  additionalLanguages: "languages.additionalLanguages",
  inclusion: "trust.inclusionSupport",
  coCurricular: "learning.coCurricular",
  communicationLanguage: "languages.parentCommunication",
  schoolFormat: "practical.formats",
});

const SOURCE_TYPES = new Set(["official_document", "school_website", "school_contact", "site_visit", "regulator", "third_party"]);
const PRIORITIES = new Set(["must_have", "preferred", "optional", "nice_to_have"]);
const DELIVERY_TYPES = new Set(["timetabled_subject", "club", "external_provider"]);
const CONSTRAINTS = new Set([
  "within_commute_limit", "within_budget", "medium_or_language_arrangement",
  "school_format", "recognised_pathway", "accessibility_or_learning_support",
  "transport_available", "safeguarding_evidence",
]);

const get = (obj, path) => path.split(".").reduce((v, k) => v?.[k], obj);
const list = value => Array.isArray(value) ? value : value == null ? [] : [value];
const norm = value => String(value ?? "").trim().toLocaleLowerCase();
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const reason = (code, outcome, path, source = null, meta = {}) => ({ code, outcome, path, source, ...meta });

function readFact(school, path, asOf) {
  const fact = get(school, path);
  if (!isObject(fact) || !("status" in fact)) return { status: "unverified", fact: fact ?? null };
  if (fact.status !== "verified" || fact.value === null || fact.value === undefined) return { status: "unverified", fact };
  const source = fact.source;
  if (!isObject(source) || !SOURCE_TYPES.has(source.type) || typeof source.reference !== "string" || !source.reference.trim() || !isDate(fact.verifiedOn)) {
    return { status: "unverified", fact, invalidEvidence: true };
  }
  if (fact.validUntil !== undefined && (!isDate(fact.validUntil) || fact.validUntil < fact.verifiedOn)) return { status: "unverified", fact, invalidEvidence: true };
  if (asOf && isDate(asOf) && fact.validUntil && fact.validUntil < asOf) return { status: "stale", fact };
  return { status: "verified", value: fact.value, fact };
}

function factFilter(path, result, pass, passCode, failCode) {
  if (result.status !== "verified") return reason(result.status === "stale" ? "FACT_STALE" : "FACT_UNCONFIRMED", "unconfirmed", path, result.fact?.source ?? null);
  return reason(pass ? passCode : failCode, pass ? "pass" : "fail", path, result.fact?.source ?? null);
}

function recognitionPass(value) {
  if (value === true) return true;
  if (!isObject(value)) return false;
  if (typeof value.recognized === "boolean") return value.recognized;
  if (typeof value.isRecognized === "boolean") return value.isRecognized;
  if (typeof value.status === "string") return ["recognized", "approved", "affiliated", "valid"].includes(norm(value.status));
  return false;
}

function safetyPass(value) {
  if (value === true) return true;
  if (!isObject(value)) return false;
  if (typeof value.meetsBaseline === "boolean") return value.meetsBaseline;
  if (typeof value.compliant === "boolean") return value.compliant;
  if (typeof value.passed === "boolean") return value.passed;
  return false;
}

function evaluateBaseline(school, config) {
  const filters = [];
  let held = false;
  let failed = false;
  for (const path of config.baselineFacts) {
    const fact = readFact(school, path, config.asOf);
    if (fact.status !== "verified") {
      held = true;
      filters.push(reason(fact.status === "stale" ? "BASELINE_EVIDENCE_STALE" : "BASELINE_EVIDENCE_UNCONFIRMED", "unconfirmed", path, fact.fact?.source ?? null));
      continue;
    }
    const pass = path.endsWith("recognition") ? recognitionPass(fact.value) :
      path.endsWith("baselineSafety") ? safetyPass(fact.value) : fact.value === true;
    if (!pass) failed = true;
    filters.push(reason(pass ? "BASELINE_REQUIREMENT_MET" : "BASELINE_REQUIREMENT_NOT_MET", pass ? "pass" : "fail", path, fact.fact?.source ?? null));
  }
  return { filters, held, failed };
}

function evaluateAdmission(family, school, config) {
  const filters = [];
  const checks = [
    ["grade", "gradesOffered", family.admission?.grade],
    ["session", "admission.sessions", family.admission?.session],
  ];
  for (const [id, path, wanted] of checks) {
    if (!wanted) continue;
    const fact = readFact(school, path, config.asOf);
    if (fact.status !== "verified") filters.push(reason("ADMISSION_OPTION_UNCONFIRMED", "unconfirmed", path, fact.fact?.source ?? null, { id }));
    else {
      const pass = list(fact.value).some(v => norm(v) === norm(wanted));
      filters.push(reason(pass ? "ADMISSION_OPTION_AVAILABLE" : "ADMISSION_OPTION_UNAVAILABLE", pass ? "pass" : "fail", path, fact.fact?.source ?? null, { id }));
    }
  }
  return filters;
}

function evaluateBudget(family, school, config) {
  const budget = family.constraints?.annualBudgetINR;
  if (!isObject(budget) || budget.amount === undefined || budget.amount === null) return null;
  if (typeof budget.amount !== "number" || !Number.isFinite(budget.amount) || budget.amount < 0) {
    return reason("BUDGET_INPUT_INVALID", "unconfirmed", "constraints.annualBudgetINR");
  }
  if (typeof budget.includesTransport !== "boolean") {
    return reason("BUDGET_SCOPE_UNSPECIFIED", "unconfirmed", "constraints.annualBudgetINR.includesTransport");
  }
  const paths = ["fees.tuitionAnnualINR", "fees.mandatoryAnnualFeesINR"];
  if (budget.includesTransport) paths.push("fees.transportAnnualINR");
  const items = paths.map(path => ({ path, ...readFact(school, path, config.asOf) }));
  const year = readFact(school, "fees.feeYear", config.asOf);
  const unknown = items.filter(item => item.status !== "verified");
  if (year.status !== "verified") unknown.push({ path: "fees.feeYear", ...year });
  const invalidAmounts = items.filter(item => item.status === "verified" && (typeof item.value !== "number" || !Number.isFinite(item.value) || item.value < 0));
  if (invalidAmounts.length) unknown.push(...invalidAmounts.map(item => ({ ...item, status: "unverified" })));
  const requestedYear = budget.feeYear;
  if (requestedYear && year.status === "verified" && norm(year.value) !== norm(requestedYear)) {
    return reason("FEE_YEAR_MISMATCH", "unconfirmed", "fees.feeYear", year.fact?.source ?? null, { requestedYear, schoolFeeYear: year.value });
  }
  if (unknown.length) return reason("BUDGET_TOTAL_UNCONFIRMED", "unconfirmed", "fees", unknown.map(item => item.fact?.source).filter(Boolean));
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const oneTime = readFact(school, "fees.oneTimeFeesINR", config.asOf);
  return reason(total <= budget.amount ? "BUDGET_WITHIN_LIMIT" : "BUDGET_EXCEEDED", total <= budget.amount ? "pass" : "fail", "fees", items.map(item => item.fact.source), {
    knownAnnualTotalINR: total,
    feeYear: year.value,
    oneTimeFees: oneTime.status === "verified" && typeof oneTime.value === "number" && Number.isFinite(oneTime.value)
      ? { status: "verified", amountINR: oneTime.value, source: oneTime.fact.source }
      : { status: "unconfirmed" },
  });
}

function valuesMatch(preference, factValue, key) {
  const wanted = norm(preference.value ?? preference.language);
  if (key === "additionalLanguages") {
    return list(factValue).some(entry => {
      const language = typeof entry === "string" ? entry : entry?.language;
      const delivery = typeof entry === "object" ? entry?.delivery : undefined;
      const accepted = preference.acceptableDelivery;
      const deliveryOK = !Array.isArray(accepted) || accepted.length === 0 || accepted.includes(delivery);
      return norm(language) === wanted && deliveryOK;
    });
  }
  return list(factValue).some(value => norm(value) === wanted);
}

function evaluatePreferences(family, school, config) {
  const rows = [];
  const exclusions = [];
  let totalWeight = 0, knownWeight = 0, earnedWeight = 0;
  for (const [key, items] of Object.entries(family.preferences ?? {})) {
    const path = config.preferencePaths[key] ?? FACT_PATHS[key];
    if (!path) continue;
    for (const preference of list(items)) {
      if (!isObject(preference)) continue;
      const value = preference.value ?? preference.language;
      if (value == null || String(value).trim() === "") continue;
      const priority = preference.priority ?? "preferred";
      if (!PRIORITIES.has(priority)) continue;
      const domain = preference.domain ?? key;
      const baseWeight = family.weights?.[domain] ?? 1;
      const weight = typeof baseWeight === "number" && Number.isFinite(baseWeight) && baseWeight >= 0
        ? baseWeight * (priority === "optional" || priority === "nice_to_have" ? 0.25 : 1)
        : 0;
      if (weight === 0) continue;
      totalWeight += weight;
      const fact = readFact(school, path, config.asOf);
      if (fact.status !== "verified") {
        const row = { key, domain, value, priority, outcome: "unknown", weight, status: fact.status, source: fact.fact?.source ?? null };
        rows.push(row);
        exclusions.push(reason(fact.status === "stale" ? "PREFERENCE_FACT_STALE" : "PREFERENCE_FACT_UNCONFIRMED", "unconfirmed", path, fact.fact?.source ?? null, { id: key }));
        if (priority === "must_have") exclusions.push(reason("MUST_HAVE_UNCONFIRMED", "unconfirmed", path, fact.fact?.source ?? null, { id: key }));
        continue;
      }
      knownWeight += weight;
      const matched = valuesMatch(preference, fact.value, key);
      if (matched) earnedWeight += weight;
      rows.push({ key, domain, value, priority, outcome: matched ? "match" : "gap", weight, status: "verified", source: fact.fact.source });
      if (!matched && priority === "must_have") exclusions.push(reason("MUST_HAVE_NOT_MET", "fail", path, fact.fact.source, { id: key }));
    }
  }
  return {
    rows, exclusions, totalWeight, knownWeight, earnedWeight,
    evidenceCoverage: totalWeight > 0 ? knownWeight / totalWeight : 0,
    fit: knownWeight > 0 ? earnedWeight / knownWeight : null,
    hasUnknownMustHave: exclusions.some(item => item.code === "MUST_HAVE_UNCONFIRMED"),
  };
}

function evaluateConstraint(key, family, school, config) {
  if (!CONSTRAINTS.has(key)) return reason("CONSTRAINT_UNSUPPORTED", "unconfirmed", "constraints." + key, null, { id: key });
  if (key === "within_budget") return evaluateBudget(family, school, config) ?? reason("BUDGET_NOT_SPECIFIED", "unconfirmed", "constraints.annualBudgetINR", null, { id: key });
  if (key === "within_commute_limit") return reason("COMMUTE_NOT_ASSESSED", "unconfirmed", "practical.commute", null, { id: key });
  if (key === "safeguarding_evidence") {
    const fact = readFact(school, "trust.baselineSafety", config.asOf);
    return fact.status === "verified" ? factFilter("trust.baselineSafety", fact, safetyPass(fact.value), "SAFEGUARDING_EVIDENCE_PRESENT", "SAFEGUARDING_EVIDENCE_NOT_MET") : reason("SAFEGUARDING_EVIDENCE_UNCONFIRMED", "unconfirmed", "trust.baselineSafety", fact.fact?.source ?? null, { id: key });
  }
  if (key === "recognised_pathway") {
    const fact = readFact(school, "trust.recognition", config.asOf);
    return fact.status === "verified" ? factFilter("trust.recognition", fact, recognitionPass(fact.value), "RECOGNISED_PATHWAY", "RECOGNITION_NOT_CONFIRMED") : reason("RECOGNITION_UNCONFIRMED", "unconfirmed", "trust.recognition", fact.fact?.source ?? null, { id: key });
  }
  const mapping = {
    school_format: ["practical.formats", family.preferences?.schoolFormat],
    transport_available: ["practical.transportAvailable", null],
    accessibility_or_learning_support: ["trust.inclusionSupport", family.preferences?.inclusion],
    medium_or_language_arrangement: ["languages.mediumOfInstruction", family.preferences?.languageMedium],
  };
  const [path, prefs] = mapping[key];
  const fact = readFact(school, path, config.asOf);
  if (fact.status !== "verified") return reason("CONSTRAINT_FACT_UNCONFIRMED", "unconfirmed", path, fact.fact?.source ?? null, { id: key });
  if (key === "transport_available") return factFilter(path, fact, fact.value === true, "TRANSPORT_AVAILABLE", "TRANSPORT_UNAVAILABLE");
  if (key === "accessibility_or_learning_support") {
    const wants = list(prefs).filter(p => p?.priority === "must_have");
    const pass = wants.length ? wants.every(p => valuesMatch(p, fact.value, "inclusion")) : Boolean(fact.value);
    return factFilter(path, fact, pass, "SUPPORT_ARRANGEMENT_MATCH", "SUPPORT_ARRANGEMENT_NOT_MET");
  }
  const wants = list(prefs).filter(p => p?.priority === "must_have");
  if (!wants.length) return reason("CONSTRAINT_NEEDS_PREFERENCE_DETAIL", "unconfirmed", path, fact.fact?.source ?? null, { id: key });
  const pass = wants.every(p => valuesMatch(p, fact.value, key === "school_format" ? "schoolFormat" : "languageMedium"));
  return factFilter(path, fact, pass, "ARRANGEMENT_MATCH", "ARRANGEMENT_NOT_MET");
}

function evaluateConstraints(family, school, config) {
  const filters = [];
  for (const key of list(family.constraints?.mustHaves)) filters.push({ ...evaluateConstraint(key, family, school, config), constraintType: "must_have" });
  for (const key of list(family.constraints?.dealBreakers)) filters.push({ ...evaluateConstraint(key, family, school, config), constraintType: "deal_breaker" });
  return filters;
}

function evaluateSchool(family, school, config) {
  const baseline = evaluateBaseline(school, config);
  const admission = evaluateAdmission(family, school, config);
  const budget = evaluateBudget(family, school, config);
  const preferences = evaluatePreferences(family, school, config);
  const constraints = evaluateConstraints(family, school, config);
  const filters = [...baseline.filters, ...admission, ...(budget ? [budget] : []), ...preferences.exclusions, ...constraints];
  const failed = baseline.failed || filters.some(item => item.outcome === "fail");
  const unconfirmed = baseline.held || filters.some(item => item.outcome === "unconfirmed") || preferences.hasUnknownMustHave;
  let group;
  if (failed) group = "excluded";
  else if (unconfirmed) group = "needsVerification";
  else if (preferences.evidenceCoverage < config.minEvidenceCoverage || preferences.fit === null) group = "insufficientEvidence";
  else if (preferences.fit >= config.minFit) group = "recommended";
  else group = "partial";
  return {
    schoolId: school.id,
    schoolName: school.name,
    group,
    fit: preferences.fit === null || preferences.evidenceCoverage < config.minEvidenceCoverage ? null : Math.round(preferences.fit * 100),
    evidenceCoverage: Math.round(preferences.evidenceCoverage * 100),
    evidence: { knownWeight: preferences.knownWeight, totalWeight: preferences.totalWeight },
    matches: preferences.rows.filter(row => row.outcome === "match"),
    gaps: preferences.rows.filter(row => row.outcome === "gap"),
    unknowns: preferences.rows.filter(row => row.outcome === "unknown"),
    filters,
    reasonCodes: [...new Set(filters.map(item => item.code))],
    engineVersion: ENGINE_VERSION,
    inputVersion: family.schemaVersion ?? null,
    demo: Boolean(school.demo),
  };
}

export function recommend(familyProfile, schools, options = {}) {
  const config = {
    ...DEFAULTS,
    ...options,
    baselineFacts: options.baselineFacts ?? DEFAULTS.baselineFacts,
    preferencePaths: { ...FACT_PATHS, ...(options.preferencePaths ?? {}) },
  };
  const family = isObject(familyProfile) ? familyProfile : {};
  const results = list(schools).map(school => evaluateSchool(family, school, config));
  const order = (a, b) => (b.fit ?? -1) - (a.fit ?? -1) || a.schoolName.localeCompare(b.schoolName);
  const groups = Object.fromEntries(["recommended", "partial", "needsVerification", "excluded", "insufficientEvidence"]
    .map(key => [key, results.filter(item => item.group === key).sort(order)]));
  return { engineVersion: ENGINE_VERSION, inputVersion: family.schemaVersion ?? null, ...groups, all: results };
}
