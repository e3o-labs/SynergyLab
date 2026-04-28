-- AX Evidence Validation draft (non-applied)
-- Date: 2026-04-28
-- Purpose:
--   - Define draft AX behavior rating and outcome validation tables.
--   - Keep AX validation data separate from operational matrix_scores.
--   - Support pilot analysis only; do not add to automatic DB ensure/apply lists yet.
--
-- Status:
--   - Draft only.
--   - No product scoring, no automatic sync, no hiring/performance automation.

begin;

create table if not exists public.ax_validation_runs (
  id uuid primary key default gen_random_uuid(),
  run_label text not null,
  evidence_level text not null default 'AX-L0',
  status text not null default 'draft',
  sample_size integer not null default 0 check (sample_size >= 0),
  team_count integer not null default 0 check (team_count >= 0),
  project_count integer not null default 0 check (project_count >= 0),
  metrics_json jsonb not null default '{}'::jsonb,
  limitations text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ax_validation_runs_evidence_level_check
    check (evidence_level in ('AX-L0', 'AX-L1', 'AX-L2', 'AX-L3', 'AX-L4')),
  constraint ax_validation_runs_status_check
    check (status in ('draft', 'reviewed', 'accepted', 'rejected', 'retired'))
);

comment on table public.ax_validation_runs is
  'AEB/AX draft: validation run registry for AX evidence. Advisory only.';

create table if not exists public.ax_project_contexts (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  project_label text not null,
  project_type text,
  industry_context text,
  ax_maturity_level text not null default 'unknown',
  ai_usage_policy text not null default 'unknown',
  data_sensitivity text not null default 'unknown',
  regulatory_sensitivity text not null default 'unknown',
  automation_scope text not null default 'unknown',
  risk_tolerance text not null default 'unknown',
  delivery_pressure integer check (delivery_pressure between 1 and 5),
  quality_pressure integer check (quality_pressure between 1 and 5),
  team_size integer check (team_size >= 1),
  started_at date,
  ended_at date,
  context_json jsonb not null default '{}'::jsonb,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ax_project_contexts_ax_maturity_level_check
    check (ax_maturity_level in ('unknown', 'none', 'ad_hoc', 'guided', 'managed', 'optimized')),
  constraint ax_project_contexts_ai_usage_policy_check
    check (ai_usage_policy in ('unknown', 'restricted', 'allowed_with_review', 'standardized', 'required')),
  constraint ax_project_contexts_sensitivity_check
    check (
      data_sensitivity in ('unknown', 'low', 'medium', 'high')
      and regulatory_sensitivity in ('unknown', 'low', 'medium', 'high')
    )
);

comment on table public.ax_project_contexts is
  'AEB/AX draft: project/team context required before interpreting AX outcomes.';

create table if not exists public.ax_role_placement_decisions (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  project_context_id uuid references public.ax_project_contexts(id) on delete cascade,
  subject_ref_type text not null,
  profile_id uuid references public.profiles(id) on delete set null,
  pre_user_id uuid references public.pre_users(id) on delete set null,
  public_intake_submission_id uuid references public.public_intake_submissions(id) on delete set null,
  role_candidate text not null,
  decision_type text not null default 'human_selected',
  decision_basis text,
  accepted boolean,
  decision_maker_id uuid references public.profiles(id) on delete set null,
  decision_maker_role text,
  decided_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint ax_role_placement_subject_ref_type_check
    check (subject_ref_type in ('profile', 'pre_user', 'public_intake_submission')),
  constraint ax_role_placement_subject_ref_check
    check (
      (subject_ref_type = 'profile' and profile_id is not null)
      or (subject_ref_type = 'pre_user' and pre_user_id is not null)
      or (subject_ref_type = 'public_intake_submission' and public_intake_submission_id is not null)
    ),
  constraint ax_role_placement_decision_type_check
    check (decision_type in ('human_selected', 'system_suggested_human_approved', 'system_suggested_rejected', 'baseline_without_system'))
);

comment on table public.ax_role_placement_decisions is
  'AEB/AX draft: role placement or recommendation decision log for field utility validation.';

create table if not exists public.ax_behavior_ratings (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  project_context_id uuid references public.ax_project_contexts(id) on delete set null,
  role_placement_decision_id uuid references public.ax_role_placement_decisions(id) on delete set null,
  subject_ref_type text not null,
  profile_id uuid references public.profiles(id) on delete set null,
  pre_user_id uuid references public.pre_users(id) on delete set null,
  public_intake_submission_id uuid references public.public_intake_submissions(id) on delete set null,
  capability_key text not null,
  rating_score integer check (rating_score between 1 and 5),
  not_observed boolean not null default false,
  opportunity_level integer not null default 0 check (opportunity_level between 0 and 3),
  evidence_event text,
  rating_context text,
  confidence numeric(4, 3) not null default 0 check (confidence >= 0 and confidence <= 1),
  review_period_start date,
  review_period_end date,
  rater_id uuid references public.profiles(id) on delete set null,
  rater_role text not null default 'manager',
  rated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint ax_behavior_ratings_subject_ref_type_check
    check (subject_ref_type in ('profile', 'pre_user', 'public_intake_submission')),
  constraint ax_behavior_ratings_subject_ref_check
    check (
      (subject_ref_type = 'profile' and profile_id is not null)
      or (subject_ref_type = 'pre_user' and pre_user_id is not null)
      or (subject_ref_type = 'public_intake_submission' and public_intake_submission_id is not null)
    ),
  constraint ax_behavior_ratings_capability_key_check
    check (capability_key in (
      'ai_workflow_fluency',
      'automation_judgment',
      'context_engineering',
      'human_ai_collaboration',
      'ai_output_evaluation',
      'risk_governance_awareness',
      'learning_velocity',
      'domain_judgment',
      'change_enablement'
    )),
  constraint ax_behavior_ratings_observed_score_check
    check (
      (not_observed = true and rating_score is null)
      or (not_observed = false and rating_score is not null and opportunity_level >= 1)
    )
);

