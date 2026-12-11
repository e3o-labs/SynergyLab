-- GENERATED FILE — do not edit. Source: docs/specs/public-intake-update-2026-04-06.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Public intake update (additive)
-- Generated: 2026-04-06
-- Prerequisite:
--   - docs/specs/supabase-schema.sql applied
--   - docs/specs/pre-user-update-2026-02-26.sql applied
-- Purpose:
--   - Add public invite/submission staging for non-member self input
--   - Add summary RPCs for pre-user public intake monitoring
--   - Preserve source when mapping pre-user data into user tables

begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Public intake display metadata. These columns are additive and do not change
-- existing v1.0 scoring or any automatic matrix_scores flow.
alter table public.trait_questions
  add column if not exists prompt_text text,
  add column if not exists domain_key text,
  add column if not exists construct_key text,
  add column if not exists score_direction text not null default 'right_positive',
  add column if not exists weight numeric(8, 4) not null default 1,
  add column if not exists interpretation_note text;

alter table public.trait_questions
  drop constraint if exists trait_questions_score_direction_check;

alter table public.trait_questions
  add constraint trait_questions_score_direction_check
  check (score_direction in ('right_positive', 'left_positive', 'neutral'));

alter table public.trait_questions
  drop constraint if exists trait_questions_weight_check;

alter table public.trait_questions
  add constraint trait_questions_weight_check
  check (weight > 0 and weight <= 5);

comment on column public.trait_questions.prompt_text is
  'Public intake/AEB display metadata: respondent-facing situation question. Existing prompt_left/right remain as bipolar anchors.';
comment on column public.trait_questions.domain_key is
  'AEB display metadata: measurement domain key. Does not change existing scoring automatically.';
comment on column public.trait_questions.construct_key is
  'AEB display metadata: construct key. Does not change existing scoring automatically.';
comment on column public.trait_questions.score_direction is
  'AEB display metadata: future scoring direction hint. Public intake v1.0 preview scoring remains unchanged.';
comment on column public.trait_questions.weight is
  'AEB display metadata: future item weight hint. Public intake v1.0 preview scoring remains unchanged.';
comment on column public.trait_questions.interpretation_note is
  'AEB display metadata: interpretation boundary shown in review surfaces.';

update public.trait_questions
   set prompt_text = case id
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01' then '프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02' then '반복 업무를 처리할 때 선호하는 방식은?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03' then '업무 외 학습 주제를 고를 때 기준은?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04' then '마감 직전 사소한 버그가 발견되었다면?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05' then '레거시 코드를 개선해야 한다면?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06' then '요구사항이 모호할 때 선호하는 접근은?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07' then '팀의 프로세스나 규칙이 있을 때?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08' then '요구사항이 급변할 때 반응은?'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09' then '회의 중 새로운 아이디어가 나오면?'
       else prompt_text
     end,
     domain_key = case id
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01' then 'technology'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02' then 'technology'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03' then 'technology'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04' then 'risk_execution'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05' then 'risk_execution'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06' then 'risk_execution'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07' then 'collaboration'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08' then 'collaboration'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09' then 'collaboration'
       else domain_key
     end,
     construct_key = case id
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01' then 'tech_adoption'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02' then 'process_improvement'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03' then 'learning_orientation'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04' then 'release_risk'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05' then 'refactor_risk'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06' then 'ambiguity_response'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07' then 'rule_flexibility'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08' then 'change_response'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09' then 'ideation_style'
       else construct_key
     end,
     score_direction = coalesce(score_direction, 'right_positive'),
     weight = coalesce(weight, 1),
     interpretation_note = case id
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01' then '기술 선택의 안정성/탐색성 선호를 본다. 기술 역량 점수가 아니다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02' then '업무 개선 방식 선호를 본다. 자동화 역량을 직접 측정하지 않는다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03' then '학습 방향 선호를 본다. 개인 생활 방식 평가는 아니다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04' then '출시 의사결정의 안정/속도 균형을 본다. 품질 태도 우열이 아니다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05' then '구조 개선 리스크 감수 성향을 본다. 정답 방향은 상황에 따라 달라진다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06' then '불확실성 대응 방식을 본다. 계획형/탐색형 모두 유효하다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07' then '규칙 운용 방식 선호를 본다. 조직 성숙도와 함께 해석해야 한다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08' then '변경 대응 방식 선호를 본다. 무조건 수용/거절의 우열이 아니다.'
       when 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09' then '아이디어 처리 방식을 본다. 창의성 자체를 직접 측정하지 않는다.'
       else interpretation_note
     end
 where id in (
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08',
   'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09'
 );

