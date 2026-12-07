# 데이터 모델 스펙 (v0)

이 문서는 MVP 단계의 **데이터 모델 초안**입니다.
백엔드 선택(Supabase/Firebase) 확정 전이므로, 논리 모델 기준으로 작성합니다.

## 원칙
- MVP 기준 핵심 데이터만 포함
- 삭제는 원칙적으로 소프트 삭제
- 좌표(X/Y) 및 점수 변환 과정은 히스토리 유지
- 팀 시너지 점수는 **팀 구성 단위**로 계산/관리

## 엔터티

### 1) profiles (구 Users)
사용자 기본 정보. Supabase Auth 사용자 생성 시 트리거로 자동 부트스트랩됨(`docs/specs/supabase-schema.sql`).
- id (uuid, PK, FK -> auth.users.id)
- name (text, required)
- role (text, required; e.g., Backend/Frontend/PM/Designer/DevOps)
- team (text, optional) // 조직 소속(고정)
- job_family (text, optional)
- level (text, optional; Junior/Mid/Senior)
- status (text, required; default `active`)
- join_date (date, optional)
- **app_role** (text, required; default `user`; check `user`/`manager`/`admin`) — RLS 권한 분기 기준(`is_manager()`/`is_admin()`)
- created_at (timestamptz)
- updated_at (timestamptz)

### 2) Teams
프로젝트/운영 팀
- id (string, PK)
- name (string, required)
- purpose (string, optional)
- status (string, required; active/archived)
- created_at (datetime)
- updated_at (datetime)

### 3) Team_Members
팀 구성원 매핑
- id (string, PK)
- team_id (string, FK -> Teams.id)
- user_id (string, FK -> profiles.id)
- role_in_team (string, optional)
- is_active (boolean, required; default true)
- joined_at (datetime, optional)
- removed_at (datetime, optional)

### 4) Trait_Surveys
설문 템플릿 및 문항
- id (string, PK)
- title (string, required)
- version (string, required)
- is_active (boolean, required)
- created_at (datetime)
- updated_at (datetime)

### 5) Trait_Questions
설문 문항
- id (string, PK)
- survey_id (string, FK -> Trait_Surveys.id)
- category (string, required; Tech/Risk/Collab)
- prompt_left (string, required)  // 안정 지향 문장
- prompt_right (string, required) // 진취 지향 문장
- order_index (number, required)
- is_active (boolean, required)
- created_at (datetime)
- updated_at (datetime)

### 6) Trait_Responses
사용자 응답
- id (string, PK)
- user_id (string, FK -> profiles.id)
- question_id (string, FK -> Trait_Questions.id)
- value (number, required; 1~5)
- source (string, required; self/manager)
- responded_at (datetime, required)

### 7) Skill_Assessments
사용자 스킬 입력
- id (string, PK)
- user_id (string, FK -> profiles.id)
- source (string, required; self/manager)
- summary (string, optional)
- created_at (datetime)
- updated_at (datetime)

### 8) Skill_Items
스킬 항목(언어/기술 태그)
- id (string, PK)
- assessment_id (string, FK -> Skill_Assessments.id)
- tag (string, required)           // e.g., React, Node.js
- proficiency (number, required)   // 1~10

### 9) Matrix_Scores
X/Y 좌표 및 계산 결과 (현재값)
- id (string, PK)
- user_id (string, FK -> profiles.id)
- x_score (number, required; 0~100)
- y_score (number, required; 0~100)
- computed_at (datetime, required)
- computed_by (string, optional; system/admin)
- locked (boolean, required; default false)

### 10) Matrix_Score_History
좌표 이력
- id (string, PK)
- user_id (string, FK -> profiles.id)
- x_score (number, required)
- y_score (number, required)
- reason (string, optional)
- created_at (datetime, required)

### 11) Team_Synergy_Scores
팀 시너지 점수 (현재값)
- id (string, PK)
- team_id (string, FK -> Teams.id)
- score_total (number, required; 0~100)
- balance_index (number, optional; 0~100) // 분면 균형
- role_diversity (number, optional; 0~100) // 역할 분포
- psychological_safety_proxy (number, optional; 0~100)
- computed_at (datetime, required)
- computed_by (string, optional; system/admin)
- locked (boolean, required; default false)

