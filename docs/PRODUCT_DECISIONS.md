# Product decisions and open assumptions

This document separates current implementation facts from decisions that are provisional or need client confirmation.

| Topic | Working decision | Status |
|---|---|---|
| Pilot geography | Pune + PCMC | Confirmed first launch and pilot region (14 Dec 2026) |
| Grade coverage | Nursery / early years through Class 12 | Provisional; design grade-specific rules |
| School dataset | Fictional demo records only | Required until evidence-backed records are approved |
| Safety / recognition | Unknown schools appear in a separate “not yet verified” group, not recommended | Recommended product policy |
| Unknown values | Preserve as unknown; never coerce to false or zero | Required |
| Ranking | Deterministic, explainable rules; AI may later improve wording, not facts or rank | Required |
| Commercial partners | No score boost or privileged placement | Required |
| Child observations | For context and visit prompts; do not score in v1 | Current safe default |
| Family account | Existing demo has one shared account; production model undecided | Open |
| Brand styling | Do not infer exact brand palette/fonts from current demo; obtain logo/brand guide | Open |

## Important vocabulary
- **Preference:** what the family wants (e.g. French as a subject, a 30-minute commute, inquiry-led teaching).
- **School fact:** what the school actually offers or does.
- **Evidence:** source material supporting a school fact.
- **Verification status:** whether the fact has been checked and is current.
- **Unknown:** the product does not currently have enough information to make a claim.
- **Not offered:** a confirmed negative, supported by evidence.
- **Not applicable:** the attribute does not apply to this school or family.

## Baseline safety policy
For the prototype, a school with unverified baseline safety or legal recognition must not be included in the recommended shortlist. Show it separately with the exact unknown check and an action such as “Ask the school for current documentation.” Do not label it unsafe unless there is verified evidence supporting that statement. A verified failure of a mandatory baseline check may be excluded with a factual reason.

## Confirm before public launch
- Confirm precise Pune + PCMC locality boundaries and whether nearby satellite areas should be included in the first release.
- Age/grade coverage, admission cycles and cut-off rules by jurisdiction.
- What “recognition”, “safety verified” and “inclusion support” mean operationally, and who is qualified to verify each.
- Which school facts can be shown publicly and what evidence may be shared.
- Brand assets, fonts, logo usage and approved visual identity.
- Data retention, consent, privacy notice, parental consent and deletion process.
- Whether counsellors will be involved and what the actual contact/response workflow is.
- Commercial model and conflict-of-interest disclosures.
