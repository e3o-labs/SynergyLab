# 데이터 모델 스펙 (v0)

이 문서는 MVP 단계의 **데이터 모델 초안**입니다.
백엔드 선택(Supabase/Firebase) 확정 전이므로, 논리 모델 기준으로 작성합니다.

## 원칙
- MVP 기준 핵심 데이터만 포함
- 삭제는 원칙적으로 소프트 삭제
- 좌표(X/Y) 및 점수 변환 과정은 히스토리 유지
- 팀 시너지 점수는 **팀 구성 단위**로 계산/관리

## 엔터티

### 1) Users
사용자 기본 정보
- id (string, PK)
- name (string, required)
- role (string, e.g., Backend/Frontend/PM/Designer/DevOps)
- team (string, optional) // 조직 소속(고정)
- job_family (string, optional)
- level (string, optional; Junior/Mid/Senior)
- status (string, required; active/inactive)
- join_date (date, optional)
- created_at (datetime)
- updated_at (datetime)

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
- user_id (string, FK -> Users.id)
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
- user_id (string, FK -> Users.id)
- question_id (string, FK -> Trait_Questions.id)
- value (number, required; 1~5)
- source (string, required; self/manager)
- responded_at (datetime, required)

### 7) Skill_Assessments
사용자 스킬 입력
- id (string, PK)
- user_id (string, FK -> Users.id)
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
- user_id (string, FK -> Users.id)
- x_score (number, required; 0~100)
- y_score (number, required; 0~100)
- computed_at (datetime, required)
- computed_by (string, optional; system/admin)
- locked (boolean, required; default false)

### 10) Matrix_Score_History
좌표 이력
- id (string, PK)
- user_id (string, FK -> Users.id)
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
- actor_id (string, FK -> Users.id)
- action (string, required; create/update/deactivate/override)
- target_type (string, required; user/survey/skill/matrix/team/synergy)
- target_id (string, required)
- before_json (json, optional)
- after_json (json, optional)
- reason (string, optional)
- created_at (datetime, required)

### 14) Member_Cards
계정 미연결 대상을 관리하기 위한 카드 엔터티
- id (string, PK)
- display_name (string, required)
- email (string, optional)
- phone (string, optional)
- external_ref (string, optional)
- organization (string, optional)
- status (string, required; draft/active/linked/archived)
- linked_user_id (string, optional, FK -> Users.id)
- created_by (string, optional, FK -> Users.id)
- created_at (datetime, required)
- updated_at (datetime, required)

### 15) Member_Trait_Responses
카드 기반 성향 응답
- id (string, PK)
- member_card_id (string, FK -> Member_Cards.id)
- question_id (string, FK -> Trait_Questions.id)
- value (number, required; 1~5)
- source (string, required; self/manager)
- recorded_by (string, optional, FK -> Users.id)
- responded_at (datetime, required)

### 16) Member_Skill_Assessments / Member_Skill_Items
카드 기반 스킬 입력
- Member_Skill_Assessments
  - id (string, PK)
  - member_card_id (string, FK -> Member_Cards.id)
  - source (string, required; self/manager)
  - summary (string, optional)
  - recorded_by (string, optional, FK -> Users.id)
  - created_at (datetime)
  - updated_at (datetime)
- Member_Skill_Items
  - id (string, PK)
  - assessment_id (string, FK -> Member_Skill_Assessments.id)
  - tag (string, required)
  - proficiency (number, required; 1~10)

### 17) Member_Card_Link_History
카드-계정 연결 이력
- id (string, PK)
- member_card_id (string, FK -> Member_Cards.id)
- previous_user_id (string, optional, FK -> Users.id)
- linked_user_id (string, FK -> Users.id)
- linked_by (string, FK -> Users.id)
- reason (string, optional)
- linked_at (datetime, required)

### 18) Pre_Users
등록자/관리자가 계정 생성 전 대상을 스테이징하기 위한 엔터티
- id (string, PK)
- display_name (string, required)
- email (string, optional)
- phone (string, optional)
- external_ref (string, optional)
- organization (string, optional)
- status (string, required; draft/staged/mapped/archived)
- mapped_user_id (string, optional, FK -> Users.id)
- created_by (string, required, FK -> Users.id)
- created_at (datetime, required)
- updated_at (datetime, required)

### 19) Pre_Trait_Responses
계정 생성 전 성향 입력
- id (string, PK)
- pre_user_id (string, FK -> Pre_Users.id)
- question_id (string, FK -> Trait_Questions.id)
- value (number, required; 1~5)
- source (string, required; self/manager)
- recorded_by (string, optional, FK -> Users.id)
- responded_at (datetime, required)

### 20) Pre_Skill_Assessments / Pre_Skill_Items
계정 생성 전 스킬 입력
- Pre_Skill_Assessments
  - id (string, PK)
  - pre_user_id (string, FK -> Pre_Users.id)
  - source (string, required; self/manager)
  - summary (string, optional)
  - recorded_by (string, optional, FK -> Users.id)
  - created_at (datetime)
  - updated_at (datetime)
- Pre_Skill_Items
  - id (string, PK)
  - assessment_id (string, FK -> Pre_Skill_Assessments.id)
  - tag (string, required)
  - proficiency (number, required; 1~10)

### 21) Pre_User_Mapping_History
프리유저-계정 매핑 이력
- id (string, PK)
- pre_user_id (string, FK -> Pre_Users.id)
- previous_user_id (string, optional, FK -> Users.id)
- mapped_user_id (string, FK -> Users.id)
- mapped_by (string, FK -> Users.id)
- reason (string, optional)
- mapped_at (datetime, required)

## 관계 요약
- Users 1:N Trait_Responses
- Trait_Surveys 1:N Trait_Questions
- Users 1:N Skill_Assessments -> Skill_Assessments 1:N Skill_Items
- Users 1:1 Matrix_Scores (current)
- Users 1:N Matrix_Score_History
- Teams 1:N Team_Members
- Users 1:N Team_Members
- Teams 1:1 Team_Synergy_Scores (current)
- Teams 1:N Team_Synergy_History
- Admin_Audit_Log: 모든 주요 변경 기록
- Member_Cards 1:N Member_Trait_Responses
- Member_Cards 1:N Member_Skill_Assessments -> Member_Skill_Assessments 1:N Member_Skill_Items
- Member_Cards 1:N Member_Card_Link_History
- Pre_Users 1:N Pre_Trait_Responses
- Pre_Users 1:N Pre_Skill_Assessments -> Pre_Skill_Assessments 1:N Pre_Skill_Items
- Pre_Users 1:N Pre_User_Mapping_History

## 계산 메모
- Y 점수: 설문(1~5) 합산 후 0~100 정규화
- X 점수: 스킬 항목 평균 또는 가중 평균 후 0~100 정규화
- 팀 시너지 점수: 팀 내 **분면 균형, 역할 다양성, 성향 분산** 등을 조합해 0~100 정규화
- 정규화 스펙: `docs/specs/team-synergy-metrics.md`
