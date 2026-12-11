-- GENERATED FILE — do not edit. Source: docs/specs/supabase-schema.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Supabase schema for SynergyLab (v0)
-- Generated: 2026-01-28

create extension if not exists "pgcrypto";

-- ----------------------------------------
-- Core tables
-- ----------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null,
  team text,
  job_family text,
  level text,
  status text not null default 'active',
  join_date date,
  app_role text not null default 'user' check (app_role in ('user', 'manager', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  purpose text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_in_team text,
  is_active boolean not null default true,
  joined_at timestamptz,
  removed_at timestamptz,
  unique (team_id, user_id)
);

create table if not exists public.trait_surveys (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  version text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trait_questions (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.trait_surveys(id) on delete cascade,
  category text not null,
  prompt_left text not null,
  prompt_right text not null,
  order_index int not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (survey_id, order_index)
);

create table if not exists public.trait_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.trait_questions(id) on delete cascade,
  value smallint not null check (value between 1 and 5),
  source text not null default 'self' check (source in ('self', 'manager')),
  responded_at timestamptz not null default now()
);

create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  source text not null check (source in ('self', 'manager')),
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skill_items (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.skill_assessments(id) on delete cascade,
  tag text not null,
  proficiency smallint not null check (proficiency between 1 and 10),
  unique (assessment_id, tag)
);

create table if not exists public.matrix_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  x_score numeric(5, 2) not null check (x_score between 0 and 100),
  y_score numeric(5, 2) not null check (y_score between 0 and 100),
  computed_at timestamptz not null default now(),
  computed_by text,
  locked boolean not null default false,
  unique (user_id)
);

create table if not exists public.matrix_score_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  x_score numeric(5, 2) not null check (x_score between 0 and 100),
  y_score numeric(5, 2) not null check (y_score between 0 and 100),
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.team_synergy_scores (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  score_total numeric(5, 2) not null check (score_total between 0 and 100),
  balance_index numeric(5, 2) check (balance_index between 0 and 100),
  role_diversity numeric(5, 2) check (role_diversity between 0 and 100),
  psychological_safety_proxy numeric(5, 2) check (psychological_safety_proxy between 0 and 100),
  computed_at timestamptz not null default now(),
  computed_by text,
  locked boolean not null default false,
  unique (team_id)
);

create table if not exists public.team_synergy_history (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  score_total numeric(5, 2) not null check (score_total between 0 and 100),
  metrics_json jsonb,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id text not null,
  before_json jsonb,
  after_json jsonb,
  reason text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------
-- Updated_at triggers
-- ----------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_teams_updated_at on public.teams;
create trigger trg_teams_updated_at
before update on public.teams
for each row execute function public.set_updated_at();

drop trigger if exists trg_trait_surveys_updated_at on public.trait_surveys;
create trigger trg_trait_surveys_updated_at
before update on public.trait_surveys
for each row execute function public.set_updated_at();

drop trigger if exists trg_trait_questions_updated_at on public.trait_questions;
create trigger trg_trait_questions_updated_at
before update on public.trait_questions
for each row execute function public.set_updated_at();

drop trigger if exists trg_skill_assessments_updated_at on public.skill_assessments;
create trigger trg_skill_assessments_updated_at
before update on public.skill_assessments
for each row execute function public.set_updated_at();

-- ----------------------------------------
-- Indexes
-- ----------------------------------------

create index if not exists idx_team_members_team_id on public.team_members(team_id);
create index if not exists idx_team_members_user_id on public.team_members(user_id);
create index if not exists idx_trait_questions_survey_id on public.trait_questions(survey_id);
create index if not exists idx_trait_responses_user_id on public.trait_responses(user_id);
create index if not exists idx_trait_responses_question_id on public.trait_responses(question_id);
create index if not exists idx_skill_assessments_user_id on public.skill_assessments(user_id);
create index if not exists idx_skill_items_assessment_id on public.skill_items(assessment_id);
create index if not exists idx_matrix_scores_user_id on public.matrix_scores(user_id);
create index if not exists idx_matrix_score_history_user_id on public.matrix_score_history(user_id);
create index if not exists idx_team_synergy_scores_team_id on public.team_synergy_scores(team_id);
create index if not exists idx_team_synergy_history_team_id on public.team_synergy_history(team_id);
create index if not exists idx_admin_audit_log_actor_id on public.admin_audit_log(actor_id);

-- ----------------------------------------
-- RLS helper functions
-- ----------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.app_role = 'admin'
  );
$$;