comment on table public.ax_behavior_ratings is
  'AEB/AX draft: manager/PM observed behavior ratings. Never sync to matrix_scores automatically.';

create table if not exists public.ax_project_outcomes (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  project_context_id uuid not null references public.ax_project_contexts(id) on delete cascade,
  delivery_score integer check (delivery_score between 1 and 5),
  quality_score integer check (quality_score between 1 and 5),
  rework_score integer check (rework_score between 1 and 5),
  ai_adoption_score integer check (ai_adoption_score between 1 and 5),
  human_oversight_score integer check (human_oversight_score between 1 and 5),
  risk_control_score integer check (risk_control_score between 1 and 5),
  team_adoption_score integer check (team_adoption_score between 1 and 5),
  learning_transfer_score integer check (learning_transfer_score between 1 and 5),
  outcome_summary text,
  outcome_json jsonb not null default '{}'::jsonb,
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.ax_project_outcomes is
  'AEB/AX draft: multi-dimensional AX project outcome labels for validation.';

create table if not exists public.ax_risk_events (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  project_context_id uuid references public.ax_project_contexts(id) on delete cascade,
  event_type text not null,
  severity text not null default 'low',
  detected_by_role text,
  detected_before_release boolean,
  mitigation_action text,
  repeat_prevention text,
  occurred_at timestamptz,
  created_at timestamptz not null default now(),
  constraint ax_risk_events_event_type_check
    check (event_type in (
      'hallucination',
      'privacy_exposure',
      'security_risk',
      'copyright_risk',
      'bias_or_fairness',
      'automation_failure',
      'customer_impact',
      'quality_regression',
      'governance_gap',
      'other'
    )),
  constraint ax_risk_events_severity_check
    check (severity in ('low', 'medium', 'high', 'critical'))
);

comment on table public.ax_risk_events is
  'AEB/AX draft: AI-related risk events for governance and oversight validation.';

create table if not exists public.ax_recommendation_feedback (
  id uuid primary key default gen_random_uuid(),
  validation_run_id uuid references public.ax_validation_runs(id) on delete set null,
  project_context_id uuid references public.ax_project_contexts(id) on delete set null,
  role_placement_decision_id uuid references public.ax_role_placement_decisions(id) on delete set null,
  recommendation_id text not null,
  recommendation_context text,
  accepted boolean,
  decision_reason text,
  observed_fit_score integer check (observed_fit_score between 1 and 5),
  predicted_signals_json jsonb not null default '[]'::jsonb,
  observed_outcomes_json jsonb not null default '{}'::jsonb,
  feedback_note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.ax_recommendation_feedback is
  'AEB/AX draft: human-in-the-loop feedback for AX role placement recommendations.';

create index if not exists idx_ax_project_contexts_validation_run_id
  on public.ax_project_contexts (validation_run_id);

create index if not exists idx_ax_behavior_ratings_subject
  on public.ax_behavior_ratings (subject_ref_type, profile_id, pre_user_id, public_intake_submission_id);

create index if not exists idx_ax_behavior_ratings_capability
  on public.ax_behavior_ratings (capability_key);

create index if not exists idx_ax_project_outcomes_context_id
  on public.ax_project_outcomes (project_context_id);

create index if not exists idx_ax_risk_events_context_id
  on public.ax_risk_events (project_context_id);

create index if not exists idx_ax_recommendation_feedback_context_id
  on public.ax_recommendation_feedback (project_context_id);

alter table public.ax_validation_runs enable row level security;
alter table public.ax_project_contexts enable row level security;
alter table public.ax_role_placement_decisions enable row level security;
alter table public.ax_behavior_ratings enable row level security;
alter table public.ax_project_outcomes enable row level security;
alter table public.ax_risk_events enable row level security;
alter table public.ax_recommendation_feedback enable row level security;

drop policy if exists "ax_validation_runs_manager_all" on public.ax_validation_runs;
create policy "ax_validation_runs_manager_all"
on public.ax_validation_runs for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_project_contexts_manager_all" on public.ax_project_contexts;
create policy "ax_project_contexts_manager_all"
on public.ax_project_contexts for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_role_placement_decisions_manager_all" on public.ax_role_placement_decisions;
create policy "ax_role_placement_decisions_manager_all"
on public.ax_role_placement_decisions for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_behavior_ratings_manager_all" on public.ax_behavior_ratings;
create policy "ax_behavior_ratings_manager_all"
on public.ax_behavior_ratings for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_project_outcomes_manager_all" on public.ax_project_outcomes;
create policy "ax_project_outcomes_manager_all"
on public.ax_project_outcomes for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_risk_events_manager_all" on public.ax_risk_events;
create policy "ax_risk_events_manager_all"
on public.ax_risk_events for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "ax_recommendation_feedback_manager_all" on public.ax_recommendation_feedback;
create policy "ax_recommendation_feedback_manager_all"
on public.ax_recommendation_feedback for all to authenticated
using (public.is_manager())
with check (public.is_manager());

commit;