create table if not exists public.public_intake_invites (
  id uuid primary key default gen_random_uuid(),
  pre_user_id uuid not null references public.pre_users(id) on delete cascade,
  survey_id uuid not null references public.trait_surveys(id) on delete restrict,
  token_hash text not null,
  status text not null default 'issued' check (status in ('issued', 'opened', 'submitted', 'expired', 'revoked')),
  expires_at timestamptz not null,
  max_submission_count integer not null default 1 check (max_submission_count between 1 and 10),
  submission_count integer not null default 0 check (submission_count >= 0),
  opened_at timestamptz,
  submitted_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_intake_submissions (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.public_intake_invites(id) on delete cascade,
  pre_user_id uuid not null references public.pre_users(id) on delete cascade,
  submission_no integer not null check (submission_no >= 1),
  source text not null default 'self' check (source in ('self')),
  respondent_name text,
  consent_version text,
  survey_answer_count integer not null default 0 check (survey_answer_count >= 0),
  skill_item_count integer not null default 0 check (skill_item_count >= 0),
  ax_observation_count integer not null default 0 check (ax_observation_count >= 0),
  ax_observations jsonb not null default '[]'::jsonb,
  preview_x_score numeric(5, 2),
  preview_y_score numeric(5, 2),
  status text not null default 'accepted' check (status in ('accepted', 'rejected')),
  rejection_reason text,
  client_ip_hash text,
  user_agent_hash text,
  submitted_at timestamptz not null default now(),
  unique (invite_id, submission_no)
);

alter table public.pre_trait_responses
  add column if not exists submission_id uuid references public.public_intake_submissions(id) on delete set null;

alter table public.pre_skill_assessments
  add column if not exists submission_id uuid references public.public_intake_submissions(id) on delete set null;

alter table public.public_intake_submissions
  add column if not exists respondent_name text;

alter table public.public_intake_submissions
  add column if not exists ax_observation_count integer not null default 0;

alter table public.public_intake_submissions
  add column if not exists ax_observations jsonb not null default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'public_intake_submissions_ax_observation_count_check'
      and conrelid = 'public.public_intake_submissions'::regclass
  ) then
    alter table public.public_intake_submissions
      add constraint public_intake_submissions_ax_observation_count_check
      check (ax_observation_count >= 0);
  end if;
end $$;

drop trigger if exists trg_public_intake_invites_updated_at on public.public_intake_invites;
create trigger trg_public_intake_invites_updated_at
before update on public.public_intake_invites
for each row execute function public.set_updated_at();

create unique index if not exists uq_public_intake_invites_token_hash
  on public.public_intake_invites (token_hash);

create unique index if not exists uq_public_intake_invites_pre_user_active
  on public.public_intake_invites (pre_user_id)
  where status in ('issued', 'opened');

create index if not exists idx_public_intake_invites_pre_user_id
  on public.public_intake_invites (pre_user_id);

create index if not exists idx_public_intake_invites_expires_at
  on public.public_intake_invites (expires_at);

create index if not exists idx_public_intake_submissions_pre_user_id
  on public.public_intake_submissions (pre_user_id, submitted_at desc);

create index if not exists idx_public_intake_submissions_invite_id
  on public.public_intake_submissions (invite_id, submission_no desc);

create index if not exists idx_pre_trait_responses_submission_id
  on public.pre_trait_responses (submission_id);

create index if not exists idx_pre_skill_assessments_submission_id
  on public.pre_skill_assessments (submission_id);

create or replace function public.hash_public_intake_token(raw_token text)
returns text
language sql
stable
set search_path = public
as $$
  select case
    when raw_token is null or length(trim(raw_token)) = 0 then null
    else encode(
      extensions.digest(
        raw_token || coalesce(current_setting('app.settings.public_intake_token_pepper', true), ''),
        'sha256'
      ),
      'hex'
    )
  end;
$$;