create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.app_role in ('manager', 'admin')
  );
$$;

create or replace function public.is_team_manager(team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_members tm
    where tm.user_id = auth.uid()
      and tm.team_id = is_team_manager.team_id
      and tm.is_active = true
      and tm.role_in_team = 'manager'
  );
$$;

create or replace function public.is_team_member(team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_members tm
    where tm.user_id = auth.uid()
      and tm.team_id = is_team_member.team_id
      and tm.is_active = true
  );
$$;

-- 관리자 보정/승인: 점수 오버라이드 + 감사 로그 기록
create or replace function public.apply_matrix_override(
  target_user_id uuid,
  new_x_score numeric,
  new_y_score numeric,
  reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  prev_x numeric(5, 2);
  prev_y numeric(5, 2);
  prev_locked boolean;
begin
  if not public.is_manager() then
    raise exception 'permission denied';
  end if;

  if reason is null or length(trim(reason)) = 0 then
    raise exception 'reason is required';
  end if;

  select x_score, y_score, locked
    into prev_x, prev_y, prev_locked
    from public.matrix_scores
   where user_id = target_user_id;

  if prev_locked is true and not public.is_admin() then
    raise exception 'matrix score is locked';
  end if;

  if prev_x is not null and prev_y is not null then
    insert into public.matrix_score_history (user_id, x_score, y_score, reason)
    values (target_user_id, prev_x, prev_y, reason);
  end if;

  insert into public.matrix_scores (user_id, x_score, y_score, computed_at, computed_by)
  values (target_user_id, new_x_score, new_y_score, now(), 'manager')
  on conflict (user_id) do update
    set x_score = excluded.x_score,
        y_score = excluded.y_score,
        computed_at = now(),
        computed_by = 'manager';

  insert into public.admin_audit_log (
    actor_id,
    action,
    target_type,
    target_id,
    before_json,
    after_json,
    reason
  )
  values (
    auth.uid(),
    'override',
    'matrix',
    target_user_id::text,
    jsonb_build_object('x_score', prev_x, 'y_score', prev_y),
    jsonb_build_object('x_score', new_x_score, 'y_score', new_y_score),
    reason
  );
end;
$$;

grant execute on function public.apply_matrix_override(uuid, numeric, numeric, text) to authenticated;

-- 관리자 승인: 점수 변경 없음, 감사 로그만 기록
create or replace function public.apply_matrix_approve(
  target_user_id uuid,
  reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  prev_x numeric(5, 2);
  prev_y numeric(5, 2);
begin
  if not public.is_manager() then
    raise exception 'permission denied';
  end if;

  select x_score, y_score
    into prev_x, prev_y
    from public.matrix_scores
   where user_id = target_user_id;

  insert into public.admin_audit_log (
    actor_id,
    action,
    target_type,
    target_id,
    before_json,
    after_json,
    reason
  )
  values (
    auth.uid(),
    'approve',
    'matrix',
    target_user_id::text,
    jsonb_build_object('x_score', prev_x, 'y_score', prev_y),
    jsonb_build_object('x_score', prev_x, 'y_score', prev_y),
    reason
  );
end;
$$;

grant execute on function public.apply_matrix_approve(uuid, text) to authenticated;

-- ----------------------------------------
-- Auth trigger: auto-create profile row
-- ----------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.email, 'Unnamed'),
    'Unassigned'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ----------------------------------------
-- Row Level Security (baseline)
-- ----------------------------------------

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.trait_surveys enable row level security;
alter table public.trait_questions enable row level security;
alter table public.trait_responses enable row level security;
alter table public.skill_assessments enable row level security;
alter table public.skill_items enable row level security;
alter table public.matrix_scores enable row level security;
alter table public.matrix_score_history enable row level security;
alter table public.team_synergy_scores enable row level security;
alter table public.team_synergy_history enable row level security;
alter table public.admin_audit_log enable row level security;

-- profiles
create policy "profiles_select_own_or_manager"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_manager());

create policy "profiles_insert_self"
on public.profiles for insert to authenticated
with check (id = auth.uid() or public.is_manager());

create policy "profiles_update_own_or_admin"
on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- teams
create policy "teams_select_authenticated"
on public.teams for select to authenticated
using (public.is_manager() or public.is_team_member(id));

create policy "teams_write_manager"
on public.teams for insert to authenticated
with check (public.is_manager());

create policy "teams_update_manager"
on public.teams for update to authenticated
using (public.is_manager())
with check (public.is_manager());

