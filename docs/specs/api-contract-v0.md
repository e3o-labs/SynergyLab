# API 계약 (v0)

이 문서는 MVP 단계의 API 계약 초안입니다. 인증/인가와 저장소 선택(Supabase/Firebase)은 후속 결정에 따라 조정됩니다.

## 공통
- Base URL: `/api`
- 인증: 추후 결정 (토큰 기반 권장)
- 응답 형식: JSON
- 에러: `{ "error": { "code": "...", "message": "..." } }`

## 1) 사용자

### GET /users
- 설명: 사용자 목록 조회
- Query: `q`, `role`, `team`, `status`, `page`, `limit`, `sort`
- 응답: `{ data: User[], meta: { page, limit, total } }`

### POST /users
- 설명: 사용자 생성
- Body: `{ name, role, team?, job_family?, level?, status?, join_date? }`
- 응답: `{ data: User }`

### GET /users/{id}
- 설명: 사용자 상세

### PATCH /users/{id}
- 설명: 사용자 수정
- Body: 부분 업데이트

### POST /users/{id}/deactivate
- 설명: 사용자 비활성화

## 1-1) 멤버 카드 (비계정 대상)

### GET /member-cards
- 설명: 멤버 카드 목록 조회
- Query: `q`, `status`, `linked`, `page`, `limit`
- 응답: `{ data: MemberCard[], meta: { page, limit, total } }`

### POST /member-cards
- 설명: 멤버 카드 생성
- Body: `{ display_name, email?, phone?, external_ref?, organization?, status? }`
- 응답: `{ data: MemberCard }`

### PATCH /member-cards/{id}
- 설명: 멤버 카드 수정
- Body: 부분 업데이트

### POST /member-cards/{id}/link
- 설명: 카드-계정 연결
- Body: `{ user_id, reason? }`
- 서버 동작: `member_card_link_history` + `admin_audit_log` 기록

### GET /member-cards/{id}/responses
- 설명: 카드 기반 성향 응답 조회

### POST /member-cards/{id}/responses
- 설명: 카드 기반 성향 응답 입력
- Body: `{ responses: [{ question_id, value }], source? }`

### GET /member-cards/{id}/skills
- 설명: 카드 기반 스킬 평가 조회

### POST /member-cards/{id}/skills
- 설명: 카드 기반 스킬 입력
- Body: `{ source, summary?, items: [{ tag, proficiency }] }`

## 1-2) pre-user 스테이징 (WG-2 v1)

### GET /pre-users
- 설명: pre-user 목록 조회
- Query: `q`, `status`, `mapped`, `limit`
- 응답: `{ data: PreUser[] }`
- 구현(v1): Supabase REST `GET /pre_users`

### POST /pre-users
- 설명: pre-user 생성
- Body: `{ display_name, email?, phone?, external_ref?, organization?, status? }`
- 구현(v1): Supabase REST `POST /pre_users`
- 권한: `registrar/manager/admin` (RLS `is_registrar`)

### POST /pre-users/{id}/map
- 설명: pre-user를 실제 계정과 매핑
- Body: `{ user_id, reason? }`
- 구현(v1): Supabase RPC `POST /rpc/map_pre_user_to_account`
- 서버 동작:
  - `pre_trait_responses` -> `trait_responses` 이관
  - `pre_skill_assessments/items` -> `skill_assessments/items` 이관
  - `public_intake_submissions`가 존재하면 latest accepted self submission 우선 + source 보존
  - `pre_user_mapping_history` + `admin_audit_log` 기록
- 권한: `manager/admin`

### GET /pre-users/{id}/mapping-history
- 설명: pre-user 매핑 이력 조회
- 응답: `{ data: [{ id, pre_user_id, previous_user_id, mapped_user_id, mapped_by, reason, mapped_at }] }`
- 구현(v1): Supabase REST `GET /pre_user_mapping_history`
- 권한: `manager/admin`

### POST /pre-users/{id}/public-invites
- 설명: 비회원 공개 설문 링크 발급
- Body: `{ survey_id?, expires_in_hours?, max_submission_count? }`
- 구현(v1): Supabase RPC `POST /rpc/issue_public_intake_invite`
- 응답: `{ invite_id, plain_token, survey_id, expires_at, status }`
- 권한: `registrar/manager/admin`

### POST /pre-users/{id}/public-invites/{invite_id}/revoke
- 설명: 공개 설문 링크 회수
- Body: `{ reason? }`
- 구현(v1): Supabase RPC `POST /rpc/revoke_public_intake_invite`
- 권한: `registrar/manager/admin`

### GET /pre-users/{id}/public-intake-summary
- 설명: 공개 설문 진행 상태/최근 제출 preview 조회
- 구현(v1): Supabase RPC `POST /rpc/get_pre_user_public_intake_summary`
- 권한: `registrar/manager/admin`

### GET /pre-users/{id}/public-submissions/latest
- 설명: 최근 public self 제출 원문/핵심 요약 조회
- 구현(v1): Supabase RPC `POST /rpc/get_pre_user_public_submission_detail`
- 응답: `{ submission, responses, skills }`
- 권한: `registrar/manager/admin`

