import test from "node:test";
import assert from "node:assert/strict";
import { recommend, ENGINE_VERSION } from "../src/engine/recommend.js";

const fact = (value, overrides = {}) => ({
  value, status: "verified",
  source: { type: "official_document", reference: "fixture://evidence" },
  verifiedOn: "2026-12-01",
  ...overrides,
});
const unknown = (value = null, status = "unverified") => ({
  value, status, source: { type: "third_party", reference: "fixture://pending" },
});
const school = (overrides = {}) => ({
  id: "campus-1", name: "Fixture Campus", demo: false,
  curricula: fact(["CBSE"]),
  gradesOffered: fact(["Class 1", "Class 2"]),
  languages: {
    additionalLanguages: fact([{ language: "French", delivery: "timetabled_subject" }]),
    mediumOfInstruction: fact(["English"]),
    parentCommunication: fact(["English"]),
  },
  learning: { teachingApproach: fact(["inquiry"]) },
  trust: {
    baselineSafety: fact(true),
    recognition: fact({ recognized: true, board: "CBSE" }),
    inclusionSupport: fact(["learning support"]),
  },
  practical: { formats: fact(["day"]), transportAvailable: fact(true) },
  admission: { sessions: fact(["2027-28"]) },
  fees: {
    tuitionAnnualINR: fact(100000),
    mandatoryAnnualFeesINR: fact(10000),
    transportAnnualINR: fact(15000),
    feeYear: fact("2027-28"),
    oneTimeFeesINR: fact(25000),
  },
  ...overrides,
});
const family = (overrides = {}) => ({
  schemaVersion: 1,
  preferences: {
    curriculum: [{ value: "CBSE", priority: "preferred", domain: "pathway" }],
    additionalLanguages: [{ language: "French", priority: "must_have", domain: "language", acceptableDelivery: ["timetabled_subject"] }],
  },
  weights: { pathway: 1, language: 1 },
  constraints: {},
  ...overrides,
});

test("returns deterministic, versioned output", () => {
  const a = recommend(family(), [school()]);
  assert.deepEqual(a, recommend(family(), [school()]));
  assert.equal(a.engineVersion, ENGINE_VERSION);
  assert.equal(a.recommended[0].fit, 100);
  assert.equal(a.inputVersion, 1);
});

test("structured recognition facts can pass baseline verification", () => {
  assert.equal(recommend(family(), [school()]).recommended.length, 1);
});

test("unconfirmed baseline evidence is held for verification, not excluded", () => {
  const s = school({ trust: { baselineSafety: unknown(), recognition: fact({ recognized: true }) } });
  const result = recommend(family(), [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.equal(result.excluded.length, 0);
});

test("verified baseline failure excludes with a reason code", () => {
  const s = school({ trust: { baselineSafety: fact(false), recognition: fact({ recognized: true }) } });
  const result = recommend(family(), [s]);
  assert.equal(result.excluded.length, 1);
  assert.ok(result.excluded[0].reasonCodes.includes("BASELINE_REQUIREMENT_NOT_MET"));
});

test("verified must-have constraint failure excludes", () => {
  const f = family({ constraints: { mustHaves: ["transport_available"] } });
  const result = recommend(f, [school({ practical: { formats: fact(["day"]), transportAvailable: fact(false) } })]);
  assert.equal(result.excluded.length, 1);
  assert.ok(result.excluded[0].reasonCodes.includes("TRANSPORT_UNAVAILABLE"));
});

test("unconfirmed deal-breaker is held for verification rather than treated as failure", () => {
  const f = family({ constraints: { dealBreakers: ["transport_available"] } });
  const result = recommend(f, [school({ practical: { formats: fact(["day"]), transportAvailable: unknown() } })]);
  assert.equal(result.needsVerification.length, 1);
  assert.equal(result.excluded.length, 0);
});

test("unknown commute is explicitly unassessed", () => {
  const f = family({ constraints: { mustHaves: ["within_commute_limit"] } });
  const result = recommend(f, [school()]);
  assert.equal(result.needsVerification.length, 1);
  assert.ok(result.needsVerification[0].reasonCodes.includes("COMMUTE_NOT_ASSESSED"));
});

test("invalid fee amount is unknown, not an exclusion", () => {
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: true } } });
  const s = school({ fees: {
    tuitionAnnualINR: fact("100000"), mandatoryAnnualFeesINR: fact(10000),
    transportAnnualINR: fact(15000), feeYear: fact("2027-28"),
  } });
  const result = recommend(f, [s]);
  assert.equal(result.excluded.length, 0);
  assert.equal(result.needsVerification.length, 1);
});

