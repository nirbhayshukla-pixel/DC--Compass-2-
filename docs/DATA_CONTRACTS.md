# Data contracts

These contracts are the intended domain model. Implement incrementally; do not pretend the current demo records already satisfy them.

## 1. Family profile (preferences and context)
Family data is user-provided and must remain separate from school facts.

Suggested shape:
```ts
type AnswerState = "answered" | "skipped" | "unsure" | "not_observed" |
  "varies" | "prefer_not_to_disclose" | "not_applicable";

type FamilyProfile = {
  schemaVersion: number;
  child?: {
    dateOfBirth?: string;       // collect only if needed for a grade-specific rule
    gradeSought?: string;
    languagesSpoken?: string[];
  };
  admission?: { session?: string; grade?: string };
  location?: {
    locality?: string;
    commuteOriginLabel?: string; // do not expose precise home address in reports
    maxTravelMinutes?: number;
    travelMode?: string;
  };
  preferences: {
    curriculum?: Preference[];
    teachingApproach?: Preference[];
    assessment?: Preference[];
    languageMedium?: Preference[];
    additionalLanguages?: LanguagePreference[];
    inclusion?: Preference[];
    coCurricular?: Preference[];
    communicationLanguage?: Preference[];
    schoolFormat?: Preference[];
  };
  constraints: {
    annualBudgetINR?: { amount?: number; includesTransport?: boolean };
    mustHaves?: string[];
    dealBreakers?: string[];
  };
  weights?: Record<string, number>;
};

type Preference = { value: string; priority: "must_have" | "preferred" | "optional" };
type LanguagePreference = {
  language: string;
  priority: "must_have" | "nice_to_have";
  acceptableDelivery?: ("timetabled_subject" | "club" | "external_provider")[];
};
```

Preserve answer state. An unanswered question is not a negative preference. Avoid collecting exact home address, sensitive child observations or unnecessary DOB where a grade and age band are sufficient.

## 2. School fact with evidence
A school fact should be represented explicitly, not as an unqualified boolean or bare number.

```ts
type VerificationStatus =
  | "verified" | "unverified" | "pending"
  | "not_available" | "not_applicable";

type EvidenceSource = {
  type: "official_document" | "school_website" | "school_contact" |
        "site_visit" | "regulator" | "third_party" | "demo";
  reference?: string; // URL or internal evidence ID; no invented references
  note?: string;
};

type SchoolFact<T> = {
  value: T | null;
  status: VerificationStatus;
  source?: EvidenceSource;
  verifiedOn?: string;
  verifiedBy?: string;
  validUntil?: string;
};
```

Semantics:
- `verified`: value was checked against a recorded source. A verified `false` means confirmed not offered / does not meet the stated condition.
- `unverified`: a value may have been entered but is not confirmed.
- `pending`: verification is underway.
- `not_available`: information could not be obtained.
- `not_applicable`: attribute does not apply.
- A missing value or unknown status must not be converted to `false`, `0`, an empty list, or “not offered”.
- Demo fixtures must carry `demo: true` and `source.type: "demo"`; never present them as real school evidence.

## 3. School record
```ts
type School = {
  id: string;
  name: string;
  campusName?: string;
  address?: SchoolFact<string>;
  locality?: SchoolFact<string>;
  curricula?: SchoolFact<string[]>;
  gradesOffered?: SchoolFact<string[]>;
  languages: {
    mediumOfInstruction?: SchoolFact<string[]>;
    additionalLanguages?: SchoolFact<Array<{
      language: string;
      delivery: "timetabled_subject" | "club" | "external_provider";
      grades?: string[];
    }>>;
    parentCommunication?: SchoolFact<string[]>;
  };
  fees: {
    tuitionAnnualINR?: SchoolFact<number>;
    mandatoryAnnualFeesINR?: SchoolFact<number>;
    transportAnnualINR?: SchoolFact<number>;
    feeYear?: SchoolFact<string>;
    oneTimeFeesINR?: SchoolFact<number>;
  };
  admission: {
    sessions?: SchoolFact<string[]>;
    ageRules?: SchoolFact<Array<{ grade: string; minAge?: number; maxAge?: number; cutoffDate?: string }>>;
  };
  practical: {
    formats?: SchoolFact<string[]>;
    transportAvailable?: SchoolFact<boolean>;
    commute?: SchoolFact<unknown>; // estimate only; not a verified school promise
  };
  learning: Record<string, SchoolFact<unknown>>;
  trust: {
    recognition?: SchoolFact<unknown>;
    baselineSafety?: SchoolFact<unknown>;
    inclusionSupport?: SchoolFact<unknown>;
  };
  demo?: boolean;
};
```

## 4. Recommendation output
Every result should include:
- school ID and group (recommended / partial / needs verification / excluded / insufficient evidence);
- fit score only when the minimum evidence threshold is met;
- evidence coverage, with numerator/denominator or an equivalent transparent explanation;
- matched preferences, unmet preferences, unknown attributes and source references;
- filter outcomes with `pass`, `fail` or `unconfirmed`;
- engine version and input snapshot/version for reproducibility.

## 5. Data hygiene
- Currency is INR; fee year is mandatory for meaningful comparisons.
- Unknown fee components remain unknown; totals must be labelled “known subtotal” until all required components are known.
- Distinguish medium of instruction, child's spoken languages, additional language as a subject, and language used for parent communication.
- Campus-level facts belong to a campus record, not a brand-wide school record.
- Do not store raw child observations in analytics or send them to an LLM.