create or replace function public.issue_public_intake_invite(
  target_pre_user_id uuid,
  target_survey_id uuid default null,
  expires_in_hours integer default 168,
  max_submission_count integer default 1
)
returns table (
  invite_id uuid,
  plain_token text,
  survey_id uuid,
  expires_at timestamptz,
  status text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  pre_owner uuid;
  pre_mapped_user_id uuid;
  resolved_survey_id uuid;
  generated_token text;
  new_expires_at timestamptz;
  new_invite_id uuid;
  new_status text;
begin
  if not (public.is_manager() or public.is_registrar()) then
    raise exception 'permission denied';
  end if;

  if target_pre_user_id is null then
    raise exception 'pre_user_id is required';
  end if;

  if expires_in_hours is null or expires_in_hours < 1 or expires_in_hours > 720 then
    raise exception 'expires_in_hours out of range';
  end if;

  if max_submission_count is null or max_submission_count < 1 or max_submission_count > 10 then
    raise exception 'max_submission_count out of range';
  end if;

  select pu.created_by, pu.mapped_user_id
    into pre_owner, pre_mapped_user_id
    from public.pre_users pu
   where pu.id = target_pre_user_id
   for update;

  if pre_owner is null then
    raise exception 'pre user not found';
  end if;

  if not public.is_manager() and pre_owner <> auth.uid() then
    raise exception 'permission denied';
  end if;

  if pre_mapped_user_id is not null then
    raise exception 'pre user already mapped';
  end if;

  resolved_survey_id := target_survey_id;
  if resolved_survey_id is null then
    select ts.id
      into resolved_survey_id
      from public.trait_surveys ts
     where ts.is_active = true
     order by ts.updated_at desc, ts.created_at desc
     limit 1;
  end if;

  if resolved_survey_id is null then
    raise exception 'active survey not found';
  end if;

  update public.public_intake_invites pii
     set status = 'revoked',
         revoked_at = coalesce(revoked_at, now()),
         updated_at = now()
   where pii.pre_user_id = target_pre_user_id
     and pii.status in ('issued', 'opened');

  generated_token := 'pit_' || encode(extensions.gen_random_bytes(24), 'hex');
  new_expires_at := now() + make_interval(hours => expires_in_hours);

  insert into public.public_intake_invites (
    pre_user_id,
    survey_id,
    token_hash,
    status,
    expires_at,
    max_submission_count,
    submission_count,
    created_by
  )
  values (
    target_pre_user_id,
    resolved_survey_id,
    public.hash_public_intake_token(generated_token),
    'issued',
    new_expires_at,
    max_submission_count,
    0,
    auth.uid()
  )
  returning public_intake_invites.id, public_intake_invites.status
    into new_invite_id, new_status;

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
    'issue_public_intake_invite',
    'public_intake_invite',
    new_invite_id::text,
    null,
    jsonb_build_object(
      'pre_user_id', target_pre_user_id,
      'survey_id', resolved_survey_id,
      'expires_at', new_expires_at,
      'max_submission_count', max_submission_count,
      'status', new_status
    ),
    null
  );

  invite_id := new_invite_id;
  plain_token := generated_token;
  survey_id := resolved_survey_id;
  expires_at := new_expires_at;
  status := new_status;
  return next;
end;
$$;

create or replace function public.revoke_public_intake_invite(
  target_invite_id uuid,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  invite_row record;
begin
  if not (public.is_manager() or public.is_registrar()) then
    raise exception 'permission denied';
  end if;

  select
    pii.id,
    pii.pre_user_id,
    pii.status,
    pii.revoked_at,
    pu.created_by as pre_owner
  into invite_row
  from public.public_intake_invites pii
  join public.pre_users pu on pu.id = pii.pre_user_id
  where pii.id = target_invite_id
  for update;

  if invite_row.id is null then
    raise exception 'invite not found';
  end if;

  if not public.is_manager() and invite_row.pre_owner <> auth.uid() then
    raise exception 'permission denied';
  end if;

  update public.public_intake_invites
     set status = 'revoked',
         revoked_at = coalesce(revoked_at, now()),
         updated_at = now()
   where id = target_invite_id;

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
    'revoke_public_intake_invite',
    'public_intake_invite',
    target_invite_id::text,
    jsonb_build_object(
      'status', invite_row.status,
      'revoked_at', invite_row.revoked_at
    ),
    jsonb_build_object(
      'status', 'revoked',
      'revoked_at', now()
    ),
    reason
  );
end;
$$;

create or replace function public.get_public_intake_link(
  raw_token text,
  mark_opened boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  invite_row record;
  effective_status text;
  questions_json jsonb := '[]'::jsonb;
begin
  if raw_token is null or length(trim(raw_token)) = 0 then
    return jsonb_build_object(
      'valid', false,
      'error_code', 'token_required'
    );
  end if;

  select
    pii.id,
    pii.pre_user_id,
    pii.survey_id,
    pii.status,
    pii.expires_at,
    pii.max_submission_count,
    pii.submission_count,
    pii.opened_at,
    pii.submitted_at,
    pii.revoked_at,
    pu.display_name,
    ts.title as survey_title,
    ts.version as survey_version
  into invite_row
  from public.public_intake_invites pii
  join public.pre_users pu on pu.id = pii.pre_user_id
  join public.trait_surveys ts on ts.id = pii.survey_id
  where pii.token_hash = public.hash_public_intake_token(raw_token)
  order by pii.created_at desc, pii.id desc
  limit 1
  for update;

  if invite_row.id is null then
    return jsonb_build_object(
      'valid', false,
      'error_code', 'not_found'
    );
  end if;

  effective_status := invite_row.status;
  if effective_status in ('issued', 'opened') and invite_row.expires_at < now() then
    update public.public_intake_invites
       set status = 'expired',
           updated_at = now()
     where id = invite_row.id;
    effective_status := 'expired';
  end if;

  if mark_opened and effective_status = 'issued' then
    update public.public_intake_invites
       set status = 'opened',
           opened_at = coalesce(opened_at, now()),
           updated_at = now()
     where id = invite_row.id;
    effective_status := 'opened';
    invite_row.opened_at := coalesce(invite_row.opened_at, now());
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', tq.id,
        'category', tq.category,
        'prompt_text', coalesce(nullif(btrim(tq.prompt_text), ''), tq.category),
        'prompt_left', tq.prompt_left,
        'prompt_right', tq.prompt_right,
        'domain_key', tq.domain_key,
        'construct_key', tq.construct_key,
        'score_direction', tq.score_direction,
        'weight', tq.weight,
        'interpretation_note', tq.interpretation_note,
        'order_index', tq.order_index
      )
      order by tq.order_index
    ),
    '[]'::jsonb
  )
  into questions_json
  from public.trait_questions tq
  where tq.survey_id = invite_row.survey_id
    and tq.is_active = true;

  return jsonb_build_object(
    'valid', effective_status in ('issued', 'opened'),
    'error_code',
      case
        when effective_status = 'revoked' then 'revoked'
        when effective_status = 'expired' then 'expired'
        when effective_status = 'submitted' then 'submitted'
        else null
      end,
    'invite', jsonb_build_object(
      'id', invite_row.id,
      'pre_user_id', invite_row.pre_user_id,
      'survey_id', invite_row.survey_id,
      'status', effective_status,
      'raw_status', invite_row.status,
      'expires_at', invite_row.expires_at,
      'max_submission_count', invite_row.max_submission_count,
      'submission_count', invite_row.submission_count,
      'opened_at', invite_row.opened_at,
      'submitted_at', invite_row.submitted_at,
      'revoked_at', invite_row.revoked_at
    ),
    'subject', jsonb_build_object(
      'display_name', invite_row.display_name
    ),
    'survey', jsonb_build_object(
      'id', invite_row.survey_id,
      'title', invite_row.survey_title,
      'version', invite_row.survey_version,
      'questions', questions_json
    )
  );