### GET /pre-users/{id}/public-latest-self-scores
- 설명: latest accepted self submission preview X/Y 조회
- 구현(v1): Supabase RPC `POST /rpc/get_pre_user_latest_self_scores`
- 권한: `registrar/manager/admin`

## 2) 설문 (Y축)

### GET /surveys
- 설명: 설문 템플릿 목록

### POST /surveys
- 설명: 설문 템플릿 생성

### GET /surveys/{id}
- 설명: 설문 상세 + 문항

### POST /surveys/{id}/questions
- 설명: 문항 추가

### POST /surveys/{id}/responses
- 설명: 설문 응답 제출
- Body: `{ user_id, responses: [{ question_id, value }] }`
- 서버 동작: Y 점수 계산 및 Matrix_Scores 갱신

### GET /public/intake/{token}
- 설명: 공개 설문 페이지 진입 경로. 앱은 이 경로에서 token을 읽고 Edge Function으로 링크 검증 + 설문 메타를 조회한다.
- 응답: `{ invite, subject: { display_name_masked, respondent_alias? }, survey: { id, title, version, questions: [{ id, category, prompt_text, prompt_left, prompt_right, domain_key?, construct_key?, score_direction?, weight?, interpretation_note?, order_index }] } }`
- 구현(v1): Demo app route `/public/intake/{token}` + Supabase Edge Function `supabase/functions/public-intake/index.ts` (내부 RPC: `get_public_intake_link`)
- 비고: `prompt_text`/AEB 메타데이터는 표시와 검토 보조용이며 운영 `matrix_scores` 계산을 변경하지 않는다.
- 비고(v1.1, 2026-07-13): `subject.respondent_alias`는 관리자가 발급 시 부여한 비식별 가명이며 평문 반환된다(미지정 시 null). `display_name`은 실명 가능성 때문에 계속 마스킹된다. 발급 측은 `issue_public_intake_invite`의 `respondent_alias` 옵션 파라미터 사용 (`docs/specs/public-intake-alias-update-2026-07-13.sql`).
- 권한: public

### POST /public/intake/{token}/submit
- 설명: 비회원 self 설문/스킬/AX 작업 방식 응답 제출
- Body: `{ respondent_name, responses, skills, ax_observations?, consent_version }`
- 구현(v1): Public page -> Edge Function -> SQL helper RPC(`submit_public_intake`) -> `pre_*` staging write + `public_intake_submissions` 기록
- 비고: `ax_observations`는 검증 데이터 수집용 staging 원문이며 운영 `matrix_scores`에 자동 반영하지 않는다.
- 권한: public

## 3) 스킬 (X축)

### GET /skills/{user_id}
- 설명: 사용자 스킬 평가 조회

### POST /skills/{user_id}
- 설명: 사용자 스킬 입력
- Body: `{ source, summary?, items: [{ tag, proficiency }] }`
- 서버 동작: X 점수 계산 및 Matrix_Scores 갱신

## 4) 매트릭스 점수

### POST /matrix_scores (self upsert) — 2026-07-13 계약 현행화
- 설명: 본인 self 점수 직접 upsert (설문/스킬 입력 화면의 저장 경로)
- 구현(v1): PostgREST `POST /matrix_scores?on_conflict=user_id` (`demo/src/api/apiClient.js upsertMatrixScores`)
- 권한: 본인 row 한정 (RLS: 본인 등록/수정 허용 — `docs/specs/access-control.md` §matrix_scores)
- 비고: 감사 시점(2026-07-13)까지 계약에 누락되어 있던 기존 구현을 명문화한 항목이다.

### GET /matrix
- 설명: 전체 좌표 목록 (대시보드)
- Query: `role`, `team`, `status`, `display_mode(self_only|weighted_mix|manager_only)`
- 응답: `{ data: [{ user_id, name, role, x_score, y_score, stats? }] }`
- 구현(v1.2): Supabase RPC `POST /rpc/get_matrix_view` + Body `{ display_mode }` (RPC 단일 경로)
- 권한(v1): non-manager의 비허용 모드 요청은 서버에서 `self_only`로 정규화
- 집계(v1.1): 최신 source 레코드 기준으로 X/Y를 모드별 산출
  - `self_only`: self source 우선(부재 시 운영 점수 fallback)
  - `weighted_mix`: self/manager 동시 존재 시 60/40, 단일 source만 있으면 해당 source 100%
  - `manager_only`: manager source 우선(부재 시 운영 점수 fallback)

### GET /matrix/{user_id}
- 설명: 특정 사용자 좌표 및 히스토리
- Query: `display_mode(self_only|weighted_mix|manager_only)`

### POST /matrix/{user_id}/recompute
- 설명: 재계산
- Body: `{ reason? }`

### POST /matrix/{user_id}/override
- 설명: 관리자 보정(점수 직접 수정)
- Body: `{ x_score, y_score, reason }`
- 서버 동작: `matrix_score_history` + `admin_audit_log` 기록 후 `matrix_scores` 갱신

### POST /matrix/{user_id}/approve
- 설명: 관리자 승인(점수 변경 없음)
- Body: `{ reason? }`
- 서버 동작: `admin_audit_log` action=`approve` 기록

