# Architecture direction

## Keep the current foundation
Retain React, React Router, Vite and the Netlify static deployment for the prototype. Do not introduce a backend, database, paid AI API or large framework rewrite before the core domain rules are stable.

Current project facts:
- React 18, React DOM 18, React Router 7, Vite 8.
- Entry: `client/src/main.jsx`; app routes: `client/src/App.jsx`.
- Current domain logic: `client/src/logic.js`.
- Current questionnaire and metadata: `client/src/data/questions.json`, `meta.js`.
- Current sample schools: `client/src/data/schools.js`.
- Current browser persistence: `client/src/store.js`.
- Current styling: `client/src/styles.css`.
- Build output: `client/dist`; Netlify configuration already targets it.

## Target module boundaries
Keep domain logic independent from React and browser storage.

```text
client/src/
  app/                 route composition and providers
  components/           shared UI primitives
  data/
    schema.js           runtime validators / data contracts
    questions.json      stable question definitions
    meta.js             labels, domains, curricula and constants
    demo/                fictional school and family fixtures
  engine/
    recommend.js         pure recommendation pipeline
    filters.js           verified hard constraints
    scoring.js           preference matching and coverage
    explanations.js      structured reason generation
  features/
    discovery/
    comparison/
    questionnaire/
    report/
    fees/
    relocation/
    admin/
  layout/
  styles/
  store/
    index.js             persistence adapter and migration
  test/
```

This is a target structure, not a mandate to move every file immediately. Migrate one feature at a time and keep the app buildable at each merge.

## Dependency direction
- UI features may call the store and pure engine.
- The engine may depend on domain schemas and pure utilities only.
- The engine must not import React, localStorage, router, network clients or LLM SDKs.
- Store adapters may persist data but must not calculate rankings.
- School facts and family preferences remain separate records.
- AI integrations, if introduced later, receive a constrained explanation payload and cannot write evidence, mutate ranking, or invent missing facts.

## Recommendation API
Expose a pure, deterministic entry point:

```js
recommend(familyProfile, schools, config) => {
  version,
  recommended: [],
  partial: [],
  needsVerification: [],
  excluded: [],
  insufficientEvidence: [],
  summary
}
```

Same normalized inputs and same engine version must produce the same output. Return structured reason codes and values; render prose in the UI layer.

## Persistence and migrations
The current localStorage store is prototype-only. Add a schema/data version and migrations before changing stored shapes. Migration rules must be deterministic, preserve recoverable answers, and never fabricate verification or fee values. If migration cannot safely interpret a legacy value, retain it as legacy/unknown and ask the user to review.

## Testing
- Unit tests for filters, scoring, evidence coverage, fee arithmetic and migrations.
- Property/invariant tests for unknown handling and deterministic output.
- Component tests for question visibility, save/restore and accessibility.
- End-to-end tests for parent and admin journeys when the test harness is added.
- Keep the production build green after every feature merge.