create policy "teams_delete_manager"
on public.teams for delete to authenticated
using (public.is_manager());

-- team_members
create policy "team_members_select_authenticated"
on public.team_members for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

create policy "team_members_write_manager"
on public.team_members for insert to authenticated
with check (public.is_manager() or public.is_team_manager(team_id));

create policy "team_members_update_manager"
on public.team_members for update to authenticated
using (public.is_manager() or public.is_team_manager(team_id))
with check (public.is_manager() or public.is_team_manager(team_id));

create policy "team_members_delete_manager"
on public.team_members for delete to authenticated
using (public.is_manager() or public.is_team_manager(team_id));

-- trait_surveys
create policy "trait_surveys_select_authenticated"
on public.trait_surveys for select to authenticated
using (true);

create policy "trait_surveys_write_admin"
on public.trait_surveys for insert to authenticated
with check (public.is_admin());

create policy "trait_surveys_update_admin"
on public.trait_surveys for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "trait_surveys_delete_admin"
on public.trait_surveys for delete to authenticated
using (public.is_admin());

-- trait_questions
create policy "trait_questions_select_authenticated"
on public.trait_questions for select to authenticated
using (true);

create policy "trait_questions_write_admin"
on public.trait_questions for insert to authenticated
with check (public.is_admin());

create policy "trait_questions_update_admin"
on public.trait_questions for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "trait_questions_delete_admin"
on public.trait_questions for delete to authenticated
using (public.is_admin());

-- trait_responses
create policy "trait_responses_select_own_or_manager"
on public.trait_responses for select to authenticated
using (user_id = auth.uid() or public.is_manager());

create policy "trait_responses_insert_self_or_manager"
on public.trait_responses for insert to authenticated
with check (
  (user_id = auth.uid() and source = 'self')
  or (public.is_manager() and source = 'manager')
);

-- skill_assessments
create policy "skill_assessments_select_own_or_manager"
on public.skill_assessments for select to authenticated
using (user_id = auth.uid() or public.is_manager());

create policy "skill_assessments_insert_self_or_manager"
on public.skill_assessments for insert to authenticated
with check (
  (user_id = auth.uid() and source = 'self')
  or (public.is_manager() and source = 'manager')
);

create policy "skill_assessments_update_own_or_manager"
on public.skill_assessments for update to authenticated
using (user_id = auth.uid() or public.is_manager())
with check (user_id = auth.uid() or public.is_manager());

-- skill_items
create policy "skill_items_select_own_or_manager"
on public.skill_items for select to authenticated
using (
  exists (
    select 1 from public.skill_assessments sa
    where sa.id = skill_items.assessment_id
      and (sa.user_id = auth.uid() or public.is_manager())
  )
);

create policy "skill_items_insert_own_or_manager"
on public.skill_items for insert to authenticated
with check (
  exists (
    select 1 from public.skill_assessments sa
    where sa.id = skill_items.assessment_id
      and (sa.user_id = auth.uid() or public.is_manager())
  )
);

create policy "skill_items_update_own_or_manager"
on public.skill_items for update to authenticated
using (
  exists (
    select 1 from public.skill_assessments sa
    where sa.id = skill_items.assessment_id
      and (sa.user_id = auth.uid() or public.is_manager())
  )
)
with check (
  exists (
    select 1 from public.skill_assessments sa
    where sa.id = skill_items.assessment_id
      and (sa.user_id = auth.uid() or public.is_manager())
  )
);

-- matrix_scores
create policy "matrix_scores_select_authenticated"
on public.matrix_scores for select to authenticated
using (user_id = auth.uid() or public.is_manager());

create policy "matrix_scores_insert_own"
on public.matrix_scores for insert to authenticated
with check (user_id = auth.uid());

create policy "matrix_scores_update_own"
on public.matrix_scores for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- matrix_score_history
create policy "matrix_score_history_select_authenticated"
on public.matrix_score_history for select to authenticated
using (user_id = auth.uid() or public.is_manager());

-- team_synergy_scores
create policy "team_synergy_scores_select_authenticated"
on public.team_synergy_scores for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

-- team_synergy_history
create policy "team_synergy_history_select_authenticated"
on public.team_synergy_history for select to authenticated
using (public.is_manager() or public.is_team_member(team_id));

-- admin_audit_log
create policy "admin_audit_log_select_admin"
on public.admin_audit_log for select to authenticated
using (public.is_admin());

create policy "admin_audit_log_insert_manager"
on public.admin_audit_log for insert to authenticated
with check (public.is_manager());
