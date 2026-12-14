import test from "node:test";
import assert from "node:assert/strict";
import {
  SCHEMA_VERSION, validateSchoolFact, validateSchoolRecord,
  validateFamilyProfile, effectiveFactStatus
} from "../src/data/schema.js";
import { migrateFamilyRecord, migrateLegacySchoolRecord, rollbackFamilyRecord } from "../src/data/migrations.js";

const verified = (value) => ({ value, status: "verified", source: { type: "official_document", reference: "fixture://source-1" }, verifiedOn: "2026-12-01" });
const demoFact = value => ({ value, status: "unverified", source: { type: "demo", note: "fictional fixture" } });

test("schema version is explicit", () => assert.equal(SCHEMA_VERSION, 1));
test("verified fact with source and date is valid", () => assert.equal(validateSchoolFact(verified(true)).valid, true));
test("non-object fact is rejected", () => assert.equal(validateSchoolFact(null).valid, false));
test("unknown status is rejected", () => assert.equal(validateSchoolFact({value:1,status:"mystery"}).valid, false));
test("undefined value is rejected", () => assert.equal(validateSchoolFact({status:"pending"}).errors[0].code, "missing_value"));
test("verified null is rejected", () => assert.ok(validateSchoolFact({...verified(null)}).errors.some(e=>e.code==="verified_null")));
test("verified fact without source is rejected", () => assert.ok(validateSchoolFact({value:true,status:"verified",verifiedOn:"2026-12-01"}).errors.some(e=>e.code==="source_required")));
test("verified fact without source reference is rejected", () => assert.ok(validateSchoolFact({value:true,status:"verified",source:{type:"official_document"},verifiedOn:"2026-12-01"}).errors.some(e=>e.code==="reference_required")));
test("verified fact without verification date is rejected", () => assert.ok(validateSchoolFact({value:true,status:"verified",source:{type:"official_document",reference:"x"}}).errors.some(e=>e.code==="verification_date_required")));
test("demo source cannot verify facts", () => assert.ok(validateSchoolFact({value:true,status:"verified",source:{type:"demo"},verifiedOn:"2026-12-01"}).errors.length));
test("demo facts cannot be verified", () => assert.ok(validateSchoolFact(verified(true),{demo:true}).errors.some(e=>e.code==="demo_never_verified")));
test("demo facts require demo source", () => assert.ok(validateSchoolFact(demoFact(1),{demo:true}).valid));
test("demo facts with non-demo source fail", () => assert.ok(validateSchoolFact({...demoFact(1),source:{type:"school_website",reference:"x"}},{demo:true}).errors.length));
test("invalid verifiedOn date is rejected", () => assert.ok(validateSchoolFact({...verified(true),verifiedOn:"yesterday"}).errors.some(e=>e.code==="invalid_date")));
test("invalid validUntil date is rejected", () => assert.ok(validateSchoolFact({...verified(true),validUntil:"bad"}).errors.some(e=>e.code==="invalid_date")));
test("expired evidence becomes stale", () => assert.equal(effectiveFactStatus({...verified(true),validUntil:"2026-01-01"},"2026-12-01"),"stale"));
test("future-dated evidence remains verified", () => assert.equal(effectiveFactStatus({...verified(true),validUntil:"2027-01-01"},"2026-12-01"),"verified"));
test("unknown facts remain unknown", () => assert.equal(effectiveFactStatus(demoFact(null),"2026-12-01"),"unverified"));
test("valid school record with demo facts passes", () => assert.equal(validateSchoolRecord({id:"d1",name:"Demo",demo:true,trust:{safety:demoFact(null)}}).valid,true));
test("school requires id", () => assert.ok(validateSchoolRecord({name:"Demo",demo:true}).errors.some(e=>e.path==="id")));
test("school requires name", () => assert.ok(validateSchoolRecord({id:"d1",demo:true}).errors.some(e=>e.path==="name")));
test("school requires explicit demo flag", () => assert.ok(validateSchoolRecord({id:"d1",name:"Demo"}).valid===false));
test("nested verified fact without source invalidates school", () => assert.equal(validateSchoolRecord({id:"d1",name:"Demo",demo:false,trust:{safety:{value:true,status:"verified",verifiedOn:"2026-12-01"}}}).valid,false));
test("family requires schema version", () => assert.equal(validateFamilyProfile({constraints:{}}).valid,false));
test("valid family profile passes", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{mustHaves:[],dealBreakers:[]},preferences:{}}).valid,true));
test("unsupported must-have is reported", () => assert.ok(validateFamilyProfile({schemaVersion:1,constraints:{mustHaves:["magic"],dealBreakers:[]},preferences:{}}).errors.some(e=>e.code==="unsupported_constraint")));
test("unsupported deal-breaker is reported", () => assert.ok(validateFamilyProfile({schemaVersion:1,constraints:{mustHaves:[],dealBreakers:["magic"]},preferences:{}}).errors.some(e=>e.code==="unsupported_constraint")));
test("budget rejects NaN", () => assert.ok(validateFamilyProfile({schemaVersion:1,constraints:{annualBudgetINR:{amount:NaN}},preferences:{}}).valid===false));
test("budget rejects Infinity", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{annualBudgetINR:{amount:Infinity}},preferences:{}}).valid,false));
test("budget rejects negative amount", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{annualBudgetINR:{amount:-1}},preferences:{}}).valid,false));
test("budget accepts zero as an explicit amount", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{annualBudgetINR:{amount:0}},preferences:{}}).valid,true));
test("preference priority must be recognised", () => assert.ok(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{curriculum:[{value:"CBSE",priority:"urgent"}]}}).valid===false));
test("preference value must be non-empty", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{curriculum:[{value:"",priority:"preferred"}]}}).valid,false));
test("preference collection must be an array", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{curriculum:"CBSE"}}).valid,false));
test("migration adds version marker", () => assert.equal(migrateFamilyRecord({answers:{}}).data.schemaVersion,1));
test("migration preserves answer payload exactly", () => { const a={answers:{A01:{v:"x",miss:false,extra:{n:1}}},step:3}; assert.deepEqual(migrateFamilyRecord(a).data.answers,a.answers); });
test("migration preserves consent and completion", () => { const a={consent:true,done:true,step:4}; assert.deepEqual(migrateFamilyRecord(a).data,{...a,schemaVersion:1}); });
test("migration is idempotent", () => { const a={answers:{C01:{v:"A"}},schemaVersion:1}; assert.equal(migrateFamilyRecord(a).changed,false); });
test("migration warns that answer states were not inferred", () => assert.match(migrateFamilyRecord({answers:{}}).warnings[0],/not inferred/));
test("migration does not mutate input", () => { const a={answers:{A01:"x"}}; migrateFamilyRecord(a); assert.equal(a.schemaVersion,undefined); });
test("legacy school becomes explicit demo record", () => { const m=migrateLegacySchoolRecord({id:"s1",name:"Fiction"}); assert.equal(m.demo,true); });
test("legacy safety boolean is not promoted to verified fact", () => { const m=migrateLegacySchoolRecord({id:"s1",safetyVerified:true}); assert.equal(m.trust,undefined); });
test("legacy ratings are preserved", () => { const a={ratings:{pedagogy:4}}; assert.deepEqual(migrateLegacySchoolRecord(a).legacyData,a); });
test("legacy migration requires review", () => assert.equal(migrateLegacySchoolRecord({}).migration.status,"needs_review"));
test("rollback removes only schema marker", () => { const a={schemaVersion:1,consent:true,answers:{C01:{v:"B"}},step:2}; assert.deepEqual(rollbackFamilyRecord(a),{consent:true,answers:{C01:{v:"B"}},step:2}); });
test("rollback preserves unknown answer codes", () => { const a={schemaVersion:1,answers:{A01:{v:null,miss:"unsure",extra:{legacy:true}}}}; assert.deepEqual(rollbackFamilyRecord(a).answers,a.answers); });
test("rollback does not mutate input", () => { const a={schemaVersion:1,answers:{}}; rollbackFamilyRecord(a); assert.equal(a.schemaVersion,1); });
test("rollback of null is safe", () => assert.deepEqual(rollbackFamilyRecord(null),{}));
test("missing fact status is unverified", () => assert.equal(effectiveFactStatus({value:true},"2026-12-01"),"unverified"));
test("stale is only evaluated with a valid asOf date", () => assert.equal(effectiveFactStatus({...verified(true),validUntil:"2020-01-01"}), "verified"));

test("language preference accepts nice_to_have", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{additionalLanguages:[{language:"French",priority:"nice_to_have",acceptableDelivery:["club"]}]}}).valid,true));
test("language preference rejects unsupported delivery", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{additionalLanguages:[{language:"French",priority:"must_have",acceptableDelivery:["telepathy"]}]}}).valid,false));
test("invalid calendar date is rejected", () => assert.ok(validateSchoolFact({...verified(true),verifiedOn:"2026-02-31"}).errors.some(e=>e.code==="invalid_date")));
test("null language preference is rejected without throwing", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{additionalLanguages:[null]}}).valid,false));
test("missing language priority is rejected", () => assert.equal(validateFamilyProfile({schemaVersion:1,constraints:{},preferences:{additionalLanguages:[{language:"French"}]}}).valid,false));