### 12) Team_Synergy_History
팀 시너지 이력
- id (string, PK)
- team_id (string, FK -> Teams.id)
- score_total (number, required)
- metrics_json (json, optional) // 분포/지표 스냅샷
- reason (string, optional)
- created_at (datetime, required)

### 13) Admin_Audit_Log
관리자 활동 로그
- id (string, PK)
- actor_id (string, FK -> profiles.id)
- action (string, required; create/update/deactivate/override)
- target_type (string, required; user/survey/skill/matrix/team/synergy)
- target_id (string, required)
- before_json (json, optional)
- after_json (json, optional)
- reason (string, optional)
- created_at (datetime, required)

### 14) pre_users (구 Member_Cards)
계정 미연결 대상(비회원 self input, 내부 베타 가명 참가자 등)을 관리하기 위한 스테이징 엔터티
- id (uuid, PK, default `gen_random_uuid()`)
- display_name (text, required) — 실명 또는 가명 혼재 가능(마스킹 대상). 발급 시 지정하는 `respondent_alias`(→ `public_intake_invites`)와는 별개 필드
- email (text, optional)
- phone (text, optional)
- external_ref (text, optional) — 코호트/캠페인 태그(예: `internal_beta_01_2026_07`)
- organization (text, optional)
- status (text, required; default `staged`; check `draft`/`staged`/`mapped`/`archived`)
- mapped_user_id (uuid, optional, FK -> profiles.id)
- created_by (uuid, required, FK -> profiles.id)
- created_at (timestamptz)
- updated_at (timestamptz)

### 15) pre_trait_responses (구 Member_Trait_Responses)
카드 기반 성향 응답
- id (uuid, PK)
- pre_user_id (uuid, required, FK -> pre_users.id)
- question_id (uuid, required, FK -> trait_questions.id)
- value (smallint, required; 1~5)
- source (text, required; default `manager`; self/manager)
- recorded_by (uuid, optional, FK -> profiles.id)
- responded_at (timestamptz, required)
- submission_id (uuid, optional, FK -> public_intake_submissions.id) — public intake 경로로 들어온 응답 출처 보존

### 16) pre_skill_assessments / pre_skill_items (구 Member_Skill_Assessments / Member_Skill_Items)
카드 기반 스킬 입력
- pre_skill_assessments
  - id (uuid, PK)
  - pre_user_id (uuid, required, FK -> pre_users.id)
  - source (text, required; default `manager`; self/manager)
  - summary (text, optional)
  - recorded_by (uuid, optional, FK -> profiles.id)
  - created_at (timestamptz)
  - updated_at (timestamptz)
  - submission_id (uuid, optional, FK -> public_intake_submissions.id)
- pre_skill_items
  - id (uuid, PK)
  - assessment_id (uuid, required, FK -> pre_skill_assessments.id)
  - tag (text, required)
  - proficiency (smallint, required; 1~10)

### 17) pre_user_mapping_history (구 Member_Card_Link_History)
카드-계정 연결 이력
- id (uuid, PK)
- pre_user_id (uuid, required, FK -> pre_users.id)
- previous_user_id (uuid, optional, FK -> profiles.id)
- mapped_user_id (uuid, required, FK -> profiles.id)
- mapped_by (uuid, required, FK -> profiles.id)
- reason (text, optional)
- mapped_at (timestamptz, required)

### 18) public_intake_invites
비회원 self input을 위한 1회성 초대 토큰. 발급자는 manager/registrar (`is_manager()`/`is_registrar()`)
- id (uuid, PK)
- pre_user_id (uuid, required, FK -> pre_users.id)
- survey_id (uuid, required, FK -> trait_surveys.id)
- token_hash (text, required) — 평문 토큰은 발급 응답에만 1회 반환, 저장은 해시만
- status (text, required; default `issued`; `issued`/`opened`/`submitted`/`expired`/`revoked`)
- expires_at (timestamptz, required)
- max_submission_count (integer, required; default 1, 1~10)
- submission_count (integer, required; default 0)
- opened_at / submitted_at / revoked_at (timestamptz, optional)
- **respondent_alias** (text, optional; 1~40자) — 관리자가 발급 시 지정하는 비식별 가명. `display_name`과 달리 응답 조회 시 평문 노출 허용(2026-07-13 추가, `docs/specs/public-intake-alias-update-2026-07-13.sql`)
- created_by (uuid, required, FK -> profiles.id)
- created_at / updated_at (timestamptz)

