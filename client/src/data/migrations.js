import { SCHEMA_VERSION } from "./schema.js";

const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Adds a version marker without interpreting or changing legacy answer values.
 * Unknown future versions are returned untouched rather than downgraded.
 */
export function migrateFamilyRecord(record) {
  const source = clone(record ?? {});
  if (!isObject(source)) {
    return { data: source, changed: false, warnings: ["Family record is not an object; migration was not applied."] };
  }
  if (source.schemaVersion === SCHEMA_VERSION) return { data: source, changed: false, warnings: [] };
  if (source.schemaVersion !== undefined && (!Number.isInteger(source.schemaVersion) || source.schemaVersion > SCHEMA_VERSION || source.schemaVersion < 0)) {
    return { data: source, changed: false, warnings: ["Unsupported schema version; record was preserved without migration."] };
  }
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
  if (!isObject(source)) {
    return {
      schemaVersion: SCHEMA_VERSION, id: "", name: "Unnamed demo school", demo: true,
      legacyData: source, migration: { status: "needs_review", warnings: ["Invalid legacy record; manual review is required."] }
    };
  }
  if (source.schemaVersion === SCHEMA_VERSION && source.demo === true && isObject(source.legacyData)) return source;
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
  if (!isObject(source)) return source;
  const { schemaVersion, ...legacy } = source;
  return legacy;
}
