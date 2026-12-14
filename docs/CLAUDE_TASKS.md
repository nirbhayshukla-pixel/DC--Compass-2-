# Claude work assignments — School Navigator

This is the task board for parallel implementation. The integration lead owns shared contracts and merges. Assign one Claude account to each workstream; every account works on its own branch and opens a PR. Do not allow overlapping edits.

## Integration lead (one Claude account)
**Branch:** `feat/integration-foundation` (create from latest main after engine PR review).

Owns: `client/src/App.jsx`, `client/src/main.jsx`, shared layout/components, global styles, store and migrations, shared schema, package scripts/dependencies, documentation integration.

Tasks:
1. Read `PROJECT_BRIEF.md` and all `docs/*.md`.
2. Preserve the existing working parent/admin flows while refactoring.
3. Define and publish the exact shared school/family schema and store API before assigning UI tasks.
4. Add test scripts and CI only after confirming they work in the current Vite/Node environment.
5. Review all PRs for schema drift, data safety, accessibility and build status.
6. Do not add a paid AI API or send child/family data to an LLM.

Do not independently change engine semantics or question IDs without a reviewed proposal.

## Claude A — Recommendation engine
**Branch:** `feat/recommendation-engine-v1` (this branch is already open; integration lead should review it).

Owns: `client/src/engine/**`, `client/test/recommend.test.js`, engine specification changes only with review.

Tasks:
- Implement pure deterministic matching with verified/unconfirmed/fail outcomes.
- Keep unknown values distinct from false, zero and not offered.
- Ensure budget totals require verified components.
- Ensure sparse evidence cannot produce a misleading fit score.
- Add invariants for deterministic output, baseline verification, language delivery, partner neutrality and must-have behavior.
- Document the exact meaning of all thresholds; do not claim thresholds are validated.

## Claude B — Questionnaire
**Branch:** `feat/questionnaire-targeted`.

Owns: questionnaire feature files and `client/src/data/questions.json`; do not edit store, engine or global schema.

Tasks:
- Preserve stable existing question IDs.
- Add grade sought (new ID A06) and additional language preferences (new ID C26).
- Rewrite C09/C10 to separate medium of instruction from language outcomes.
- Implement commute origin as a locality, not a fake map pin.
- Retire overlaps only after migration handling is agreed; never reuse retired IDs.
- Keep child observations non-scoring.
- Add tests for conditional visibility, skip states and new language fields.

## Claude C — School discovery and comparison
**Branch:** `feat/discovery-compare`.

Owns: discovery and comparison feature screens/components only.

Tasks:
- Build school search, filters, campus profiles, shortlist and comparison.
- Make each campus fact show value, verification status, source and checked date.
- Separate verified, unverified, pending and unavailable.
- Do not invent school data, ratings, sources, addresses or images.
- Use the agreed school schema; ask lead before adding fields.

## Claude D — Fees and relocation
**Branch:** `feat/fees-relocation`.

Owns: fees and relocation feature modules and tests.

Tasks:
- Show fee year and itemised charges.
- Unknown amounts stay unknown; show known subtotal rather than a false total.
- Disclose whether transport, meals, books, uniforms, deposits and one-time fees are included.
- Provide curriculum/transfer questions and continuity prompts; do not guarantee equivalence or admission.
- Commute times are estimates only if a routing source exists, and must show timestamp/method.

## Claude E — Admin and verification
**Branch:** `feat/admin-verification`.

Owns: admin school editor and verification queue feature files.

Tasks:
- Capture source reference, status, verified date and verifier per attribute.
- Add pending/stale/unavailable workflows.
- Distinguish a verified negative from missing information.
- Do not add production role security to localStorage; flag backend requirement.
- Preserve fictional demo records and label them everywhere.

## Claude F — Parent home and report
**Branch:** `feat/parent-report`.

Owns: parent home, recommendation report, visit checklist and print views.

Tasks:
- Display recommendations with matched priorities, gaps, unknowns, evidence coverage and next questions.
- Do not present a numeric score where the engine withholds one.
- Distinguish “needs verification” from “excluded”.
- Remove any promise of counsellor contact unless a real workflow exists.
- Keep child observations private and non-scoring.

## Before any Claude starts
1. Integration lead publishes shared types / object examples and route contracts.
2. Each Claude confirms its exact owned files and forbidden shared files.
3. Use separate branches; do not share a branch across agents.
4. Open a PR with summary, changed files, tests run, screenshots for UI and migration notes.
5. No PR merges until the integration lead reviews the diff and checks the build/tests.

## Required handoff prompt
> You are implementing one isolated workstream in Dream Catalyzer — School Navigator. Read PROJECT_BRIEF.md and docs/*.md first. Follow docs/CLAUDE_TASKS.md and the shared schema exactly. Work only on your assigned branch and owned files. Do not edit shared files or change public contracts without asking the integration lead. Do not invent school facts, evidence, sources, ratings, addresses or legal claims. Preserve unknown values; never convert unknown to false or zero. Use fictional data only. Add tests, run the required checks, report exact commands and outcomes, and open a PR. Do not merge your own PR.
