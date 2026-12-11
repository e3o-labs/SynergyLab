-- GENERATED FILE — do not edit. Source: docs/specs/matrix-score-sync-update-2026-02-27.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Matrix score synchronization update (additive)
-- Generated: 2026-02-27
-- Prerequisite:
--   - docs/specs/display-mode-aggregation-update-2026-02-27.sql applied

begin;

create or replace function public.sync_matrix_scores_from_display(
  target_mode text default 'weighted_mix',
  target_user_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  mode text;
  synced_count integer;
begin
  -- SQL Editor/service contexts may not include JWT (auth.uid() is null).
  -- In that case, allow execution and rely on DB-level access controls.
  -- For authenticated user contexts, enforce manager/admin.
  if auth.uid() is not null and not public.is_manager() then
    raise exception 'permission denied';
  end if;

  mode := public.normalize_matrix_display_mode(target_mode);

  with source_rows as (
    select
      mv.user_id,
      mv.x_score,
      mv.y_score
    from public.get_matrix_view(mode) mv
    where target_user_id is null or mv.user_id = target_user_id
  ),
  upserted as (
    insert into public.matrix_scores (
      user_id,
      x_score,
      y_score,
      computed_at,
      computed_by
    )
    select
      sr.user_id,
      sr.x_score,
      sr.y_score,
      now(),
      'sync:' || mode
    from source_rows sr
    on conflict (user_id) do update
      set x_score = excluded.x_score,
          y_score = excluded.y_score,
          computed_at = now(),
          computed_by = excluded.computed_by
    returning 1
  )
  select count(*) into synced_count from upserted;

  return coalesce(synced_count, 0);
end;
$$;

grant execute on function public.sync_matrix_scores_from_display(text, uuid) to authenticated;

commit;
