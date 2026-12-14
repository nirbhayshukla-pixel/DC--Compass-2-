-- Dream Catalyzer School Navigator
-- Initial relational school directory. Does not store parent or child questionnaire data.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'editor', 'reviewer')),
  display_name text,
  created_at timestamptz not null default now()
);

create or replace function public.is_school_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_profiles p
    where p.user_id = (select auth.uid())
      and p.role in ('admin', 'editor', 'reviewer')
  );
$$;

create table if not exists public.school_organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website_url text,
  organisation_type text not null default 'school_group'
    check (organisation_type in ('independent_school', 'school_group', 'trust', 'society', 'other')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campuses (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.school_organisations(id) on delete set null,
  slug text not null unique,
  name text not null,
  campus_name text,
  address text,
  locality text,
  city text not null,
  district text,
  state text not null default 'Maharashtra',
  postal_code text,
  country_code char(2) not null default 'IN',
  latitude numeric(9,6),
  longitude numeric(9,6),
  phone text,
  email text,
  website_url text,
  admissions_url text,
  map_url text,
  directory_status text not null default 'draft'
    check (directory_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null and longitude is null) or (latitude between -90 and 90 and longitude between -180 and 180))
);

create table if not exists public.curriculum_offerings (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  authority_name text not null,
  programme_name text,
  affiliation_number text,
  grade_from text,
  grade_to text,
  academic_session text,
  offering_status text not null default 'unverified'
    check (offering_status in ('verified', 'unverified', 'pending', 'not_available', 'not_applicable')),
  source_id uuid,
  verified_on date,
  valid_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.school_sources (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid references public.campuses(id) on delete cascade,
  title text not null,
  source_type text not null
    check (source_type in ('official_document', 'school_website', 'school_contact', 'site_visit', 'regulator', 'third_party')),
  url text,
  document_reference text,
  published_on date,
  checked_on date not null default current_date,
  checked_by uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.curriculum_offerings
  drop constraint if exists curriculum_offerings_source_id_fkey;
alter table public.curriculum_offerings
  add constraint curriculum_offerings_source_id_fkey
  foreign key (source_id) references public.school_sources(id) on delete set null;

create table if not exists public.campus_facts (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  fact_key text not null,
  value jsonb,
  verification_status text not null default 'unverified'
    check (verification_status in ('verified', 'unverified', 'pending', 'not_available', 'not_applicable')),
  source_id uuid references public.school_sources(id) on delete set null,
  verified_on date,
  valid_until date,
  academic_session text,
  grade_scope text,
  reviewer_id uuid references auth.users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campus_id, fact_key, academic_session, grade_scope)
);

create table if not exists public.fee_schedules (
  id uuid primary key default gen_random_uuid(),
  campus_id uuid not null references public.campuses(id) on delete cascade,
  academic_session text not null,
  grade_scope text not null,
  fee_component text not null,
  amount_inr numeric(12,2),
  frequency text not null default 'annual'
    check (frequency in ('one_time', 'monthly', 'term', 'annual', 'refundable_deposit', 'variable')),
  verification_status text not null default 'unverified'
    check (verification_status in ('verified', 'unverified', 'pending', 'not_available', 'not_applicable')),
  source_id uuid references public.school_sources(id) on delete set null,
  verified_on date,
  valid_until date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (amount_inr is null or amount_inr >= 0)
);

create index if not exists campuses_directory_idx on public.campuses(directory_status, city, locality);
create index if not exists offerings_campus_idx on public.curriculum_offerings(campus_id, authority_name);
create index if not exists facts_campus_key_idx on public.campus_facts(campus_id, fact_key);
create index if not exists fees_campus_session_idx on public.fee_schedules(campus_id, academic_session);

do $$
declare t text;
begin
  foreach t in array array['school_organisations','campuses','curriculum_offerings','campus_facts','fee_schedules'] loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format('create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

alter table public.admin_profiles enable row level security;
alter table public.school_organisations enable row level security;
alter table public.campuses enable row level security;
alter table public.curriculum_offerings enable row level security;
alter table public.school_sources enable row level security;
alter table public.campus_facts enable row level security;
alter table public.fee_schedules enable row level security;

-- Admin identities are provisioned by a trusted project owner, never by public signup.
create policy "admins read own admin profile" on public.admin_profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "admins manage admin profiles" on public.admin_profiles
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads published organisations" on public.school_organisations
  for select to anon, authenticated using (
    exists (select 1 from public.campuses c where c.organisation_id = id and c.directory_status = 'published')
  );
create policy "admins manage organisations" on public.school_organisations
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads published campuses" on public.campuses
  for select to anon, authenticated using (directory_status = 'published');
create policy "admins manage campuses" on public.campuses
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads published offerings" on public.curriculum_offerings
  for select to anon, authenticated using (
    exists (select 1 from public.campuses c where c.id = campus_id and c.directory_status = 'published')
  );
create policy "admins manage offerings" on public.curriculum_offerings
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads sources for published campuses" on public.school_sources
  for select to anon, authenticated using (
    campus_id is not null and exists (
      select 1 from public.campuses c where c.id = campus_id and c.directory_status = 'published'
    )
  );
create policy "admins manage sources" on public.school_sources
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads facts for published campuses" on public.campus_facts
  for select to anon, authenticated using (
    exists (select 1 from public.campuses c where c.id = campus_id and c.directory_status = 'published')
  );
create policy "admins manage facts" on public.campus_facts
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

create policy "public reads fees for published campuses" on public.fee_schedules
  for select to anon, authenticated using (
    exists (select 1 from public.campuses c where c.id = campus_id and c.directory_status = 'published')
  );
create policy "admins manage fees" on public.fee_schedules
  for all to authenticated using (public.is_school_admin()) with check (public.is_school_admin());

grant usage on schema public to anon, authenticated;
grant select on public.school_organisations, public.campuses, public.curriculum_offerings,
  public.school_sources, public.campus_facts, public.fee_schedules to anon, authenticated;
grant insert, update, delete on public.school_organisations, public.campuses, public.curriculum_offerings,
  public.school_sources, public.campus_facts, public.fee_schedules to authenticated;
grant select, insert, update, delete on public.admin_profiles to authenticated;

-- No policies or grants are created for parent questionnaire data in this migration.
