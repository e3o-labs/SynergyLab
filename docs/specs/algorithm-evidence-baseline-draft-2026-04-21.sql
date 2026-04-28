-- Algorithm Evidence Baseline draft (non-applied)
-- Date: 2026-04-21
-- Purpose:
--   - Define additive survey metadata for AEB measurement modeling.
--   - Define team-local calibration and validation data surfaces.
--   - Keep all AEB outputs separate from operational matrix_scores until validated.
--
-- Status:
--   - Draft only. Do not add this file to automatic DB ensure/apply lists yet.
--   - Existing public intake, staging writes, admin review, and matrix_scores flows remain unchanged.
--   - Note: the public-intake SQL mirrors the trait_questions display metadata subset
--     so public pages can show prompt_text safely. Calibration/validation tables here
--     remain non-applied drafts.

begin;

-- 1) Survey measurement metadata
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
  'AEB draft: respondent-facing situation question. Existing prompt_left/right remain as anchors.';
comment on column public.trait_questions.domain_key is
  'AEB draft: measurement domain key, e.g. technology, risk_execution, collaboration.';
comment on column public.trait_questions.construct_key is
  'AEB draft: measurement construct key, e.g. tech_adoption or risk_posture.';
comment on column public.trait_questions.score_direction is
  'AEB draft: scoring direction metadata. Does not change existing v1.0 scoring automatically.';
comment on column public.trait_questions.weight is
  'AEB draft: future measurement weight. Existing scoring treats all v1.0 questions equally.';
comment on column public.trait_questions.interpretation_note is
  'AEB draft: interpretation boundary for reports and public intake result language.';

-- Optional v1.0 legacy backfill draft. This keeps existing question IDs and scoring direction.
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
     score_direction = 'right_positive',
     weight = 1,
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

-- 2) Validation run registry
create table if not exists public.survey_validation_runs (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid references public.trait_surveys(id) on delete set null,
  run_label text not null,
  evidence_level text not null default 'L0',
  status text not null default 'draft',
  sample_size integer not null default 0 check (sample_size >= 0),
  team_count integer not null default 0 check (team_count >= 0),
  metrics_json jsonb not null default '{}'::jsonb,
  limitations text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint survey_validation_runs_evidence_level_check
    check (evidence_level in ('L0', 'L1', 'L2', 'L3', 'L4')),
  constraint survey_validation_runs_status_check
    check (status in ('draft', 'reviewed', 'accepted', 'rejected'))
);

comment on table public.survey_validation_runs is
  'AEB draft: validation evidence registry. Does not apply algorithm changes by itself.';

-- 3) Project/TFT outcome labels for criterion validation
create table if not exists public.team_project_outcomes (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete set null,
  project_label text not null,
  project_type text,
  started_at date,
  ended_at date,
  schedule_score integer check (schedule_score between 1 and 5),
  quality_score integer check (quality_score between 1 and 5),
  rework_score integer check (rework_score between 1 and 5),
  role_clarity_score integer check (role_clarity_score between 1 and 5),
  stakeholder_satisfaction_score integer check (stakeholder_satisfaction_score between 1 and 5),
  escalation_count integer not null default 0 check (escalation_count >= 0),
  outcome_json jsonb not null default '{}'::jsonb,
  notes text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.team_project_outcomes is
  'AEB draft: structured project/TFT outcomes for validation. Advisory only.';

-- 4) Team-local calibration profile
create table if not exists public.team_calibration_profiles (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  validation_run_id uuid references public.survey_validation_runs(id) on delete set null,
  profile_version text not null default 'aeb-draft-v0',
  evidence_level text not null default 'L0',
  status text not null default 'draft',
  sample_size integer not null default 0 check (sample_size >= 0),
  effective_from timestamptz,
  effective_to timestamptz,
  baseline_json jsonb not null default '{}'::jsonb,
  correction_json jsonb not null default '{}'::jsonb,
  confidence_json jsonb not null default '{}'::jsonb,
  limitations text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint team_calibration_profiles_evidence_level_check
    check (evidence_level in ('L0', 'L1', 'L2', 'L3', 'L4')),
  constraint team_calibration_profiles_status_check
    check (status in ('draft', 'reference_only', 'candidate', 'accepted', 'retired')),
  constraint team_calibration_profiles_sample_gate_check
    check (
      (sample_size < 5 and status in ('draft', 'reference_only'))
      or sample_size >= 5
    )
);

comment on table public.team_calibration_profiles is
  'AEB draft: team-local calibration baseline. Never syncs to matrix_scores automatically.';

