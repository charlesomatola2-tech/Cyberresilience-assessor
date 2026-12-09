-- CyberResilience Assessor: decision-support schema (8 December 2026)
-- Adds sectors, prioritised risks, regulatory readiness, simulation results and case studies.
-- Safe to run more than once. Run in the Supabase SQL Editor, then run supabase/seed.sql.

begin;

-- 1. Base table, created only on a fresh project (the live table already exists)
create table if not exists public.assessments (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  org_name    text,
  sector      text,
  size        text,
  answers     jsonb not null,
  total_score smallint
);

-- 2. Sector reference data (IBM 2024 breach cost, Verizon DBIR 2025 industry label)
create table if not exists public.sectors (
  id                    text primary key,
  dbir_industry         text not null,
  ibm_breach_cost_usd_m numeric(6, 2) not null,
  source                text not null
);

insert into public.sectors (id, dbir_industry, ibm_breach_cost_usd_m, source) values
  ('Finance',            'Financial and Insurance (NAICS 52)', 6.08, 'IBM Cost of a Data Breach 2024; Verizon DBIR 2025'),
  ('Healthcare',         'Healthcare (NAICS 62)',              9.77, 'IBM Cost of a Data Breach 2024; Verizon DBIR 2025'),
  ('Retail',             'Retail (NAICS 44-45)',               3.48, 'IBM Cost of a Data Breach 2024; Verizon DBIR 2025'),
  ('Technology',         'Information (NAICS 51)',             5.45, 'IBM Cost of a Data Breach 2024; Verizon DBIR 2025'),
  ('Telecommunications', 'Information (NAICS 51)',             4.09, 'IBM Cost of a Data Breach 2024; Verizon DBIR 2025')
on conflict (id) do update set
  dbir_industry = excluded.dbir_industry,
  ibm_breach_cost_usd_m = excluded.ibm_breach_cost_usd_m,
  source = excluded.source;

-- 3. New columns on assessments (snapshots of the decision-support results)
alter table public.assessments
  add column if not exists overall_tier      text,
  add column if not exists model_version     text,
  add column if not exists risk_summary      jsonb,
  add column if not exists readiness_summary jsonb;

alter table public.assessments drop constraint if exists assessments_overall_tier_label;
alter table public.assessments add constraint assessments_overall_tier_label
  check (overall_tier in ('Partial', 'Risk Informed', 'Repeatable', 'Adaptive')) not valid;

-- Sector must be one of the five supported sectors (checked for new rows; older rows are left as they are)
alter table public.assessments drop constraint if exists assessments_sector_check;
alter table public.assessments drop constraint if exists assessments_sector_fkey;
alter table public.assessments add constraint assessments_sector_fkey
  foreign key (sector) references public.sectors (id) not valid;

create index if not exists assessments_user_created_idx on public.assessments (user_id, created_at desc);

-- 4. Child tables, typed to match assessments.id (uuid or bigint)
do $$
declare
  id_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into id_type
  from pg_attribute a
  where a.attrelid = 'public.assessments'::regclass and a.attname = 'id';

  execute format($sql$
    create table if not exists public.assessment_risks (
      id                bigint generated always as identity primary key,
      assessment_id     %1$s not null references public.assessments (id) on delete cascade,
      rank              smallint not null check (rank between 1 and 24),
      question_id       text not null,
      csf_category      text not null,
      priority_label    text not null check (priority_label in ('High', 'Medium', 'Low')),
      priority_score    smallint not null check (priority_score between 1 and 27),
      gap_severity      smallint not null check (gap_severity between 1 and 3),
      sector_weight     smallint not null check (sector_weight between 1 and 3),
      asset_criticality smallint not null check (asset_criticality between 1 and 3),
      asset_id          text not null,
      unique (assessment_id, question_id)
    )$sql$, id_type);

  -- Readiness is capped at 90 per cent: the database refuses 100% "compliant" values
  execute format($sql$
    create table if not exists public.assessment_readiness (
      id                 bigint generated always as identity primary key,
      assessment_id      %1$s not null references public.assessments (id) on delete cascade,
      regulation_id      text not null,
      readiness_pct      smallint not null check (readiness_pct between 0 and 90),
      rating             text not null check (rating in ('red', 'amber', 'green')),
      priority           smallint not null check (priority between 1 and 10),
      gap_count          smallint not null check (gap_count >= 0),
      critical_gap_count smallint not null check (critical_gap_count >= 0),
      unique (assessment_id, regulation_id)
    )$sql$, id_type);

  execute format($sql$
    create table if not exists public.assessment_simulations (
      id            bigint generated always as identity primary key,
      assessment_id %1$s not null references public.assessments (id) on delete cascade,
      created_at    timestamptz not null default now(),
      model_version text not null,
      inputs        jsonb not null,
      results       jsonb not null
    )$sql$, id_type);
