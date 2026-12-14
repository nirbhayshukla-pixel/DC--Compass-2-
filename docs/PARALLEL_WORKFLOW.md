# Parallel development workflow (Claude + GitHub)

## Shared rules
- One canonical repo: `nirbhay.../DC--Compass-2-` (use the exact GitHub URL in tools).
- Never let two agents edit the same files on the same branch at the same time.
- Every agent works on a task branch from current `main` or the agreed integration branch.
- One feature area per pull request. Keep PRs small and buildable.
- The integration lead owns shared contracts, route composition, global styles, store migrations and dependency changes.
- Agents must not independently redesign the schema or public API. Raise a proposal first.
- Do not merge generated or unreviewed code just because it builds.

## Proposed ownership
| Workstream | Owns | Avoid editing |
|---|---|---|
| Lead / integration | architecture, schema, store, routes, design tokens, shared components, docs | feature internals without coordination |
| Questionnaire | question definitions, questionnaire screens and tests | engine API, store internals |
| Recommendation engine | pure filters/scoring/explanations and unit tests | UI, persistence |
| Discovery + comparison | school browse, profiles, compare UI | school schema without approval |
| Fees + relocation | calculators and locality/continuity UI | engine internals without contract |
| Admin + verification | school editor, source/verification workflow | global schema without approval |
| Parent home + report | dashboard, report, print and visit checklist | scoring rules |

## Required task handoff
Every task brief must state:
- exact branch name and base branch;
- owned files and forbidden shared files;
- public exports / component props / route contract;
- schema version assumptions;
- acceptance criteria and tests;
- files changed and any migration needs;
- known gaps and follow-up items.

## Branch and PR convention
- Branch: `feat/<area>-<short-task>`, `fix/<area>-<short-task>`, or `docs/<topic>`.
- PR title: `feat(area): short outcome`, `fix(area): short outcome`, `docs: short outcome`.
- PR body: summary, rationale, files changed, tests run, screenshots for UI, risks, migration notes.
- Prefer draft PRs while work is in progress.
- Do not merge until the build and relevant tests pass and integration lead reviews the diff.

## Integration checklist
- [ ] Pull latest agreed base before starting.
- [ ] No overlapping ownership or undocumented API changes.
- [ ] `npm run build` passes.
- [ ] Relevant unit/component/e2e tests pass.
- [ ] No secrets, real child data or real family addresses in commits.
- [ ] Demo schools remain explicitly fictional.
- [ ] Unknown facts remain unknown; no fabricated sources.
- [ ] Keyboard and mobile behavior checked for UI changes.
- [ ] README and docs reflect actual shipped behavior.