### POST /matrix/sync
- 설명: 표시 정책 기반 계산 결과를 운영 점수(`matrix_scores`)로 동기화
- Body: `{ display_mode?, user_id? }`
- 구현(v1.1): Supabase RPC `POST /rpc/sync_matrix_scores_from_display`
- 권한: manager/admin 전용
- 응답: `{ synced_count }`

## 5) 팀 및 시너지

### GET /teams
- 설명: 팀 목록 조회
- Query: `status`, `q`, `page`, `limit`

### POST /teams
- 설명: 팀 생성
- Body: `{ name, purpose?, status? }`

### GET /teams/{id}
- 설명: 팀 상세 (멤버 포함)

### PATCH /teams/{id}
- 설명: 팀 수정

### POST /teams/{id}/members
- 설명: 팀 멤버 추가
- Body: `{ user_id, role_in_team? }`

### POST /teams/{id}/members/remove
- 설명: 팀 멤버 제거(비활성)
- Body: `{ user_id, reason? }`

### GET /teams/{id}/synergy
- 설명: 팀 시너지 점수 및 지표 조회
- 응답: `{ score_total, balance_index, role_diversity, psychological_safety_proxy }`
- 계산 규칙: `docs/specs/team-synergy-metrics.md`
- 구현(v1): Supabase RPC `POST /rpc/get_team_synergy_report` + Body `{ target_team_id }`

### POST /teams/{id}/synergy/recompute
- 설명: 팀 시너지 재계산
- Body: `{ reason? }`
- 구현(v1): Supabase RPC `POST /rpc/recompute_team_synergy_report` + Body `{ target_team_id, reason? }`
- 서버 동작: `team_synergy_scores` upsert + `team_synergy_history` append

### GET /teams/{id}/synergy/history
- 설명: 팀 시너지 재계산 이력 조회
- 응답: `{ data: [{ id, team_id, score_total, metrics_json, reason, created_at }] }`

## 6) 관리자 감사 로그

### GET /audit
- 설명: 감사 로그 조회
- Query: `actor_id`, `target_type`, `action`, `page`, `limit`

## 7) 계정 접근 (이메일 인증)

### POST /functions/v1/account-access  (Edge Function, 비로그인 호출, `--no-verify-jwt`)
- 요청: `{ "email": "...", "redirect_to": "https://<app-origin>/" }` — `redirect_to`는 허용 origin만 사용되고 아니면 운영 주소로 대체된다.
- 동작: `signup_allowlist`에 있는 이메일이면 계정이 없을 때 초대 메일, 있을 때 비밀번호 재설정 메일을 보낸다. 같은 이메일은 60초에 1회만 처리한다.
- 응답: 형식이 맞으면 허용 여부·쿨다운·계정 존재·메일 발송 실패와 관계없이 항상 `200 { "ok": true, "message": "..." }`(허용 여부 비노출). 이메일 형식 오류만 `400 { "error": { "code": "invalid_email" } }`, JSON 아님은 `400 invalid_json`, POST 외는 `405`.
- 전제: Supabase Auth의 신규 가입(sign-up)을 꺼서 이 함수 외의 직접 가입을 막는다. 적용 절차는 `docs/plans/account-access-rollout-2026-12-07.md`.

### GET|POST|DELETE /signup_allowlist  (REST, admin 전용 — RLS `signup_allowlist_admin_all`)
- `GET /signup_allowlist?select=email,note,invited_by,created_at,last_request_at,request_count`
- `POST /signup_allowlist` — `{ "email", "note"? }`. 이메일은 서버에서 소문자/공백 정규화되고 형식·길이를 검증한다. 중복은 `409`(unique violation).
- `DELETE /signup_allowlist?email=eq.<email>` — 이미 만들어진 계정에는 영향 없음.
- 추가/삭제는 `admin_audit_log`에 `signup_allowlist_add` / `signup_allowlist_remove`로 기록된다(로그인한 admin의 변경만).

### RPC claim_signup_request(target_email, cooldown_seconds=60)  (service_role 전용)
- 허용 여부 확인과 쿨다운 선점을 원자적으로 처리한다. 반환: `ok` | `not_allowed` | `cooldown` | `invalid`. anon/authenticated는 실행 불가.

## 정규화 규칙 (v0)
- Y 점수: 9문항(1~5) 합산(9~45)을 0~100으로 선형 변환
- X 점수: `items.proficiency` 평균을 1~10에서 0~100으로 선형 변환
- 팀 시너지 점수: 분면 균형, 역할 다양성, 성향 분산을 0~100으로 정규화 (세부 로직 별도 문서화)

## 권한 메모
- 관리자 엔드포인트: `/users`, `/surveys`, `/skills`, `/teams`, `/audit`
- 대시보드 읽기: `/matrix`는 읽기 전용으로 공개 가능
- `display_mode`는 역할 기반으로 제한되며 비허용 요청은 v1에서 `self_only`로 정규화
- 관리자 보정/승인은 RPC 또는 서비스 계층에서만 허용
- 멤버 카드 엔드포인트는 초기 `manager/admin` 전용으로 운영