end;
$$;

drop function if exists public.submit_public_intake(text, jsonb, jsonb, text, text, text);
drop function if exists public.submit_public_intake(text, jsonb, jsonb, text, text, text, text);
drop function if exists public.submit_public_intake(text, jsonb, jsonb, text, text, text, text, jsonb);

create or replace function public.submit_public_intake(
  raw_token text,
  responses_json jsonb,
  skills_json jsonb,
  respondent_name text default null,
  consent_version text default null,
  client_ip_hash text default null,
  user_agent_hash text default null,
  ax_observations_json jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  invite_row record;
  question_count integer := 0;
  response_count integer := 0;
  valid_question_count integer := 0;
  distinct_response_count integer := 0;
  survey_sum integer := 0;
  skill_count integer := 0;
  distinct_skill_count integer := 0;
  skill_avg numeric := 0;
  ax_observation_count integer := 0;
  distinct_ax_key_count integer := 0;
  normalized_ax_observations jsonb := '[]'::jsonb;
  new_submission_id uuid;
  new_assessment_id uuid;
  next_submission_no integer := 0;
  computed_x_score numeric(5, 2) := 0;
  computed_y_score numeric(5, 2) := 0;
  normalized_respondent_name text := nullif(btrim(respondent_name), '');
begin
  if raw_token is null or length(trim(raw_token)) = 0 then
    raise exception 'token is required';
  end if;

  if responses_json is null or jsonb_typeof(responses_json) <> 'array' then
    raise exception 'responses must be an array';
  end if;

  if skills_json is null or jsonb_typeof(skills_json) <> 'array' then
    raise exception 'skills must be an array';
  end if;

  if normalized_respondent_name is null then
    raise exception 'respondent_name is required';
  end if;

  if length(normalized_respondent_name) > 80 then
    raise exception 'respondent_name too long';
  end if;

  select
    pii.id,
    pii.pre_user_id,
    pii.survey_id,
    pii.status,
    pii.expires_at,
    pii.max_submission_count,
    pii.submission_count
  into invite_row
  from public.public_intake_invites pii
  where pii.token_hash = public.hash_public_intake_token(raw_token)
  order by pii.created_at desc, pii.id desc
  limit 1
  for update;

  if invite_row.id is null then
    raise exception 'invite not found';
  end if;

  if invite_row.status in ('issued', 'opened') and invite_row.expires_at < now() then
    update public.public_intake_invites
       set status = 'expired',
           updated_at = now()
     where id = invite_row.id;
    raise exception 'invite expired';
  end if;

  if invite_row.status = 'revoked' then
    raise exception 'invite revoked';
  end if;

  if invite_row.status = 'expired' then
    raise exception 'invite expired';
  end if;

  if invite_row.submission_count >= invite_row.max_submission_count or invite_row.status = 'submitted' then
    raise exception 'submission limit reached';
  end if;

  select count(*)::integer
    into question_count
    from public.trait_questions tq
   where tq.survey_id = invite_row.survey_id
     and tq.is_active = true;

  if question_count <= 0 then
    raise exception 'active survey questions not found';
  end if;

  with response_rows as (
    select
      (elem->>'question_id')::uuid as question_id,
      (elem->>'value')::integer as value
    from jsonb_array_elements(responses_json) elem
  )
  select
    count(*)::integer,
    count(distinct question_id)::integer,
    coalesce(sum(value), 0)::integer
  into
    response_count,
    distinct_response_count,
    survey_sum
  from response_rows;

  if response_count <> question_count or distinct_response_count <> question_count then
    raise exception 'survey response count mismatch';
  end if;

  with response_rows as (
    select
      (elem->>'question_id')::uuid as question_id,
      (elem->>'value')::integer as value
    from jsonb_array_elements(responses_json) elem
  )
  select count(*)::integer
    into valid_question_count
    from response_rows rr
    join public.trait_questions tq
      on tq.id = rr.question_id
     and tq.survey_id = invite_row.survey_id
     and tq.is_active = true
  where rr.value between 1 and 5;

  if valid_question_count <> question_count then
    raise exception 'invalid survey responses';
  end if;

  with skill_rows as (
    select
      nullif(btrim(elem->>'tag'), '') as tag,
      (elem->>'proficiency')::integer as proficiency
    from jsonb_array_elements(skills_json) elem
  )
  select
    count(*)::integer,
    count(distinct lower(tag))::integer,
    coalesce(avg(proficiency), 0)::numeric
  into
    skill_count,
    distinct_skill_count,
    skill_avg
  from skill_rows
  where tag is not null
    and length(tag) between 1 and 30
    and proficiency between 1 and 10;

  if skill_count < 3 or skill_count <> jsonb_array_length(skills_json) then
    raise exception 'invalid skill items';
  end if;

  if distinct_skill_count <> skill_count then
    raise exception 'duplicate skill tags are not allowed';
  end if;

  if ax_observations_json is null then
    ax_observations_json := '[]'::jsonb;
  end if;

  if jsonb_typeof(ax_observations_json) <> 'array' then
    raise exception 'ax observations must be an array';
  end if;

  if jsonb_array_length(ax_observations_json) > 12 then
    raise exception 'too many ax observations';
  end if;

  with ax_rows as (
    select
      elem.ordinality,
      nullif(btrim(elem.value->>'capability_key'), '') as capability_key,
      nullif(btrim(elem.value->>'prompt_text'), '') as prompt_text,
      case
        when coalesce(elem.value->>'value', '') ~ '^[1-5]$' then (elem.value->>'value')::integer
        else null
      end as value,
      btrim(coalesce(elem.value->>'evidence_note', '')) as evidence_note,
      nullif(btrim(elem.value->>'model_version'), '') as model_version
    from jsonb_array_elements(ax_observations_json) with ordinality as elem(value, ordinality)
  ),
  valid_ax_rows as (
    select *
    from ax_rows
    where capability_key ~ '^[a-z0-9_]{2,64}$'
      and prompt_text is not null
      and length(prompt_text) <= 240
      and value between 1 and 5
      and length(evidence_note) <= 300
  )
  select
    count(*)::integer,
    count(distinct capability_key)::integer,
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'capability_key', capability_key,
          'prompt_text', prompt_text,
          'value', value,
          'evidence_note', nullif(evidence_note, ''),
          'source', 'self_report',
          'model_version', coalesce(model_version, 'ax-capability-v1')
        )
        order by ordinality
      ),
      '[]'::jsonb
    )
  into
    ax_observation_count,
    distinct_ax_key_count,
    normalized_ax_observations
  from valid_ax_rows;

  if ax_observation_count <> jsonb_array_length(ax_observations_json) then
    raise exception 'invalid ax observations';
  end if;

  if distinct_ax_key_count <> ax_observation_count then
    raise exception 'duplicate ax capability keys are not allowed';
  end if;

  computed_y_score := round((((survey_sum - question_count)::numeric) / ((question_count * 4)::numeric)) * 100, 2);
  computed_x_score := round((((skill_avg - 1)::numeric) / 9) * 100, 2);
  next_submission_no := invite_row.submission_count + 1;

  insert into public.public_intake_submissions (
    invite_id,
    pre_user_id,
    submission_no,
    source,
    respondent_name,
    consent_version,
    survey_answer_count,
    skill_item_count,
    ax_observation_count,
    ax_observations,
    preview_x_score,
    preview_y_score,
    status,
    client_ip_hash,
    user_agent_hash
  )
  values (
    invite_row.id,
    invite_row.pre_user_id,
    next_submission_no,
    'self',
    normalized_respondent_name,
    nullif(btrim(consent_version), ''),
    question_count,
    skill_count,
    ax_observation_count,
    normalized_ax_observations,
    computed_x_score,
    computed_y_score,
    'accepted',
    nullif(client_ip_hash, ''),
    nullif(user_agent_hash, '')
  )
  returning id into new_submission_id;

  insert into public.pre_trait_responses (
    pre_user_id,
    question_id,
    value,
    source,
    recorded_by,
    responded_at,
    submission_id
  )
  select
    invite_row.pre_user_id,
    (elem->>'question_id')::uuid,
    (elem->>'value')::integer,
    'self',
    null,
    now(),
    new_submission_id
  from jsonb_array_elements(responses_json) elem;

  insert into public.pre_skill_assessments (
    pre_user_id,
    source,
    summary,
    recorded_by,
    created_at,
    updated_at,
    submission_id
  )
  values (
    invite_row.pre_user_id,
    'self',
    'public intake self submission',
    null,
    now(),
    now(),
    new_submission_id
  )
  returning id into new_assessment_id;

  insert into public.pre_skill_items (
    assessment_id,
    tag,
    proficiency
  )
  select
    new_assessment_id,
    btrim(elem->>'tag'),
    (elem->>'proficiency')::integer
  from jsonb_array_elements(skills_json) elem;

  update public.public_intake_invites
     set submission_count = next_submission_no,
         submitted_at = now(),
         status = case
           when next_submission_no >= max_submission_count then 'submitted'
           else 'opened'
         end,
         opened_at = coalesce(opened_at, now()),
         updated_at = now()
   where id = invite_row.id;

  return jsonb_build_object(
    'accepted', true,
    'submission_id', new_submission_id,
    'invite_id', invite_row.id,
    'pre_user_id', invite_row.pre_user_id,
    'submission_no', next_submission_no,
    'respondent_name', normalized_respondent_name,
    'ax_observation_count', ax_observation_count,
    'preview_x_score', computed_x_score,
    'preview_y_score', computed_y_score
  );
