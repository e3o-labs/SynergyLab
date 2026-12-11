-- GENERATED FILE — do not edit. Source: docs/specs/display-mode-aggregation-update-2026-02-27.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Display mode aggregation update (additive)
-- Generated: 2026-02-27
-- Prerequisite:
--   - docs/specs/display-mode-update-2026-02-27.sql applied

begin;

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

  return query
  with visible_profiles as (
    select
      p.id as user_id,
      p.name,
      p.role
    from public.profiles p
    where p.id = auth.uid() or public.is_manager()
  ),
  trait_latest as (
    select
      tr.user_id,
      tr.source,
      tr.question_id,
      tr.value,
      row_number() over (
        partition by tr.user_id, tr.source, tr.question_id
        order by tr.responded_at desc, tr.id desc
      ) as rn
    from public.trait_responses tr
    join visible_profiles vp on vp.user_id = tr.user_id
  ),
  trait_source_scores as (
    select
      tl.user_id,
      tl.source,
      round(
        greatest(0::numeric, least(100::numeric, ((avg(tl.value)::numeric - 1) / 4) * 100)),
        2
      ) as y_score
    from trait_latest tl
    where tl.rn = 1
    group by tl.user_id, tl.source
  ),
  latest_skill_assessments as (
    select
      sa.id,
      sa.user_id,
      sa.source,
      row_number() over (
        partition by sa.user_id, sa.source
        order by coalesce(sa.updated_at, sa.created_at) desc, sa.id desc
      ) as rn
    from public.skill_assessments sa
    join visible_profiles vp on vp.user_id = sa.user_id
  ),
  skill_source_scores as (
    select
      lsa.user_id,
      lsa.source,
      round(
        greatest(0::numeric, least(100::numeric, ((avg(si.proficiency)::numeric - 1) / 9) * 100)),
        2
      ) as x_score
    from latest_skill_assessments lsa
    join public.skill_items si on si.assessment_id = lsa.id
    where lsa.rn = 1
    group by lsa.user_id, lsa.source
  ),
  assembled as (
    select
      vp.user_id,
      vp.name,
      vp.role,
      ms.x_score as operational_x,
      ms.y_score as operational_y,
      sx.x_score as self_x,
      mx.x_score as manager_x,
      sy.y_score as self_y,
      my.y_score as manager_y
    from visible_profiles vp
    left join public.matrix_scores ms on ms.user_id = vp.user_id
    left join skill_source_scores sx
      on sx.user_id = vp.user_id and sx.source = 'self'
    left join skill_source_scores mx
      on mx.user_id = vp.user_id and mx.source = 'manager'
    left join trait_source_scores sy
      on sy.user_id = vp.user_id and sy.source = 'self'
    left join trait_source_scores my
      on my.user_id = vp.user_id and my.source = 'manager'
  )
  select
    a.user_id,
    case
      when mode = 'manager_only' then coalesce(a.manager_x, a.operational_x, a.self_x, 0)
      when mode = 'weighted_mix' then
        case
          when a.self_x is not null and a.manager_x is not null then round(a.self_x * 0.6 + a.manager_x * 0.4, 2)
          when a.self_x is not null then a.self_x
          when a.manager_x is not null then a.manager_x
          else coalesce(a.operational_x, 0)
        end
      else coalesce(a.self_x, a.operational_x, a.manager_x, 0)
    end as x_score,
    case
      when mode = 'manager_only' then coalesce(a.manager_y, a.operational_y, a.self_y, 0)
      when mode = 'weighted_mix' then
        case
          when a.self_y is not null and a.manager_y is not null then round(a.self_y * 0.6 + a.manager_y * 0.4, 2)
          when a.self_y is not null then a.self_y
          when a.manager_y is not null then a.manager_y
          else coalesce(a.operational_y, 0)
        end
      else coalesce(a.self_y, a.operational_y, a.manager_y, 0)
    end as y_score,
    a.name,
    a.role,
    mode as applied_mode
  from assembled a
  order by a.name nulls last;
end;
$$;

grant execute on function public.get_matrix_view(text) to authenticated;

commit;
