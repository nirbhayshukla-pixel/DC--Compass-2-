# Implementation roadmap

## Phase 0 — Foundation (current)
- [x] Capture product brief, decisions, architecture direction, data contracts, engine rules, questionnaire plan, parallel workflow.
- [x] Confirm pilot geography: Pune + PCMC (14 Dec 2026).\n- [ ] Confirm grade scope, safety verification policy and remaining client requirements.
- [ ] Obtain approved logo, brand guide and client discussion notes.
- [ ] Agree route map, schema version and shared UI contracts.
- [ ] Add automated test tooling and baseline build checks.

## Phase 1 — Trustworthy domain foundation
- Introduce versioned schema and safe localStorage migrations.
- Add typed/validated school fact wrappers with evidence status.
- Separate family profile preferences from school facts.
- Build pure recommendation engine and invariant tests.
- Fix unknown/blank fee handling, sparse evidence scoring and baseline verification display.
- Preserve the current app journey while migrating.

## Phase 2 — Questionnaire and recommendation
- Implement targeted question updates with stable IDs.
- Map every scored answer to a school attribute.
- Add additional language preferences and delivery types.
- Add explicit grade sought and locality-based commute origin.
- Build explanations with matches, gaps, unknowns and next steps.
- Test that changing scored answers changes a relevant outcome.

## Phase 3 — Parent product
- School discovery and campus profile.
- Shortlist and side-by-side comparison.
- Fee breakdown / known subtotal.
- Relocation and curriculum continuity guidance.
- Parent home, report, print and school visit prompts.

## Phase 4 — Admin and evidence operations
- School and campus CRUD.
- Attribute-level source capture and verification status.
- Verification queue, reviewer and verified-on date.
- Change history and stale evidence handling.
- Role-based access only when real backend authentication exists.

## Phase 5 — Integration and release readiness
- Mobile, keyboard, screen-reader and print QA.
- End-to-end parent and admin journey.
- Security and privacy review before any real child/family data.
- Replace demo records only with approved, sourced school records.
- Validate recommendation thresholds with representative test cases and stakeholder review.
- Deploy staging; obtain client sign-off; only then plan production.

## Release gates
A phase is not complete because screens exist. It is complete when behavior, evidence, tests, privacy and documentation match the claims made to users.
