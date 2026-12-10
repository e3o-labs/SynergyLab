-- GENERATED FILE — do not edit. Source: docs/specs/rls-update-2026-01-30.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- RLS/schema update for admin override + approval (2026-01-30)
-- Apply in Supabase SQL Editor (Role: postgres)

begin;

-- Add source to trait_responses (self/manager)
alter table public.trait_responses
  add column if not exists source text not null default 'self' check (source in ('self', 'manager'));

-- Admin override RPC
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

-- Admin approval RPC (no score change)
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

-- Update insert policies
drop policy if exists "trait_responses_insert_own" on public.trait_responses;
drop policy if exists "trait_responses_insert_self_or_manager" on public.trait_responses;
create policy "trait_responses_insert_self_or_manager"
on public.trait_responses for insert to authenticated
with check (
  (user_id = auth.uid() and source = 'self')
  or (public.is_manager() and source = 'manager')
);

drop policy if exists "skill_assessments_insert_own" on public.skill_assessments;
drop policy if exists "skill_assessments_insert_self_or_manager" on public.skill_assessments;
create policy "skill_assessments_insert_self_or_manager"
on public.skill_assessments for insert to authenticated
with check (
  (user_id = auth.uid() and source = 'self')
  or (public.is_manager() and source = 'manager')
);

commit;
