# Claude work assignments — School Navigator

This task board is shared coordination guidance. The integration lead owns shared contracts and merge recommendations. Assign one account per workstream; use separate branches and pull requests. Do not overlap edits.

## Integration lead
**Branch:** `feat/integration-foundation-v1`

Owns shared schema, migration design, store integration, route contracts, package scripts, CI, global components/styles and integration documentation. Publishes contracts before parallel feature work. Does not independently change engine semantics or question IDs.

## A — Recommendation engine
**Branch:** `feat/recommendation-engine-v1` (PR #2 is open).

Owns `client/src/engine/**` and `client/test/recommend.test.js`. Resolve all nine review findings with regression tests. Keep engine pure and deterministic. Do not edit shared schema or store without coordination.

## B — Questionnaire
**Branch:** `feat/questionnaire-targeted`

Owns questionnaire feature files and `client/src/data/questions.json`. Preserve stable IDs; add A06 and C26 only after schema agreement. Keep child observations non-scoring.

## C — Discovery and comparison
**Branch:** `feat/discovery-compare`

Owns discovery and comparison screens/components. Display campus-level fact value, evidence status, source and checked date. Never invent school facts.

## D — Fees and relocation
**Branch:** `feat/fees-relocation`

Owns fee and relocation modules. Show fee year, itemised charges and known subtotals. Keep one-time charges separate. Do not guarantee curriculum equivalence or admission.

## E — Admin and verification
**Branch:** `feat/admin-verification`

Owns school editor and verification queue. Capture attribute-level source, status, verification date and verifier. LocalStorage is not production role security.

## F — Parent home and report
**Branch:** `feat/parent-report`

Owns parent home, report, visit checklist and print views. Show matches, gaps, unknowns and evidence coverage. Never show a numeric score when the engine withholds it. Do not promise counsellor contact without a real workflow.

## Rules before implementation
1. Read `PROJECT_BRIEF.md` and relevant `docs/*.md`.
2. Confirm exact file ownership before coding.
3. Use separate branches; do not share a branch across accounts.
4. Each PR must include changed files, tests run, migration notes and UI screenshots where applicable.
5. No PR merges until integration review and CI pass.
6. Do not add paid AI APIs or send child/family data to an LLM.
7. Use fictional school fixtures only until real records have sourced, verified evidence.

## Handoff
Follow the shared schema exactly. Do not edit shared files or change public contracts without integration approval. Never convert unknown to false or zero. Preserve legacy data. Add tests, report exact commands and outcomes, and do not merge your own PR.
