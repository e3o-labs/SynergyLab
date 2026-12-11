-- GENERATED FILE — do not edit. Source: docs/specs/account-access-update-2026-12-07.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Account access update (2026-12-07)
-- 목적: 이메일 인증 기반 계정 접근. 관리자가 허용한 이메일만 인증 메일(초대/비밀번호 설정)을 받아
--       계정을 만들 수 있도록 허용 목록(signup_allowlist)을 둔다.
-- 방식: 추가형(additive)만 사용. 기존 계정/RLS/함수에 영향 없음. 여러 번 실행해도 안전(idempotent).
-- 전제(Supabase 대시보드): Authentication > Sign In / Providers 에서 "Allow new users to sign up"을 끈다.
--       그래야 Edge Function(account-access)을 거치지 않는 직접 signUp 호출로 허용 목록을 우회할 수 없다.
-- 접근: 허용 목록 조회/수정은 admin만. 가입 요청 처리용 RPC는 service_role(Edge Function)만 호출한다.

-- 1) 허용 목록 테이블
create table if not exists public.signup_allowlist (
  email text primary key,
  note text,
  invited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  last_request_at timestamptz,
  request_count integer not null default 0,
  constraint signup_allowlist_email_format check (
    email = lower(btrim(email))
    and char_length(email) between 3 and 254
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint signup_allowlist_note_length check (note is null or char_length(note) <= 200),
  constraint signup_allowlist_request_count_check check (request_count >= 0)
);

comment on table public.signup_allowlist is
  'Admin-managed list of emails allowed to receive an account verification (invite/password) mail via the account-access Edge Function.';

-- 2) 이메일 정규화(소문자/공백 제거) + 등록자 기록. CHECK 제약은 이 트리거 이후에 평가된다.
create or replace function public.normalize_signup_allowlist_email()
returns trigger
language plpgsql
as $$
begin
  new.email := lower(btrim(new.email));
  if tg_op = 'INSERT' and new.invited_by is null then
    new.invited_by := auth.uid();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_signup_allowlist_normalize on public.signup_allowlist;
create trigger trg_signup_allowlist_normalize
before insert or update on public.signup_allowlist
for each row execute function public.normalize_signup_allowlist_email();

-- 3) 변경 감사 로그(로그인한 admin이 직접 변경한 경우만 기록. service_role 작업은 auth.uid()가 없어 건너뜀)
create or replace function public.audit_signup_allowlist_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  if tg_op = 'INSERT' then
    insert into public.admin_audit_log (actor_id, action, target_type, target_id, before_json, after_json, reason)
    values (
      auth.uid(),
      'signup_allowlist_add',
      'signup_allowlist',
      new.email,
      null,
      jsonb_build_object('email', new.email, 'note', new.note),
      null
    );
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.admin_audit_log (actor_id, action, target_type, target_id, before_json, after_json, reason)
    values (
      auth.uid(),
      'signup_allowlist_remove',
      'signup_allowlist',
      old.email,
      jsonb_build_object('email', old.email, 'note', old.note),
      null,
      null
    );
    return old;
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_signup_allowlist_audit on public.signup_allowlist;
create trigger trg_signup_allowlist_audit
after insert or delete on public.signup_allowlist
for each row execute function public.audit_signup_allowlist_change();

-- 4) RLS: admin만 조회/수정. anon 및 일반 로그인 사용자는 접근 불가. service_role은 RLS를 우회한다.
alter table public.signup_allowlist enable row level security;

drop policy if exists signup_allowlist_admin_all on public.signup_allowlist;
create policy signup_allowlist_admin_all
on public.signup_allowlist
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

revoke all on public.signup_allowlist from anon;
grant select, insert, update, delete on public.signup_allowlist to authenticated;

-- 5) 가입 요청 선점: 허용 여부 확인 + 이메일 폭주 방지(쿨다운)를 한 번에 원자적으로 처리한다.
--    반환값: 'ok'(메일 발송해도 됨) | 'not_allowed' | 'cooldown' | 'invalid'
create or replace function public.claim_signup_request(
  target_email text,
  cooldown_seconds integer default 60
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized text := lower(btrim(coalesce(target_email, '')));
  previous_request timestamptz;
begin
  if normalized = '' then
    return 'invalid';
  end if;

  select sa.last_request_at
    into previous_request
    from public.signup_allowlist sa
   where sa.email = normalized
   for update;

  if not found then
    return 'not_allowed';
  end if;

  if previous_request is not null
     and previous_request > now() - make_interval(secs => greatest(coalesce(cooldown_seconds, 0), 0)) then
    return 'cooldown';
  end if;

  update public.signup_allowlist
     set last_request_at = now(),
         request_count = request_count + 1
   where email = normalized;

  return 'ok';
end;
$$;

revoke all on function public.claim_signup_request(text, integer) from public;
revoke all on function public.claim_signup_request(text, integer) from anon;
revoke all on function public.claim_signup_request(text, integer) from authenticated;
grant execute on function public.claim_signup_request(text, integer) to service_role;
