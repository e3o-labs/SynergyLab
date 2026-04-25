-- Algorithm Evidence Baseline external trait observations draft (2026-04-23)
-- Status: non-applied draft.
-- Purpose: store optional external evidence such as Big Five self-report,
-- text-inferred Big Five, AI synthetic review signals, and manager ratings
-- without changing public intake, staging, admin review, or matrix_scores.
--
-- Do not add this file to automatic DB ensure/apply scripts yet.
-- Do not sync these observations into public.matrix_scores automatically.

begin;

create table if not exists public.external_trait_observations (
  id uuid primary key default gen_random_uuid(),
  subject_ref_type text not null,
  subject_ref_id uuid not null,
  source_type text not null,
  instrument_name text,
  instrument_version text,
  trait_model text not null,
  trait_key text not null,
  raw_score numeric(10,4),
  normalized_score numeric(10,4),
  confidence numeric(6,4),
  evidence_level text not null default 'experimental',
  language text,
  consent_ref text,
  raw_payload jsonb not null default '{}'::jsonb,
  interpretation_note text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint external_trait_observations_subject_ref_type_check
    check (subject_ref_type in ('profile', 'pre_user', 'public_intake_submission', 'team', 'synthetic_persona')),
  constraint external_trait_observations_source_type_check
    check (source_type in (
      'self_report_big5',
      'text_inferred_big5',
      'ai_synthetic_review',
      'manager_rating',
      'peer_rating',
      'project_outcome_inferred'
    )),
  constraint external_trait_observations_trait_model_check
    check (trait_model in ('big_five', 'synergy_aeb', 'team_contribution_balance', 'custom')),
  constraint external_trait_observations_evidence_level_check
    check (evidence_level in ('experimental', 'pre_review', 'human_reviewed', 'pilot', 'operational_candidate')),
  constraint external_trait_observations_score_range_check
    check (
      normalized_score is null
      or (normalized_score >= 0 and normalized_score <= 100)
    ),
  constraint external_trait_observations_confidence_range_check
    check (
      confidence is null
      or (confidence >= 0 and confidence <= 1)
    )
);

create index if not exists idx_external_trait_observations_subject
  on public.external_trait_observations (subject_ref_type, subject_ref_id);

create index if not exists idx_external_trait_observations_model_key
  on public.external_trait_observations (trait_model, trait_key);

create index if not exists idx_external_trait_observations_source
  on public.external_trait_observations (source_type, evidence_level);

create table if not exists public.team_contribution_balance_definitions (
  contribution_key text primary key,
  contribution_group text not null,
  display_name text not null,
  description text not null,
  positive_use_case text not null,
  possible_overuse_risk text,
  evidence_status text not null default 'hypothesis',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint team_contribution_balance_group_check
    check (contribution_group in ('thinking', 'execution', 'coordination', 'quality', 'expertise')),
  constraint team_contribution_balance_evidence_status_check
    check (evidence_status in ('hypothesis', 'content_review', 'pilot', 'operational_candidate'))
);

insert into public.team_contribution_balance_definitions (
  contribution_key,
  contribution_group,
  display_name,
  description,
  positive_use_case,
  possible_overuse_risk
) values
  (
    'idea_generation',
    'thinking',
    '아이디어 발산',
    '새로운 접근, 대안, 가능성을 넓히는 기여 신호',
    '초기 기획, 문제정의, 신규 서비스/제품 방향 탐색',
    '실행 제약이나 우선순위 정리가 늦어질 수 있음'
  ),
  (
    'critical_evaluation',
    'thinking',
    '비판적 검토',
    '대안의 현실성, 리스크, 근거를 검토하는 기여 신호',
    '의사결정 전 검토, 리스크 높은 프로젝트의 품질 보강',
    '아이디어 발산을 조기에 위축시킬 수 있음'
  ),
  (
    'execution_drive',
    'execution',
    '실행 추진',
    '압박 상황에서 방향을 정하고 실행을 밀어붙이는 기여 신호',
    '일정 압박, 빠른 의사결정, 장애물 돌파',
    '충분한 합의나 검토 없이 속도를 우선할 수 있음'
  ),
  (
    'implementation_structure',
    'execution',
    '구현 구조화',
    '계획, 절차, 역할, 실행 순서를 정리하는 기여 신호',
    '구축사업, 반복 운영, 복잡한 업무 분해',
    '상황 변화에 대한 조정이 늦어질 수 있음'
  ),
  (
    'quality_completion',
    'quality',
    '완성도 점검',
    '오류, 누락, 마감 품질을 확인하고 마무리하는 기여 신호',
    '출시 전 점검, 산출물 품질관리, 고객 전달 전 검수',
    '완료 기준이 높아 일정 부담이 커질 수 있음'
  ),
  (
    'coordination',
    'coordination',
    '조율과 정렬',
    '목표, 역할, 이해관계자 기대를 정렬하는 기여 신호',
    '다부서 협업, TFT 운영, 의사결정 정렬',
    '조율 과정이 길어지면 실행 속도가 늦어질 수 있음'
  ),
  (
    'relationship_support',
    'coordination',
    '관계 지원',
    '갈등을 완화하고 팀 내 발언/협업 안전감을 높이는 기여 신호',
    '갈등 상황, 신규 팀 형성, 협업 마찰 완화',
    '필요한 직면이나 어려운 결정을 미룰 수 있음'
  ),
  (
    'external_exploration',
    'thinking',
    '외부 탐색',
    '외부 정보, 고객, 시장, 네트워크에서 단서를 가져오는 기여 신호',
    '시장 조사, 고객 발견, 외부 파트너 탐색',
    '후속 실행이나 정리가 부족할 수 있음'
  ),
  (
    'specialist_depth',
    'expertise',
    '전문성 깊이',
    '특정 영역의 깊은 지식과 전문 판단을 제공하는 기여 신호',
    '기술 난제, 전문 검토, 고난도 의사결정',
    '전체 맥락보다 전문 영역에 집중할 수 있음'
  )
on conflict (contribution_key) do update set
  contribution_group = excluded.contribution_group,
  display_name = excluded.display_name,
  description = excluded.description,
  positive_use_case = excluded.positive_use_case,
  possible_overuse_risk = excluded.possible_overuse_risk,
  updated_at = now();

comment on table public.external_trait_observations is
  'AEB non-operational external evidence store. Never auto-sync to matrix_scores.';

comment on table public.team_contribution_balance_definitions is
  'AEB draft definitions for SynergyLab-owned team contribution balance model. Not Belbin SPI.';

commit;
