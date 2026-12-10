-- GENERATED FILE — do not edit. Source: docs/specs/display-mode-update-2026-02-27.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Display mode read path update (additive)
-- Generated: 2026-02-27
-- Prerequisite:
--   - docs/specs/supabase-schema.sql applied
--   - docs/specs/rls-update-2026-01-30.sql applied
-- Follow-up:
--   - docs/specs/display-mode-aggregation-update-2026-02-27.sql

begin;

create or replace function public.normalize_matrix_display_mode(requested_mode text default 'self_only')
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  normalized text;
begin
  normalized := lower(coalesce(trim(requested_mode), 'self_only'));
  if normalized not in ('self_only', 'weighted_mix', 'manager_only') then
    normalized := 'self_only';
  end if;

  if not public.is_manager() and normalized <> 'self_only' then
    normalized := 'self_only';
  end if;

  return normalized;
end;
$$;

create or replace function public.get_matrix_view(display_mode text default 'self_only')
returns table (
  user_id uuid,
  x_score numeric,
  y_score numeric,
  name text,
  role text,
  applied_mode text
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  mode text;
begin
  mode := public.normalize_matrix_display_mode(display_mode);

  -- NOTE:
  -- weighted_mix / manager_only score formulas are intentionally mapped to
  -- operational matrix_scores in v1.0. Dedicated source-based aggregation is
  -- planned in a subsequent schema/API update.
  return query
  select
    ms.user_id,
    ms.x_score,
    ms.y_score,
    p.name,
    p.role,
    mode as applied_mode
  from public.matrix_scores ms
  join public.profiles p on p.id = ms.user_id
  where ms.user_id = auth.uid() or public.is_manager()
  order by p.name nulls last;
end;
$$;

grant execute on function public.normalize_matrix_display_mode(text) to authenticated;
grant execute on function public.get_matrix_view(text) to authenticated;

commit;
