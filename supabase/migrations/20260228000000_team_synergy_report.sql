-- GENERATED FILE — do not edit. Source: docs/specs/team-synergy-report-update-2026-02-28.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Team synergy report v1 update (additive)
-- Generated: 2026-02-28
-- Updated: 2026-02-28 (v1.1 stabilization)
-- Prerequisite:
--   - docs/specs/supabase-schema.sql applied
--   - docs/specs/display-mode-aggregation-update-2026-02-27.sql applied

begin;

create or replace function public.get_team_synergy_report(target_team_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  team_name text;
  member_count integer := 0;
  avg_x numeric := 0;
  avg_y numeric := 0;
  stddev_y numeric := 0;
  q1 integer := 0;
  q2 integer := 0;
  q3 integer := 0;
  q4 integer := 0;
  role_simpson numeric := 0;
  role_bucket_count integer := 0;
  balance_index integer := 0;
  role_diversity integer := 0;
  psychological_safety_proxy integer := 0;
  score_total integer := 0;
  ideal numeric := 0;
  variance_quadrant numeric := 0;
  max_variance numeric := 0;
  max_simpson numeric := 0;
  warnings jsonb := '[]'::jsonb;
  insight_summary text;
begin
  if target_team_id is null then
    raise exception 'team_id is required';
  end if;

  if auth.uid() is not null and not (public.is_manager() or public.is_team_member(target_team_id)) then
    raise exception 'permission denied';
  end if;

  select t.name
    into team_name
    from public.teams t
   where t.id = target_team_id;

  if team_name is null then
    raise exception 'team not found';
  end if;

  with members as (
    select
      tm.user_id,
      coalesce(ms.x_score, 0)::numeric as x_score,
      coalesce(ms.y_score, 0)::numeric as y_score,
      coalesce(nullif(trim(p.role), ''), 'Unknown') as role
    from public.team_members tm
    join public.profiles p on p.id = tm.user_id
    left join public.matrix_scores ms on ms.user_id = tm.user_id
    where tm.team_id = target_team_id
      and tm.is_active = true
  ),
  base as (
    select
      count(*)::integer as member_count,
      coalesce(avg(x_score), 0)::numeric as avg_x,
      coalesce(avg(y_score), 0)::numeric as avg_y,
      coalesce(stddev_pop(y_score), 0)::numeric as stddev_y,
      count(*) filter (where x_score >= 50 and y_score >= 50)::integer as q1,
      count(*) filter (where x_score < 50 and y_score >= 50)::integer as q2,
      count(*) filter (where x_score < 50 and y_score < 50)::integer as q3,
      count(*) filter (where x_score >= 50 and y_score < 50)::integer as q4
    from members
  ),
  role_counts as (
    select role, count(*)::numeric as cnt
    from members
    group by role
  ),
  role_metrics as (
    select
      coalesce(
        1 - sum(power(rc.cnt / nullif((select b.member_count from base b)::numeric, 0), 2)),
        0
      )::numeric as simpson,
      count(*)::integer as role_bucket_count
    from role_counts rc
  )
  select
    b.member_count,
    b.avg_x,
    b.avg_y,
    b.stddev_y,
    b.q1,
    b.q2,
    b.q3,
    b.q4,
    rm.simpson,
    rm.role_bucket_count
  into
    member_count,
    avg_x,
    avg_y,
    stddev_y,
    q1,
    q2,
    q3,
    q4,
    role_simpson,
    role_bucket_count
  from base b
  cross join role_metrics rm;

  if member_count >= 2 then
    ideal := member_count::numeric / 4;
    variance_quadrant := (
      power(q1 - ideal, 2)
      + power(q2 - ideal, 2)
      + power(q3 - ideal, 2)
      + power(q4 - ideal, 2)
    ) / 4;
    max_variance := (3::numeric / 16) * member_count * member_count;
    if max_variance > 0 then
      balance_index := greatest(0, least(100, round(100 * (1 - variance_quadrant / max_variance))::integer));
    end if;

    max_simpson := 1 - (1 / member_count::numeric);
    if role_bucket_count > 0 and max_simpson > 0 then
      role_diversity := greatest(0, least(100, round(100 * (role_simpson / max_simpson))::integer));
    end if;
  end if;

  psychological_safety_proxy := greatest(
    0,
    least(100, round(100 * (1 - least(1::numeric, stddev_y / 50)))::integer)
  );

  score_total := greatest(
    0,
    least(100, round((balance_index * 0.4) + (role_diversity * 0.3) + (psychological_safety_proxy * 0.3))::integer)
  );

  with warning_rows as (
    select
      1 as severity_rank,
      1 as order_rank,
      'W_SCORE_TOTAL_LOW'::text as warning_id,
      'high'::text as severity,
      'score_total'::text as metric_key,
      '총합 점수가 낮습니다. 팀 구성 재설계가 필요합니다.'::text as message,
      '분면/역할 편중을 함께 점검하고 최소 1개 축부터 보강하세요.'::text as suggested_action
    where score_total < 40

    union all

    select
      1,
      2,
      'W_BALANCE_LOW',
      'high',
      'balance_index',
      '분면 편중이 큽니다. 특정 유형에 인원이 몰려 있습니다.',
      '부족한 분면 유형을 1명 이상 보강하세요.'
    where balance_index < 40

    union all

    select
      2,
      3,
      'W_ROLE_DIVERSITY_LOW',
      'medium',
      'role_diversity',
      '역할 다양성이 낮아 단일 직군 의존 리스크가 있습니다.',
      '다른 직무/역할을 보강해 역할 다양성을 높이세요.'
    where role_diversity < 40

    union all

    select
      2,
      4,
      'W_PSYCH_SAFETY_LOW',
      'medium',
      'psychological_safety_proxy',
      '성향 분산이 커 협업 마찰 위험이 있습니다.',
      '의사소통 규칙과 협업 방식 정렬 세션을 수행하세요.'
    where psychological_safety_proxy < 40

    union all

    select
      2,
      5,
      'W_TRAIT_BIAS_HIGH',
      'medium',
      'avg_y',
      '진취 성향 편중이 높습니다.',
      '안정성 강점을 가진 역할을 보강해 리스크를 상쇄하세요.'
    where avg_y > 70

    union all

    select
      2,
      6,
      'W_TRAIT_BIAS_LOW',
      'medium',
      'avg_y',
      '보수 성향 편중이 높습니다.',
      '실험/탐색 성향 역할을 보강해 변화 대응력을 높이세요.'
    where avg_y < 30
  )
  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'warning_id', warning_id,
          'severity', severity,
          'metric_key', metric_key,
          'message', message,
          'suggested_action', suggested_action
        )
        order by severity_rank, order_rank
      ),
      '[]'::jsonb
    )
  into warnings
  from warning_rows;

  if member_count = 0 then
    insight_summary := '팀 멤버가 없어 시너지 리포트를 생성할 수 없습니다.';
  elsif balance_index < 40 then
    insight_summary := '분면 편중이 큽니다. 부족한 분면 유형을 최소 1명 이상 보강하세요.';
  elsif role_diversity < 40 then
    insight_summary := '역할 다양성이 낮습니다. 직무 분포를 보강해 단일 역할 의존도를 낮추세요.';
  elsif psychological_safety_proxy < 40 then
    insight_summary := '성향 분산이 큽니다. 협업 규칙을 명확히 해 팀 마찰을 줄이세요.';
  elsif avg_y > 70 then
    insight_summary := '진취 성향이 높습니다. 안정성 역할 보강 시 실행 균형이 좋아집니다.';
  elsif avg_y < 30 then
    insight_summary := '안정 성향이 높습니다. 탐색 성향 보강 시 혁신 여지가 커집니다.';
  else
    insight_summary := '현재 지표상 균형이 양호합니다. 신규 개발과 운영 업무를 함께 검토할 수 있는 구성입니다.';
  end if;

  return jsonb_build_object(
    'report_version', 'v1.1',
    'generated_at', now(),
    'generated_by', auth.uid(),
    'team', jsonb_build_object(
      'team_id', target_team_id,
      'team_name', team_name,
      'member_count', member_count
    ),
    'score', jsonb_build_object(
      'score_total', score_total,
      'balance_index', balance_index,
      'role_diversity', role_diversity,
      'psychological_safety_proxy', psychological_safety_proxy
    ),
    'quadrant_distribution', jsonb_build_object(
      'q1', q1,
      'q2', q2,
      'q3', q3,
      'q4', q4
    ),
    'warnings', warnings,
    'insight_summary', insight_summary,
    'stats', jsonb_build_object(
      'avg_x', round(avg_x, 2),
      'avg_y', round(avg_y, 2),
      'stddev_y', round(stddev_y, 2)
    )
  );