-- 5) Calibration samples from profile/pre-user/public-intake sources
create table if not exists public.team_calibration_samples (
  id uuid primary key default gen_random_uuid(),
  calibration_profile_id uuid references public.team_calibration_profiles(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  survey_id uuid references public.trait_surveys(id) on delete set null,
  subject_kind text not null,
  profile_id uuid references public.profiles(id) on delete set null,
  pre_user_id uuid references public.pre_users(id) on delete set null,
  public_intake_submission_id uuid references public.public_intake_submissions(id) on delete set null,
  source text not null default 'self',
  x_score_raw numeric(5, 2),
  y_score_raw numeric(5, 2),
  construct_scores_json jsonb not null default '{}'::jsonb,
  response_quality_json jsonb not null default '{}'::jsonb,
  collected_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint team_calibration_samples_subject_kind_check
    check (subject_kind in ('profile', 'pre_user', 'anonymous')),
  constraint team_calibration_samples_source_check
    check (source in ('self', 'manager', 'peer', 'imported')),
  constraint team_calibration_samples_profile_required_check
    check (
      (subject_kind = 'profile' and profile_id is not null)
      or (subject_kind = 'pre_user' and pre_user_id is not null)
      or subject_kind = 'anonymous'
    )
);

comment on table public.team_calibration_samples is
  'AEB draft: input samples used to build team calibration profiles. Advisory only.';

-- 6) Structured qualitative ratings for team-local calibration
create table if not exists public.team_qualitative_ratings (
  id uuid primary key default gen_random_uuid(),
  calibration_sample_id uuid references public.team_calibration_samples(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  outcome_id uuid references public.team_project_outcomes(id) on delete set null,
  rater_id uuid references public.profiles(id) on delete set null,
  rater_role text not null default 'leader',
  rating_period_start date,
  rating_period_end date,
  role_fit integer check (role_fit between 1 and 5),
  collaboration_friction integer check (collaboration_friction between 1 and 5),
  change_response integer check (change_response between 1 and 5),
  risk_detection integer check (risk_detection between 1 and 5),
  execution_reliability integer check (execution_reliability between 1 and 5),
  exploration_contribution integer check (exploration_contribution between 1 and 5),
  incident_count integer not null default 0 check (incident_count >= 0),
  evidence_note text,
  created_at timestamptz not null default now(),
  constraint team_qualitative_ratings_rater_role_check
    check (rater_role in ('leader', 'pm', 'manager', 'peer', 'self'))
);

comment on table public.team_qualitative_ratings is
  'AEB draft: structured 1-5 qualitative ratings for calibration and validation.';

-- 7) Recommendation feedback for human-in-the-loop validation
create table if not exists public.team_recommendation_feedback (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete set null,
  calibration_profile_id uuid references public.team_calibration_profiles(id) on delete set null,
  outcome_id uuid references public.team_project_outcomes(id) on delete set null,
  recommendation_id text not null,
  recommendation_context text,
  accepted boolean,
  decision_reason text,
  leader_rating integer check (leader_rating between 1 and 5),
  predicted_risks_json jsonb not null default '[]'::jsonb,
  observed_risks_json jsonb not null default '[]'::jsonb,
  feedback_json jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.team_recommendation_feedback is
  'AEB draft: recommendation acceptance and observed-risk feedback for validation.';

-- 8) Indexes for planned review/query paths
create index if not exists idx_survey_validation_runs_survey_id
  on public.survey_validation_runs (survey_id);

create index if not exists idx_team_project_outcomes_team_id
  on public.team_project_outcomes (team_id);

create index if not exists idx_team_calibration_profiles_team_id
  on public.team_calibration_profiles (team_id, status);

create index if not exists idx_team_calibration_samples_profile_id
  on public.team_calibration_samples (calibration_profile_id);

create index if not exists idx_team_qualitative_ratings_sample_id
  on public.team_qualitative_ratings (calibration_sample_id);

create index if not exists idx_team_recommendation_feedback_team_id
  on public.team_recommendation_feedback (team_id);

-- 9) RLS placeholders. Policies are manager/admin-only until product UX is designed.
alter table public.survey_validation_runs enable row level security;
alter table public.team_project_outcomes enable row level security;
alter table public.team_calibration_profiles enable row level security;
alter table public.team_calibration_samples enable row level security;
alter table public.team_qualitative_ratings enable row level security;
alter table public.team_recommendation_feedback enable row level security;

drop policy if exists "survey_validation_runs_manager_all" on public.survey_validation_runs;
create policy "survey_validation_runs_manager_all"
on public.survey_validation_runs for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "team_project_outcomes_manager_all" on public.team_project_outcomes;
create policy "team_project_outcomes_manager_all"
on public.team_project_outcomes for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "team_calibration_profiles_manager_all" on public.team_calibration_profiles;
create policy "team_calibration_profiles_manager_all"
on public.team_calibration_profiles for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "team_calibration_samples_manager_all" on public.team_calibration_samples;
create policy "team_calibration_samples_manager_all"
on public.team_calibration_samples for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "team_qualitative_ratings_manager_all" on public.team_qualitative_ratings;
create policy "team_qualitative_ratings_manager_all"
on public.team_qualitative_ratings for all to authenticated
using (public.is_manager())
with check (public.is_manager());

drop policy if exists "team_recommendation_feedback_manager_all" on public.team_recommendation_feedback;
create policy "team_recommendation_feedback_manager_all"
on public.team_recommendation_feedback for all to authenticated
using (public.is_manager())
with check (public.is_manager());

commit;