end;
$$;

create or replace function public.get_pre_user_latest_self_scores(target_pre_user_id uuid)
returns table (
  pre_user_id uuid,
  submission_id uuid,
  x_score numeric,
  y_score numeric,
  submitted_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  pre_owner uuid;
begin
  if target_pre_user_id is null then
    return;
  end if;

  select pu.created_by
    into pre_owner
    from public.pre_users pu
   where pu.id = target_pre_user_id;

  if pre_owner is null then
    return;
  end if;

  if auth.uid() is not null and not (
    public.is_manager()
    or (public.is_registrar() and pre_owner = auth.uid())
  ) then
    raise exception 'permission denied';
  end if;

  return query
  select
    pis.pre_user_id,
    pis.id,
    pis.preview_x_score,
    pis.preview_y_score,
    pis.submitted_at
  from public.public_intake_submissions pis
  where pis.pre_user_id = target_pre_user_id
    and pis.status = 'accepted'
    and pis.source = 'self'
  order by pis.submitted_at desc, pis.submission_no desc, pis.id desc
  limit 1;
end;
$$;

create or replace function public.get_pre_user_public_intake_summary(target_pre_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  pre_row record;
  invite_row record;
  latest_submission record;
  latest_scores record;
  total_submission_count integer := 0;
  effective_invite_status text;
begin
  if target_pre_user_id is null then
    return jsonb_build_object(
      'pre_user_exists', false,
      'pre_user_id', null,
      'invite', null,
      'latest_submission', null,
      'latest_self_scores', null
    );
  end if;

  select id, display_name, status, mapped_user_id, created_by
    into pre_row
    from public.pre_users
   where id = target_pre_user_id;

  if pre_row.id is null then
    return jsonb_build_object(
      'pre_user_exists', false,
      'pre_user_id', target_pre_user_id,
      'invite', null,
      'latest_submission', null,
      'latest_self_scores', null
    );
  end if;

  if auth.uid() is not null and not (
    public.is_manager()
    or (public.is_registrar() and pre_row.created_by = auth.uid())
  ) then
    raise exception 'permission denied';
  end if;

  select *
    into invite_row
    from public.public_intake_invites pii
   where pii.pre_user_id = target_pre_user_id
   order by pii.created_at desc, pii.id desc
   limit 1;

  select *
    into latest_submission
    from public.public_intake_submissions pis
   where pis.pre_user_id = target_pre_user_id
   order by pis.submitted_at desc, pis.submission_no desc, pis.id desc
   limit 1;

  select *
    into latest_scores
    from public.public_intake_submissions pis
   where pis.pre_user_id = target_pre_user_id
     and pis.status = 'accepted'
     and pis.source = 'self'
   order by pis.submitted_at desc, pis.submission_no desc, pis.id desc
   limit 1;

  select count(*)::integer
    into total_submission_count
    from public.public_intake_submissions pis
   where pis.pre_user_id = target_pre_user_id;

  effective_invite_status := null;
  if invite_row.id is not null then
    effective_invite_status := case
      when invite_row.status in ('issued', 'opened') and invite_row.expires_at < now() then 'expired'
      else invite_row.status
    end;
  end if;

  return jsonb_build_object(
    'pre_user_exists', true,
    'pre_user_id', pre_row.id,
    'display_name', pre_row.display_name,
    'pre_user_status', pre_row.status,
    'mapped_user_id', pre_row.mapped_user_id,
    'submission_count_total', total_submission_count,
    'invite',
      case
        when invite_row.id is null then null
        else jsonb_build_object(
          'id', invite_row.id,
          'survey_id', invite_row.survey_id,
          'status', effective_invite_status,
          'raw_status', invite_row.status,
          'expires_at', invite_row.expires_at,
          'opened_at', invite_row.opened_at,
          'submitted_at', invite_row.submitted_at,
          'revoked_at', invite_row.revoked_at,
          'max_submission_count', invite_row.max_submission_count,
          'submission_count', invite_row.submission_count,
          'created_by', invite_row.created_by,
          'created_at', invite_row.created_at,
          'updated_at', invite_row.updated_at
        )
      end,
    'latest_submission',
      case
        when latest_submission.id is null then null
        else jsonb_build_object(
          'id', latest_submission.id,
          'invite_id', latest_submission.invite_id,
          'submission_no', latest_submission.submission_no,
          'respondent_name', latest_submission.respondent_name,
          'status', latest_submission.status,
          'survey_answer_count', latest_submission.survey_answer_count,
          'skill_item_count', latest_submission.skill_item_count,
          'ax_observation_count', latest_submission.ax_observation_count,
          'preview_x_score', latest_submission.preview_x_score,
          'preview_y_score', latest_submission.preview_y_score,
          'submitted_at', latest_submission.submitted_at
        )
      end,
    'latest_self_scores',
      case
        when latest_scores.id is null then null
        else jsonb_build_object(
          'submission_id', latest_scores.id,
          'x_score', latest_scores.preview_x_score,
          'y_score', latest_scores.preview_y_score,
          'submitted_at', latest_scores.submitted_at
        )
      end
  );
end;
$$;

create or replace function public.get_pre_user_public_submission_detail(
  target_pre_user_id uuid,
  target_submission_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  pre_row record;
  submission_row record;
  assessment_row record;
  responses_json jsonb := '[]'::jsonb;
  skills_json jsonb := '[]'::jsonb;
begin
  if target_pre_user_id is null then
    return jsonb_build_object(
      'pre_user_exists', false,
      'pre_user_id', null,
      'submission', null,
      'responses', '[]'::jsonb,
      'skills', '[]'::jsonb,
      'ax_observations', '[]'::jsonb
    );
  end if;

  select id, display_name, created_by
    into pre_row
    from public.pre_users
   where id = target_pre_user_id;

  if pre_row.id is null then
    return jsonb_build_object(
      'pre_user_exists', false,
      'pre_user_id', target_pre_user_id,
      'submission', null,
      'responses', '[]'::jsonb,
      'skills', '[]'::jsonb,
      'ax_observations', '[]'::jsonb
    );
  end if;

  if auth.uid() is not null and not (
    public.is_manager()
    or (public.is_registrar() and pre_row.created_by = auth.uid())
  ) then
    raise exception 'permission denied';
  end if;

  select *
    into submission_row
    from public.public_intake_submissions pis
   where pis.pre_user_id = target_pre_user_id
     and (target_submission_id is null or pis.id = target_submission_id)
   order by pis.submitted_at desc, pis.submission_no desc, pis.id desc
   limit 1;

  if submission_row.id is null then
    return jsonb_build_object(
      'pre_user_exists', true,
      'pre_user_id', pre_row.id,
      'display_name', pre_row.display_name,
      'submission', null,
      'responses', '[]'::jsonb,
      'skills', '[]'::jsonb,
      'ax_observations', '[]'::jsonb
    );
  end if;

  select psa.id, psa.summary, psa.created_at, psa.updated_at
    into assessment_row
    from public.pre_skill_assessments psa
   where psa.submission_id = submission_row.id
   order by psa.created_at desc, psa.id desc
   limit 1;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'question_id', ptr.question_id,
        'value', ptr.value,
        'responded_at', ptr.responded_at,
        'category', tq.category,
        'prompt_text', coalesce(nullif(btrim(tq.prompt_text), ''), tq.category),
        'prompt_left', tq.prompt_left,
        'prompt_right', tq.prompt_right,
        'domain_key', tq.domain_key,
        'construct_key', tq.construct_key,
        'score_direction', tq.score_direction,
        'weight', tq.weight,
        'interpretation_note', tq.interpretation_note,
        'order_index', tq.order_index
      )
      order by tq.order_index, ptr.responded_at, ptr.id
    ),
    '[]'::jsonb
  )
    into responses_json
    from public.pre_trait_responses ptr
    join public.trait_questions tq on tq.id = ptr.question_id
   where ptr.submission_id = submission_row.id;

  if assessment_row.id is not null then
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'tag', psi.tag,
          'proficiency', psi.proficiency
        )
        order by lower(psi.tag), psi.tag
      ),
      '[]'::jsonb
    )
      into skills_json
      from public.pre_skill_items psi
     where psi.assessment_id = assessment_row.id;
  end if;

  return jsonb_build_object(
    'pre_user_exists', true,
    'pre_user_id', pre_row.id,
    'display_name', pre_row.display_name,
    'submission',
      jsonb_build_object(
        'id', submission_row.id,
        'invite_id', submission_row.invite_id,
        'submission_no', submission_row.submission_no,
        'respondent_name', submission_row.respondent_name,
        'status', submission_row.status,
        'survey_answer_count', submission_row.survey_answer_count,
        'skill_item_count', submission_row.skill_item_count,
        'ax_observation_count', submission_row.ax_observation_count,
        'preview_x_score', submission_row.preview_x_score,
        'preview_y_score', submission_row.preview_y_score,
        'submitted_at', submission_row.submitted_at,
        'skill_summary', assessment_row.summary
      ),
    'responses', responses_json,
    'skills', skills_json,
    'ax_observations', coalesce(submission_row.ax_observations, '[]'::jsonb)
  );