end
$$;

create index if not exists assessment_simulations_assessment_idx on public.assessment_simulations (assessment_id);

-- 5. Case studies: keep any August 2026 table under a new name, then create the current one
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'case_studies' and column_name = 'organisation_name'
  ) then
    alter table public.case_studies rename to case_studies_legacy_aug2026;
    if exists (select 1 from pg_constraint where conname = 'case_studies_pkey') then
      alter table public.case_studies_legacy_aug2026 rename constraint case_studies_pkey to case_studies_legacy_aug2026_pkey;
    end if;
  end if;
end
$$;

create table if not exists public.case_studies (
  id                text primary key,
  org_name          text not null,
  sector            text not null references public.sectors (id),
  breach_year       smallint not null,
  breach_cost_label text not null,
  gv_tier           smallint not null check (gv_tier between 1 and 4),
  id_tier           smallint not null check (id_tier between 1 and 4),
  pr_tier           smallint not null check (pr_tier between 1 and 4),
  de_tier           smallint not null check (de_tier between 1 and 4),
  rs_tier           smallint not null check (rs_tier between 1 and 4),
  rc_tier           smallint not null check (rc_tier between 1 and 4),
  total_score       smallint generated always as (gv_tier + id_tier + pr_tier + de_tier + rs_tier + rc_tier) stored,
  overall_tier      text not null check (overall_tier in ('Partial', 'Risk Informed', 'Repeatable', 'Adaptive')),
  answers           jsonb not null,
  risk_summary      jsonb not null,
  readiness_summary jsonb not null,
  model_version     text not null,
  source            text not null
);

-- 6. Row-Level Security
alter table public.assessments            enable row level security;
alter table public.assessment_risks       enable row level security;
alter table public.assessment_readiness   enable row level security;
alter table public.assessment_simulations enable row level security;
alter table public.sectors                enable row level security;
alter table public.case_studies           enable row level security;

-- Remove every existing policy on assessments (including any August 2026 anonymous read policy)
do $$
declare
  p record;
begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'assessments' loop
    execute format('drop policy %I on public.assessments', p.policyname);
  end loop;
end
$$;

create policy assessments_select_own on public.assessments
  for select to authenticated using (user_id::text = (select auth.uid())::text);
create policy assessments_insert_own on public.assessments
  for insert to authenticated with check (user_id::text = (select auth.uid())::text);
create policy assessments_update_own on public.assessments
  for update to authenticated
  using (user_id::text = (select auth.uid())::text)
  with check (user_id::text = (select auth.uid())::text);
create policy assessments_delete_own on public.assessments
  for delete to authenticated using (user_id::text = (select auth.uid())::text);

-- Child rows are visible and writable only through an assessment the user owns
do $$
declare
  t text;
  owns text := 'exists (select 1 from public.assessments a where a.id = assessment_id and a.user_id::text = (select auth.uid())::text)';
begin
  foreach t in array array['assessment_risks', 'assessment_readiness', 'assessment_simulations'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert_own', t);
    execute format('drop policy if exists %I on public.%I', t || '_delete_own', t);
    execute format('create policy %I on public.%I for select to authenticated using (%s)', t || '_select_own', t, owns);
    execute format('create policy %I on public.%I for insert to authenticated with check (%s)', t || '_insert_own', t, owns);
    execute format('create policy %I on public.%I for delete to authenticated using (%s)', t || '_delete_own', t, owns);
  end loop;
end
$$;

-- Reference data is readable by everyone and writable by no client role
drop policy if exists sectors_read_all on public.sectors;
create policy sectors_read_all on public.sectors for select to anon, authenticated using (true);
drop policy if exists case_studies_read_all on public.case_studies;
create policy case_studies_read_all on public.case_studies for select to anon, authenticated using (true);

-- 7. Table privileges (RLS above still decides which rows)
revoke all on public.assessments, public.assessment_risks, public.assessment_readiness, public.assessment_simulations from anon;
grant select, insert, update, delete on public.assessments to authenticated;
grant select, insert, delete on public.assessment_risks, public.assessment_readiness, public.assessment_simulations to authenticated;
grant select on public.sectors, public.case_studies to anon, authenticated;

commit;
