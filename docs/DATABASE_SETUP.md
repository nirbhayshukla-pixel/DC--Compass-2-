# Supabase database setup

The school directory is moving from browser-local demo data to a shared PostgreSQL database. Supabase is the selected first backend because it provides managed Postgres, authentication and row-level security for this React + Netlify deployment.

## What this migration creates

Run `supabase/migrations/202612140001_school_directory.sql` in the Supabase SQL editor (or through the Supabase CLI migration workflow).

- School organisations and individual campuses are separate.
- Curriculum offerings are campus-, grade- and session-specific.
- Sources are first-class records, with source type, URL/document reference, check date and reviewer.
- Campus facts have explicit verification status, source, date, grade scope and academic session.
- Fees are separate components, never a single ambiguous amount; unknown amounts stay NULL.
- Public visitors can read published directory records only.
- Authenticated school-data admins/editors/reviewers can manage directory records after their account is provisioned.
- Admin role assignment is not available through public signup.

## Configure the project

1. Create a Supabase project in the organisation account that will own School Navigator.
2. Run the SQL migration.
3. In Supabase Authentication, disable open public sign-ups for the admin workspace. Invite the first admin account.
4. Insert that invited user's auth UUID into `public.admin_profiles` with role `admin` using the SQL editor. Do not expose service-role credentials in the browser.
5. In the Supabase project Connect panel, copy the project URL and publishable key.
6. Add these values to the local root `.env.local` and to Netlify Project configuration → Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
7. Redeploy after adding Netlify environment variables. Keep any service-role/secret key in server-side function environment variables only; never use a `VITE_` prefix for a secret.

A publishable browser key is only safe with row-level security enabled and least-privilege policies. Never put a Supabase service-role or secret key in React code, a committed file, or a `VITE_` variable.

## Data entry and verification rules

- Add one row per physical campus, not one row per school brand.
- Add one curriculum offering per programme/grade range/session actually offered.
- Create a source record before marking a fact verified.
- A verified fact must carry a source and a check date; set `valid_until` where the information expires.
- Use `pending`, `unverified`, `not_available` or `not_applicable` honestly. Do not convert unknown fees to zero, unknown transport to false, or missing safety evidence to a pass.
- Fees must include grade scope, academic session, component and frequency. Do not reuse a previous session as a current quote.
- Publish a campus only after its identity, location and core curriculum claims have been reviewed.

## Deliberately not included yet

This first database migration does not migrate parent/child questionnaire answers, implement the admin UI connection, or replace demo login. Those require a separate secure-auth and data-migration phase. Do not collect real child information in the current demo.

## Recommended next implementation steps

1. Configure a Supabase project and supply the public project URL and publishable key through Netlify environment variables.
2. Add a small repository adapter for public school reads and authenticated admin writes.
3. Replace the localStorage admin editor with the database-backed adapter; keep a clearly labelled local demo fallback only for local development.
4. Migrate the four existing PCMC campus profiles as draft records, attach source records, review them, then publish.
5. Add bulk import with validation, duplicate detection, source requirements and a review queue.
6. Replace demo admin login with Supabase Auth and role checks before enabling any writes.
7. Add parent data storage only after privacy, consent, retention and access-control design is reviewed.

## Privacy boundary

The school directory migration intentionally contains no family profiles, child names, dates of birth, addresses or questionnaire answers. Treat any future parent/child data model as a separate privacy-sensitive design requiring data minimisation, parental consent, retention/deletion controls and a security review under applicable Indian law.
