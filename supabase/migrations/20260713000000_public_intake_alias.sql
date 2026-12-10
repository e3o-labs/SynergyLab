-- GENERATED FILE — do not edit. Source: docs/specs/public-intake-alias-update-2026-07-13.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Public Intake Respondent Alias Update (2026-07-13)
-- 목적: 관리자가 초대 발급 시 가명(respondent_alias)을 지정하면, 링크 조회 응답에
-- 평문으로 내려가 공개 설문 페이지가 가명을 자동 표시(프리필)할 수 있게 한다.
-- 배경: pre_users.display_name은 실명이 들어갈 수 있어 링크 응답에서 마스킹된다.
-- 가명은 발급 시점에 관리자가 명시적으로 부여하는 비식별 값이므로 별도 컬럼으로 분리한다.
-- 방식: 추가형(additive)만 사용. 기존 데이터/흐름 변경 없음. alias 미지정 초대는 기존 동작 유지.

-- 1) invites에 alias 컬럼 추가 (가명 미지정 시 null)
alter table public.public_intake_invites
  add column if not exists respondent_alias text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'public_intake_invites_respondent_alias_length'
  ) then
    alter table public.public_intake_invites
      add constraint public_intake_invites_respondent_alias_length
      check (
        respondent_alias is null
        or char_length(btrim(respondent_alias)) between 1 and 40
      );
  end if;
end;
$$;

-- 2) issue_public_intake_invite: respondent_alias 옵션 파라미터 추가
-- 시그니처가 바뀌므로 기존 4-인자 버전을 제거해 오버로드 모호성을 방지한다.
drop function if exists public.issue_public_intake_invite(uuid, uuid, integer, integer);

create or replace function public.issue_public_intake_invite(
  target_pre_user_id uuid,
  target_survey_id uuid default null,
  expires_in_hours integer default 168,
  max_submission_count integer default 1,
  respondent_alias text default null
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
  normalized_alias text;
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

  normalized_alias := nullif(btrim(coalesce(respondent_alias, '')), '');
  if normalized_alias is not null and char_length(normalized_alias) > 40 then
    raise exception 'respondent_alias too long (max 40)';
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
    respondent_alias,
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
    normalized_alias,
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
      'respondent_alias', normalized_alias,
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

grant execute on function public.issue_public_intake_invite(uuid, uuid, integer, integer, text) to authenticated;

-- 3) get_public_intake_link: 응답 subject에 respondent_alias 포함 (평문)
-- display_name은 실명 가능성 때문에 Edge Function에서 계속 마스킹된다.
-- respondent_alias는 관리자가 부여한 비식별 가명이므로 평문 노출을 허용한다.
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
    pii.respondent_alias,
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
      'display_name', invite_row.display_name,
      'respondent_alias', invite_row.respondent_alias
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

grant execute on function public.get_public_intake_link(text, boolean) to service_role;