test("missing fee year prevents a misleading budget pass", () => {
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: false } } });
  const s = school({ fees: { ...school().fees, feeYear: unknown() } });
  const result = recommend(f, [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.ok(result.needsVerification[0].reasonCodes.includes("BUDGET_TOTAL_UNCONFIRMED"));
});

test("mismatched fee year is not compared as like-for-like", () => {
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: false, feeYear: "2026-27" } } });
  const result = recommend(f, [school()]);
  assert.equal(result.needsVerification.length, 1);
  assert.ok(result.needsVerification[0].reasonCodes.includes("FEE_YEAR_MISMATCH"));
});

test("one-time fees are disclosed separately from annual total", () => {
  const f = family({ constraints: { annualBudgetINR: { amount: 120000, includesTransport: false } } });
  const result = recommend(f, [school()]);
  const budget = result.recommended[0].filters.find(item => item.code === "BUDGET_WITHIN_LIMIT");
  assert.equal(budget.knownAnnualTotalINR, 110000);
  assert.equal(budget.oneTimeFees.amountINR, 25000);
});

test("expired evidence is treated as stale when asOf is supplied", () => {
  const s = school({ curricula: fact(["CBSE"], { verifiedOn: "2025-12-01", validUntil: "2026-01-01" }) });
  const result = recommend(family(), [s], { asOf: "2026-12-14" });
  assert.notEqual(result.recommended.length, 1);
  assert.equal(result.all[0].unknowns.some(row => row.key === "curriculum"), true);
  assert.ok(result.all[0].filters.some(item => item.code === "BASELINE_EVIDENCE_STALE" || item.code === "PREFERENCE_FACT_STALE"));
});

test("verified fact without a source reference is not accepted as verified", () => {
  const s = school({ curricula: fact(["CBSE"], { source: { type: "official_document" } }) });
  const result = recommend(family(), [s]);
  assert.equal(result.all[0].evidenceCoverage, 50);
  assert.equal(result.all[0].fit, null);
});

test("optional preference receives lower weight than preferred preference", () => {
  const f = family({ preferences: {
    curriculum: [
      { value: "CBSE", priority: "preferred", domain: "pathway" },
      { value: "IB", priority: "optional", domain: "pathway" },
    ],
    additionalLanguages: [],
  } });
  const result = recommend(f, [school()]);
  assert.equal(result.all[0].evidence.totalWeight, 1.25);
  assert.equal(result.all[0].fit, 80);
});

test("language preferences use language field and delivery requirement", () => {
  const f = family({ preferences: { additionalLanguages: [
    { language: "French", priority: "must_have", acceptableDelivery: ["timetabled_subject"] },
  ] } });
  assert.equal(recommend(f, [school()]).recommended.length, 1);
  const club = school({ languages: {
    additionalLanguages: fact([{ language: "French", delivery: "club" }]),
    mediumOfInstruction: fact(["English"]), parentCommunication: fact(["English"]),
  } });
  assert.equal(recommend(f, [club]).excluded.length, 1);
});

test("zero relevant evidence never receives a perfect score", () => {
  const f = family({ preferences: {} });
  const result = recommend(f, [school()]);
  assert.equal(result.insufficientEvidence.length, 1);
  assert.equal(result.all[0].fit, null);
});

test("unknown must-have is verification-needed, not a false exclusion", () => {
  const s = school({ languages: {
    additionalLanguages: unknown(),
    mediumOfInstruction: fact(["English"]), parentCommunication: fact(["English"]),
  } });
  const result = recommend(family(), [s]);
  assert.equal(result.needsVerification.length, 1);
  assert.equal(result.excluded.length, 0);
});

test("partner status does not affect score or group", () => {
  const a = recommend(family(), [school({ partner: true })]).all[0];
  const b = recommend(family(), [school({ partner: false })]).all[0];
  assert.equal(a.fit, b.fit);
  assert.equal(a.group, b.group);
});

test("grade and session are hard filters only when verified", () => {
  const f = family({ admission: { grade: "Class 3", session: "2027-28" } });
  assert.equal(recommend(f, [school()]).excluded.length, 1);
  const pending = school({ gradesOffered: unknown(["Class 1"]) });
  assert.equal(recommend(f, [pending]).needsVerification.length, 1);
});

test("negative or non-finite preference weights do not contribute", () => {
  const f = family({ weights: { pathway: -1, language: Infinity } });
  const result = recommend(f, [school()]);
  assert.equal(result.insufficientEvidence.length, 1);
  assert.equal(result.all[0].fit, null);
});
