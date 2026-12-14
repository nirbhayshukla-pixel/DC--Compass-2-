# Dream Catalyzer · School Navigator

A parent-led school discovery and comparison experience, beginning with a Pune + PCMC pilot.

School Navigator helps families organise the questions behind a school decision: curriculum, learning approach, language, admission timing, location, fees, support and the practical details that are easy to miss. The experience is designed to explain trade-offs and prepare families for school conversations—not to declare one school universally best.

## Current delivery status

This repository currently contains a **demonstration build**. It is suitable for product walkthroughs and feedback, not for collecting real family or child information or making live admission decisions.

| Area | Current state |
|---|---|
| Public landing and product identity | Responsive brand-system refinement in progress; mascot asset pending integration |
| Parent journey | Consent, questionnaire, autosave, review and sample report |
| School report | Source-linked PCMC school profiles; no quality ranking or invented ratings |
| Board and curriculum guide | Parent-facing overview for Maharashtra SSC, CBSE, CISCE, Cambridge and IB; verify each campus offering |
| School data workspace | Local-browser demo CRUD |
| Recommendation engine | Evidence-aware deterministic engine under review; not yet connected to the parent report |
| Data and authentication | Browser localStorage only; not production security |
| Live school directory | Starter profiles for four PCMC campuses; verify fees, safety documents, seats and transport with each school |
| AI-assisted explanation | Deferred; no paid AI API required for the current demo |

## Demo access

| Workspace | Email | Password |
|---|---|---|
| Parent | `parent@compass.demo` | `parent123` |
| School data team | `admin@compass.demo` | `admin123` |

The sign-in screen can prefill the relevant demo account. These are public demonstration credentials, not secure user accounts.

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite URL (normally `http://localhost:5173`).

Run checks:

```bash
npm run test:contracts
npm run test:engine
npm run build
```

The production build is written to `client/dist`. Netlify configuration is in `netlify.toml`.

## Project structure

- `client/src/pages/Landing.jsx` — public landing page
- `client/src/pages/BoardGuide.jsx` — board and curriculum orientation guide
- `client/src/data/curricula.js` — parent-facing curriculum pathway summaries and official references
- `docs/REGIONAL_EXPANSION_PLAN.md` — location, campus-offering and multi-region expansion model
- `client/src/pages/Auth.jsx` — parent and school-data-team demo entry
- `client/src/pages/ParentHome.jsx` — parent workspace and consent
- `client/src/pages/Questionnaire.jsx` — guided family questionnaire
- `client/src/pages/Report.jsx` — sample decision-support report
- `client/src/pages/AdminSchools.jsx` and `AdminSchoolEdit.jsx` — demo school data workspace
- `client/src/data/questions.json` — questionnaire
- `client/src/data/schools.js` — fictional sample schools and illustrative ratings
- `client/src/logic.js` — current demo matching and report helpers
- `client/src/data/schema.js` and `migrations.js` — versioned data contracts and safe migration helpers
- `client/src/engine/recommend.js` — standalone evidence-aware recommendation engine (under review; not wired to the UI yet)
- `client/test/` — contract and engine regression tests
- `docs/` — product decisions, architecture, data contracts, roadmap and collaboration guidance
- `PRESENTATION_RUNBOOK.md` — suggested walkthrough and demo guardrails

## Important production gaps

Before using this with real families or schools, the project still needs:

1. A secure backend, database, server-side authentication, role-based access and account recovery.
2. A privacy and security review, including a compliant process for parental consent and handling children’s personal data under applicable Indian law.
3. A real school-data sourcing and verification workflow with source references, dates, responsible reviewers and expiry/re-check rules.
4. A complete, tested adapter from the existing questionnaire and school records to schema v1 and the new recommendation engine.
5. A validated recommendation methodology, complete hard-filter semantics, real commute calculations and transparent handling of unknown facts.
6. End-to-end browser testing, accessibility checks, monitoring, backups and deployment controls.

Do not enter real child information into the current demo. School profiles contain public information linked to official school / board sources. Confirm current fees, admission availability, age rules, transport and safety evidence directly with each campus. No school quality ratings are supplied.
