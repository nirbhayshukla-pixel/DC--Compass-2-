# Regional and curriculum expansion plan

## Product principle

School Navigator is a parent decision-support product, not a directory ranked by popularity. A family should be able to begin with a location, grade and learning priorities, understand the relevant board or curriculum pathways, and compare verified campus facts. Unknown information must remain visible.

## Separate the concepts

Do not model every school pathway as one flat board value.

- **Authority / board:** the body responsible for the school qualification or examination (for example, CBSE, CISCE, MSBSHSE).
- **Curriculum programme:** the specific programme a campus offers (for example, Cambridge Primary, IGCSE, IB PYP, MYP, DP or CP).
- **Campus offering:** the exact programme, grade range, subjects and academic session available at one physical campus.
- **School organisation:** a group or brand may operate multiple campuses, but each campus needs its own address, contact, evidence, fees, admissions and transport facts.

A campus can offer more than one pathway, and a pathway may only be available for selected grades. Do not infer that a school offers a full board or programme continuum from one affiliation or marketing label.

## Location model

Use a stable hierarchy instead of hard-coded city labels:

1. Country
2. State / union territory
3. District
4. City / municipal corporation
5. Locality / neighbourhood
6. Campus address and optional coordinates

Store canonical IDs and display names separately. Keep aliases and alternate spellings for search. Keep a pilot-region label separate from legal geography (for example, PCMC is a service/search market, while Chinchwad is a locality in Pune district, Maharashtra).

The parent search should allow a city or locality, multiple preferred areas, a maximum commute preference, a grade and academic session, a board or programme filter, and an open-to-exploring option when the family has not chosen a pathway.

Never use locality names alone as a substitute for a calculated route. If live routing is unavailable, label any distance or travel estimate clearly and do not use it as a verified exclusion.

## Campus and evidence model

Each campus profile should have:
- stable campus ID and school-organisation ID;
- canonical location fields and public contact details;
- one or more grade-specific curriculum offerings;
- current academic session and admission availability status;
- fee components with session, grade and one-time charges separated;
- language of instruction and additional language provision by grade;
- transport coverage by locality/route, only when verified;
- facilities, learning support and policies with explicit evidence status;
- source URL/document, last checked date, reviewer and re-check date for every verified fact.

Suggested evidence states remain explicit: verified, unverified, pending, not available, not applicable. Not available must never be rendered as zero, false or a negative quality judgement.

## Expansion sequence

### Phase 1 — Pune + PCMC pilot
- Keep the four current campus profiles as the starter set.
- Improve coverage across localities and grade ranges before claiming the pilot directory is comprehensive.
- Verify every board/programme offering against the relevant official board/council register and campus disclosures.
- Add a repeatable reviewer checklist and source expiry process.

### Phase 2 — Wider Pune district
- Add campuses only after their identity, location, official affiliation/programme and source trail are checked.
- Add locality coverage and route data as separate workstreams.
- Preserve the same parent questionnaire and evidence schema.

### Phase 3 — Maharashtra cities
- Add a city only when a local source/review workflow exists.
- Include MSBSHSE SSC/HSC and other board/programme pathways actually offered in each city.
- Account for regional language preferences and school-specific medium of instruction without assuming them from the board.

### Phase 4 — Other Indian regions
- Add states and cities through the same location registry.
- Introduce each state board as its own authority/pathway with official references.
- Review transfer, equivalence and admission questions with current official sources rather than generalising from one state.

## Parent experience

The journey should be:
1. **Understand pathways:** explain board vs curriculum programme in neutral language.
2. **Set family context:** city/localities, grade, academic session, budget, commute and priorities.
3. **Discover campuses:** show actual campus offerings and source-backed facts.
4. **Compare:** compare the same fields side by side, showing unknowns explicitly.
5. **Prepare:** generate questions to ask, documents to request and details to verify at a visit.

The system should never recommend a board solely from a child's personality answers or imply that one board is inherently better. It should explain trade-offs and ask parents to confirm school-level implementation.

## Readiness gates for adding a new city

A city is not ready merely because a list of school names exists. Before opening it to parents, confirm a canonical location list and search aliases; a minimum source-backed campus profile standard; grade-specific board/programme offerings; a reviewer and re-verification cadence; a plan for current fee and admissions updates; clear unknown-state handling; and a parent-facing note describing what has and has not been verified.

The current product remains a demonstration until secure backend storage, authentication, privacy controls, parent consent, operational verification and end-to-end testing are implemented.