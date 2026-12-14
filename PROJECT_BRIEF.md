# Dream Catalyzer — School Navigator

## Purpose
Help families make a well-informed, explainable shortlist of schools by connecting a child's needs and a family's priorities with school information whose source and verification status are visible. The product is a decision-support tool, not an automated authority on what is best for a child and not a substitute for contacting or visiting a school.

## Product principles
1. **Trust before ranking.** Show where each material school fact came from, when it was checked, and whether it is verified.
2. **Preferences are not facts.** A parent's desired language, learning approach, fee ceiling or commute is a preference. A school's actual provision is a fact that needs evidence.
3. **Unknown is not no.** Missing or unverified information must never be silently converted into a negative or a zero.
4. **Explain every outcome.** Show matches, gaps, unknowns, exclusions and next questions in plain language.
5. **No pay-to-rank.** Partnerships, advertising or commercial relationships must not improve recommendation scores.
6. **Family agency.** Parents can inspect trade-offs and decide what matters; the system does not declare a single universally “best” school.
7. **Privacy by design.** Collect the minimum data needed. The current prototype uses fictional data and is not approved for real child information.
8. **Accessible and calm.** Clear hierarchy, readable tables, keyboard access, responsive layouts and WCAG AA contrast.

## Audience and use cases
- Parents comparing school boards/curricula, languages, fees, learning approaches and practical arrangements.
- Families moving between Indian states or between countries who need to understand continuity, transferability and curriculum differences.
- A school-data operations team that maintains records and evidence.
- A future counsellor workflow that helps families interpret trade-offs without changing evidence or scores.

## Scope for the first demonstrable release
- Questionnaire for family context, child observations, priorities and practical constraints.
- School discovery and profile pages with evidence status.
- Transparent shortlist and comparison.
- Fee breakdown with unknown components shown explicitly.
- Relocation/continuity prompts, not promises of admission or equivalency.
- Admin data maintenance and verification queue.
- Printable/shareable family report with visit questions.
- Fictional Pune + PCMC pilot geography; fictional demonstration dataset only, clearly labelled.

## Provisional decisions (must be confirmed)
- Pilot geography: Pune + Pimpri-Chinchwad (PCMC). Confirmed first launch and pilot region on 14 December 2026.
- School level: Nursery / early years through Class 12, with grade-specific eligibility rather than a Class 1-only rule.
- Demo dataset: fictional records only until sourced school records are approved.
- Unknown baseline safety/recognition: do not place in the recommended shortlist; show separately as “not yet verified” with a clear explanation. Never imply that unverified means unsafe.
- Parent account: existing demo uses one shared family account; real multi-parent access is a later product/security decision.

## Explicit non-goals for prototype
- Guaranteeing school quality, safety, admission, seat availability, board equivalence or transfer acceptance.
- Live route/traffic promises without a reliable routing integration.
- Real student records, real authentication, payments, counsellor messaging or production school verification.
- Generating factual school claims with an LLM.

## Current baseline (repository audit)
The current app is a React 18 + React Router + Vite client deployed as a static Netlify site. It stores accounts, family answers and school records in localStorage. It contains 48 questions, seven fictional school records and a demonstration score. There is no backend, database or production authentication. The current README correctly describes the app as demo-only; retain that warning until those limitations are genuinely resolved.

Known ranking defects to address before relying on results:
- Most C01–C24 preference answers do not influence the ranking.
- Location/commute and include/exclude choices are not correctly enforced.
- Free-text additional languages are ignored.
- Sparse school ratings can produce misleadingly high fit scores.
- Blank fees can be treated as zero.
- Unverified boolean fields can be interpreted as “no”.
- Some collected child observations are not used and must remain explicitly non-scoring unless a validated use is designed.
- Counsellor-contact language is not backed by a real workflow.

## Success criteria
- Every scored parent preference maps to a named school attribute and an explicit comparison rule.
- Every hard exclusion is based on a verified fact or an explicit parent choice, never an unknown.
- A school with insufficient evidence cannot appear as a confident top match.
- Changing a scored answer can produce a traceable change in matches, gaps or ranking.
- Fee calculations never treat unknown amounts as zero.
- Every recommendation explanation can be traced to stored inputs and source records.
- Demo records are visibly labelled as fictional throughout.
- Core flows work on mobile, by keyboard, and in print.