### 19) public_intake_submissions
공개 설문 제출 원문 스테이징 (운영 `matrix_scores`에 자동 반영되지 않음)
- id (uuid, PK)
- invite_id (uuid, required, FK -> public_intake_invites.id)
- pre_user_id (uuid, required, FK -> pre_users.id)
- submission_no (integer, required; invite 내 순번)
- source (text, required; default `self`)
- respondent_name (text, optional) — 응답자가 직접 입력한 값(가명 또는 실명 혼재 가능)
- consent_version (text, optional)
- survey_answer_count / skill_item_count / ax_observation_count (integer, required; default 0)
- ax_observations (jsonb, required; default `[]`) — AX self-observation 원문
- preview_x_score / preview_y_score (numeric, optional) — staging preview 전용, 운영 점수 아님
- status (text, required; default `accepted`; accepted/rejected)
- rejection_reason (text, optional)
- client_ip_hash / user_agent_hash (text, optional) — 원문 미저장, 해시만 보관
- submitted_at (timestamptz, required)

### 20) schema_migration_log
DB 스키마 자동 적용 이력 (`scripts/smoke/ensure-pre-user-schema.mjs`)
- id (bigint, PK, identity)
- file_path (text, required)
- checksum_sha256 (text, required)
- applied_at (timestamptz, required)
- applied_by (text, required; default `CURRENT_USER`)
- tool_name (text, required; default `scripts/smoke/ensure-pre-user-schema.mjs`)

### 21) signup_allowlist
관리자가 허용한 이메일 목록. 여기에 있는 이메일만 인증 메일(초대/비밀번호 설정)로 계정을 만들 수 있다 (2026-12-07 추가, `docs/specs/account-access-update-2026-12-07.sql`)
- email (text, PK) — 소문자/공백 정규화, 형식·길이(3~254자) 검증
- note (text, optional; 200자 이하)
- invited_by (uuid, optional, FK -> profiles.id) — 등록한 admin
- created_at (timestamptz, required)
- last_request_at (timestamptz, optional) — 마지막 인증 메일 요청 시각(60초 쿨다운 기준)
- request_count (integer, required; default 0) — 인증 메일 요청 횟수
- 접근: admin만 조회/수정(RLS), 선점 RPC `claim_signup_request`는 service_role만

## 관계 요약
- profiles 1:N trait_responses
- trait_surveys 1:N trait_questions
- profiles 1:N skill_assessments -> skill_assessments 1:N skill_items
- profiles 1:1 matrix_scores (current)
- profiles 1:N matrix_score_history
- teams 1:N team_members
- profiles 1:N team_members
- teams 1:1 team_synergy_scores (current)
- teams 1:N team_synergy_history
- admin_audit_log: 모든 주요 변경 기록
- pre_users 1:N pre_trait_responses
- pre_users 1:N pre_skill_assessments -> pre_skill_assessments 1:N pre_skill_items
- pre_users 1:N pre_user_mapping_history
- pre_users 1:N public_intake_invites (활성 초대는 1개로 제한, `uq_public_intake_invites_pre_user_active`)
- public_intake_invites 1:N public_intake_submissions
- public_intake_submissions 1:N pre_trait_responses / pre_skill_assessments (source 보존용 `submission_id`)
- signup_allowlist: 독립 테이블(이메일 키). 계정 생성 여부는 `auth.users`/`profiles`와 이메일로만 대응하며 FK는 없다

## 계산 메모
- Y 점수: 설문(1~5) 합산 후 0~100 정규화
- X 점수: 스킬 항목 평균 또는 가중 평균 후 0~100 정규화
- 팀 시너지 점수: 팀 내 **분면 균형, 역할 다양성, 성향 분산** 등을 조합해 0~100 정규화
- 정규화 스펙: `docs/specs/team-synergy-metrics.md`