end;
$$;

create or replace function public.recompute_team_synergy_report(
  target_team_id uuid,
  reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  report jsonb;
  next_score_total numeric(5, 2);
  next_balance numeric(5, 2);
  next_role_diversity numeric(5, 2);
  next_psych_safety numeric(5, 2);
begin
  if target_team_id is null then
    raise exception 'team_id is required';
  end if;

  if auth.uid() is not null and not public.is_manager() then
    raise exception 'permission denied';
  end if;

  report := public.get_team_synergy_report(target_team_id);

  next_score_total := coalesce((report #>> '{score,score_total}')::numeric, 0);
  next_balance := coalesce((report #>> '{score,balance_index}')::numeric, 0);
  next_role_diversity := coalesce((report #>> '{score,role_diversity}')::numeric, 0);
  next_psych_safety := coalesce((report #>> '{score,psychological_safety_proxy}')::numeric, 0);

  insert into public.team_synergy_scores (
    team_id,
    score_total,
    balance_index,
    role_diversity,
    psychological_safety_proxy,
    computed_at,
    computed_by,
    locked
  )
  values (
    target_team_id,
    next_score_total,
    next_balance,
    next_role_diversity,
    next_psych_safety,
    now(),
    'report_v1_1',
    false
  )
  on conflict (team_id) do update
    set score_total = excluded.score_total,
        balance_index = excluded.balance_index,
        role_diversity = excluded.role_diversity,
        psychological_safety_proxy = excluded.psychological_safety_proxy,
        computed_at = now(),
        computed_by = excluded.computed_by;

  insert into public.team_synergy_history (
    team_id,
    score_total,
    metrics_json,
    reason,
    created_at
  )
  values (
    target_team_id,
    next_score_total,
    jsonb_build_object('report', report),
    reason,
    now()
  );

  if auth.uid() is not null and public.is_manager() then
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
      'recompute',
      'team_synergy',
      target_team_id::text,
      null,
      jsonb_build_object(
        'score_total', next_score_total,
        'report_version', report->>'report_version'
      ),
      reason
    );
  end if;

  return jsonb_build_object(
    'team_id', target_team_id,
    'saved', true,
    'score_total', next_score_total,
    'report', report
  );
end;
$$;

grant execute on function public.get_team_synergy_report(uuid) to authenticated;
grant execute on function public.recompute_team_synergy_report(uuid, text) to authenticated;

commit;
