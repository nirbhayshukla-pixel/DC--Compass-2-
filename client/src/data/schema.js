export const SCHEMA_VERSION = 1;
export const FACT_STATUSES = Object.freeze(["verified", "unverified", "pending", "not_available", "not_applicable"]);
export const SOURCE_TYPES = Object.freeze(["official_document", "school_website", "school_contact", "site_visit", "regulator", "third_party", "demo"]);
export const PREFERENCE_PRIORITIES = Object.freeze(["must_have", "preferred", "optional"]);
export const LANGUAGE_PRIORITIES = Object.freeze(["must_have", "nice_to_have"]);
export const LANGUAGE_DELIVERY = Object.freeze(["timetabled_subject", "club", "external_provider"]);
export const CONSTRAINT_KEYS = Object.freeze([
  "within_commute_limit", "within_budget", "medium_or_language_arrangement",
  "school_format", "recognised_pathway", "accessibility_or_learning_support",
  "transport_available", "safeguarding_evidence"
]);

const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isISODate = value => { if (typeof value !== "string") return false; const date = new Date(value); return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value; };
const err = (path, code, message) => ({ path, code, message });

export function effectiveFactStatus(fact, asOf) {
  if (!isObject(fact) || !FACT_STATUSES.includes(fact.status)) return "unverified";
  if (fact.status === "verified" && fact.validUntil && isISODate(asOf) && isISODate(fact.validUntil) && fact.validUntil < asOf) return "stale";
  return fact.status;
}

export function validateSchoolFact(fact, { asOf, demo = false } = {}) {
  const errors = [];
  if (!isObject(fact)) return { valid: false, errors: [err("$", "invalid_fact", "Fact must be an object.")] };
  if (!FACT_STATUSES.includes(fact.status)) errors.push(err("status", "invalid_status", "Unknown verification status."));
  if (fact.value === undefined) errors.push(err("value", "missing_value", "Use null when a value is unknown."));
  if (fact.verifiedOn !== undefined && !isISODate(fact.verifiedOn)) errors.push(err("verifiedOn", "invalid_date", "verifiedOn must be YYYY-MM-DD."));
  if (fact.validUntil !== undefined && !isISODate(fact.validUntil)) errors.push(err("validUntil", "invalid_date", "validUntil must be YYYY-MM-DD."));
  if (isISODate(fact.verifiedOn) && isISODate(fact.validUntil) && fact.validUntil < fact.verifiedOn) {
    errors.push(err("validUntil", "invalid_date_order", "validUntil cannot be earlier than verifiedOn."));
  }
  if (fact.status === "verified") {
    if (fact.value === null) errors.push(err("value", "verified_null", "A verified fact must have a value."));
    if (!isObject(fact.source) || !SOURCE_TYPES.includes(fact.source.type)) errors.push(err("source", "source_required", "A verified fact requires a recognised source."));
    else if (fact.source.type === "demo" || typeof fact.source.reference !== "string" || !fact.source.reference.trim()) errors.push(err("source.reference", "reference_required", "A verified non-demo fact requires a source reference."));
    if (!isISODate(fact.verifiedOn)) errors.push(err("verifiedOn", "verification_date_required", "A verified fact requires verifiedOn."));
  }
  if (demo) {
    if (fact.status === "verified") errors.push(err("status", "demo_never_verified", "Fictional demo facts cannot be marked verified."));
    if (fact.source?.type !== "demo") errors.push(err("source.type", "demo_source_required", "Demo facts must be labelled with source.type=demo."));
  }
  const effectiveStatus = effectiveFactStatus(fact, asOf);
  return { valid: errors.length === 0, errors, effectiveStatus };
}

function visitFacts(value, path, demo, asOf, errors) {
  if (!isObject(value) && !Array.isArray(value)) return;
  if (isObject(value) && "status" in value) {
    const result = validateSchoolFact(value, { demo, asOf });
    for (const item of result.errors) errors.push({ ...item, path: path + (item.path === "$" ? "" : "." + item.path) });
    return;
  }
  for (const [key, child] of Object.entries(value)) visitFacts(child, path ? path + "." + key : key, demo, asOf, errors);
}

export function validateSchoolRecord(school, { asOf } = {}) {
  const errors = [];
  if (!isObject(school)) return { valid: false, errors: [err("$", "invalid_school", "School must be an object.")] };
  if (typeof school.id !== "string" || !school.id.trim()) errors.push(err("id", "required", "School id is required."));
  if (typeof school.name !== "string" || !school.name.trim()) errors.push(err("name", "required", "School name is required."));
  if (school.demo !== true && school.demo !== false) errors.push(err("demo", "required", "demo must be explicitly true or false."));
  visitFacts(school, "", school.demo === true, asOf, errors);
  return { valid: errors.length === 0, errors };
}

export function validateFamilyProfile(profile) {
  const errors = [];
  if (!isObject(profile)) return { valid: false, errors: [err("$", "invalid_family", "Family profile must be an object.")] };
  if (profile.schemaVersion !== SCHEMA_VERSION) errors.push(err("schemaVersion", "unsupported_version", "Unsupported family schema version."));
  for (const key of ["mustHaves", "dealBreakers"]) {
    const values = profile.constraints?.[key] ?? [];
    if (!Array.isArray(values)) errors.push(err("constraints." + key, "invalid_list", "Constraint values must be arrays."));
    else values.forEach((value, index) => { if (!CONSTRAINT_KEYS.includes(value)) errors.push(err("constraints." + key + "[" + index + "]", "unsupported_constraint", "Unsupported constraint key: " + value)); });
  }
  const budget = profile.constraints?.annualBudgetINR;
  if (budget !== undefined && (!isObject(budget) || typeof budget.amount !== "number" || !Number.isFinite(budget.amount) || budget.amount < 0)) {
    errors.push(err("constraints.annualBudgetINR", "invalid_amount", "Annual budget must be an object with a finite, non-negative numeric amount."));
  }
  for (const [key, items] of Object.entries(profile.preferences ?? {})) {
    if (!Array.isArray(items)) { errors.push(err("preferences." + key, "invalid_preferences", "Preferences must be arrays.")); continue; }
    items.forEach((item, index) => {
      const languageItem = key === "additionalLanguages";
      const value = languageItem ? item?.language : item?.value;
      const priorities = languageItem ? LANGUAGE_PRIORITIES : PREFERENCE_PRIORITIES;
      if (!isObject(item) || typeof value !== "string" || !value.trim()) errors.push(err("preferences." + key + "[" + index + "]", "invalid_preference", languageItem ? "Language preference needs a non-empty language." : "Preference needs a non-empty string value."));
      else if (!priorities.includes(item.priority)) errors.push(err("preferences." + key + "[" + index + "].priority", "invalid_priority", "Unsupported preference priority."));
      if (isObject(item) && languageItem && item.acceptableDelivery !== undefined && (!Array.isArray(item.acceptableDelivery) || item.acceptableDelivery.some(delivery => !LANGUAGE_DELIVERY.includes(delivery)))) errors.push(err("preferences." + key + "[" + index + "].acceptableDelivery", "invalid_delivery", "Unsupported language delivery type."));
    });
  }
  return { valid: errors.length === 0, errors };
}
