import { SCHEMA_VERSION } from "./schema.js";

const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));

/**
 * Adds a version marker without interpreting or changing legacy answer values.
 * Existing UI fields (consent, answers, step, done) remain at their original paths.
 */
export function migrateFamilyRecord(record) {
  const source = clone(record ?? {});
  if (source.schemaVersion === SCHEMA_VERSION) return { data: source, changed: false, warnings: [] };
  const data = { ...source, schemaVersion: SCHEMA_VERSION };
  return {
    data,
    changed: true,
    warnings: ["Legacy answers were preserved verbatim; skipped/unsure states were not inferred as negative answers."]
  };
}

/**
 * Preserve old fictional school records as legacy data. No legacy boolean,
 * rating, fee, or age flag is promoted into verified evidence.
 */
export function migrateLegacySchoolRecord(record) {
  const source = clone(record ?? {});
  return {
    schemaVersion: SCHEMA_VERSION,
    id: String(source.id ?? ""),
    name: String(source.name ?? "Unnamed demo school"),
    demo: true,
    legacyData: source,
    migration: {
      status: "needs_review",
      warnings: [
        "Legacy school fields and ratings were preserved without converting them into verified facts.",
        "This record is fictional demo data and must not appear as real school evidence."
      ]
    }
  };
}

/** Roll back the family envelope to the pre-versioned shape without losing answers. */
export function rollbackFamilyRecord(record) {
  const source = clone(record ?? {});
  const { schemaVersion, ...legacy } = source;
  return legacy;
}