end;
$$;

create or replace function public.map_pre_user_to_account(
  target_pre_user_id uuid,
  target_user_id uuid,
  reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  pre_row record;
  src_assessment record;
  new_assessment_id uuid;
  latest_self_submission_id uuid;
begin
  if not public.is_manager() then
    raise exception 'permission denied';
  end if;

  if not exists (
    select 1 from public.profiles where id = target_user_id
  ) then
    raise exception 'target user not found';
  end if;

  select id, mapped_user_id, status
    into pre_row
    from public.pre_users
   where id = target_pre_user_id
   for update;

  if pre_row.id is null then
    raise exception 'pre user not found';
  end if;

  if pre_row.mapped_user_id is not null then
    raise exception 'pre user already mapped';
  end if;

  select pis.id
    into latest_self_submission_id
    from public.public_intake_submissions pis
   where pis.pre_user_id = target_pre_user_id
     and pis.status = 'accepted'
     and pis.source = 'self'
   order by pis.submitted_at desc, pis.submission_no desc, pis.id desc
   limit 1;

  insert into public.trait_responses (
    user_id,
    question_id,
    value,
    source,
    responded_at
  )
  select
    target_user_id,
    ptr.question_id,
    ptr.value,
    ptr.source,
    ptr.responded_at
  from public.pre_trait_responses ptr
  where ptr.pre_user_id = target_pre_user_id
    and (
      ptr.source <> 'self'
      or ptr.submission_id is null
      or ptr.submission_id = latest_self_submission_id
    );

  for src_assessment in
    select id, source, summary, created_at, updated_at, submission_id
    from public.pre_skill_assessments
    where pre_user_id = target_pre_user_id
      and (
        source <> 'self'
        or submission_id is null
        or submission_id = latest_self_submission_id
      )
    order by created_at
  loop
    insert into public.skill_assessments (
      user_id,
      source,
      summary,
      created_at,
      updated_at
    )
    values (
      target_user_id,
      src_assessment.source,
      src_assessment.summary,
      src_assessment.created_at,
      src_assessment.updated_at
    )
    returning id into new_assessment_id;

    insert into public.skill_items (
      assessment_id,
      tag,
      proficiency
    )
    select
      new_assessment_id,
      psi.tag,
      psi.proficiency
    from public.pre_skill_items psi
    where psi.assessment_id = src_assessment.id;
  end loop;

  update public.pre_users
     set mapped_user_id = target_user_id,
         status = 'mapped',
         updated_at = now()
   where id = target_pre_user_id;

  insert into public.pre_user_mapping_history (
    pre_user_id,
    previous_user_id,
    mapped_user_id,
    mapped_by,
    reason
  )
  values (
    target_pre_user_id,
    pre_row.mapped_user_id,
    target_user_id,
    auth.uid(),
    reason
  );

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
    'map_pre_user',
    'pre_user',
    target_pre_user_id::text,
    jsonb_build_object(
      'mapped_user_id', pre_row.mapped_user_id,
      'status', pre_row.status,
      'latest_self_submission_id', latest_self_submission_id
    ),
    jsonb_build_object(
      'mapped_user_id', target_user_id,
      'status', 'mapped',
      'source_preserved', true
    ),
    reason
  );
end;
$$;

grant execute on function public.hash_public_intake_token(text) to authenticated;
grant execute on function public.issue_public_intake_invite(uuid, uuid, integer, integer) to authenticated;
grant execute on function public.revoke_public_intake_invite(uuid, text) to authenticated;
grant execute on function public.get_public_intake_link(text, boolean) to service_role;
grant execute on function public.submit_public_intake(text, jsonb, jsonb, text, text, text, text, jsonb) to service_role;
grant execute on function public.get_pre_user_latest_self_scores(uuid) to authenticated;
grant execute on function public.get_pre_user_public_intake_summary(uuid) to authenticated;
grant execute on function public.get_pre_user_public_submission_detail(uuid, uuid) to authenticated;
grant execute on function public.map_pre_user_to_account(uuid, uuid, text) to authenticated;

alter table public.public_intake_invites enable row level security;
alter table public.public_intake_submissions enable row level security;

drop policy if exists "public_intake_invites_select_owner_or_manager" on public.public_intake_invites;
create policy "public_intake_invites_select_owner_or_manager"
on public.public_intake_invites for select to authenticated
using (
  public.is_manager()
  or exists (
    select 1
    from public.pre_users pu
    where pu.id = public_intake_invites.pre_user_id
      and pu.created_by = auth.uid()
      and public.is_registrar()
  )
);

drop policy if exists "public_intake_submissions_select_manager" on public.public_intake_submissions;
create policy "public_intake_submissions_select_manager"
on public.public_intake_submissions for select to authenticated
using (public.is_manager());

commit;
