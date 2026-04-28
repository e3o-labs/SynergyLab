# Public Intake Survey Design (2026-04-02)

본 문서는 현재 `demo target seed` 기반 시연 흐름을 실제 대상자 대상 `비회원 설문 수집형 운영`으로 확장하기 위한 적용 설계안이다.

실제 적용 SQL 초안:
- `docs/specs/public-intake-update-2026-04-06.sql`

함수 스캐폴드:
- `supabase/functions/public-intake/index.ts`
  - 배포 전제: `supabase functions deploy public-intake --no-verify-jwt`

## 1) 목표
- 회원가입 없이도 실제 대상자가 설문(Y축)과 스킬(X축) 정보를 직접 제출할 수 있어야 한다.
- 현재 `profiles`/`matrix_scores` 중심 운영 경로를 깨지 않고, 비회원 입력은 별도 staging 경로로 수집해야 한다.
- 수집된 입력은 추후 관리자 검토, 계정 매핑, 후보군 시뮬레이션으로 이어질 수 있어야 한다.

## 2) 결정 요약
1. 첫 구현은 `member_card`가 아니라 `pre_user`를 기준 엔터티로 사용한다.
2. 비회원 입력은 공개 REST 테이블 쓰기가 아니라 `public invite token + Edge Function` 경로로만 허용한다.
3. 비회원이 제출한 응답은 운영 테이블(`trait_responses`, `skill_assessments`, `matrix_scores`)에 직접 쓰지 않고 `pre_*` staging 테이블에 저장한다.
4. 운영 팀/리포트와 후보군/비회원 경로는 분리 유지한다.
5. `map_pre_user_to_account(...)`는 Step 1 SQL에서 source 보존형으로 갱신한다. public self 입력이 있으면 latest accepted self submission 우선 규칙을 적용한다.

## 3) 선택 이유
- 현재 접근 정책은 `로그인 사용자만 접근`이 기본이며 anon 직접 접근이 차단되어 있다.
- 현재 운영 콘솔/QA/계정 매핑 경로는 `pre_user` 쪽이 더 앞서 있다.
- `member_card`는 장기적으로 계정 없는 대상을 영구 운영할 때 적합하지만, 현재는 manager 중심 초기 모델이라 first rollout 비용이 더 크다.

## 4) 범위

### In scope (P1)
- `pre_user` 대상별 공개 설문 링크 발급
- 공개 링크를 통한 비회원 설문/스킬 self 제출
- 제출 결과의 staging 저장
- 제출 이력/상태 조회
- 관리자 검토/재발급/회수
- 추후 계정 매핑 시 source 보존 이관 설계

### Out of scope (후속)
- 불특정 다수 대상 공개 설문 페이지
- `pre_user`를 바로 운영 팀 시너지 계산에 포함하는 기능
- `member_card`와 `pre_user` 모델 통합
- CAPTCHA/anti-bot 고도화

## 5) 권장 사용자 흐름
1. 관리자 또는 등록자가 `pre_user`를 생성한다.
2. 운영 콘솔에서 대상자별 공개 설문 링크를 발급한다.
3. 대상자는 `/public/intake/{token}` 링크로 접속해 이름/설문/스킬을 입력한다.
4. 공개 endpoint는 token을 검증한 뒤 최신 제출을 staging에 저장한다.
5. 관리자는 제출 상태와 preview 점수를 확인한다.
6. 필요 시 다음 중 하나를 수행한다.
   - 후보군 상태로 유지
   - 재응답 요청(기존 링크 회수 후 재발급)
   - 실제 계정과 매핑
7. 계정 매핑 후에는 `profiles` 기반 운영 경로로 전환한다.

## 6) 아키텍처 원칙
- 공개 입력과 운영 데이터 반영을 분리한다.
- anon 권한은 테이블 직접 쓰기에 사용하지 않는다.
- token은 평문 저장 금지, hash 저장을 원칙으로 한다.
- 1개 `pre_user`에 동시에 활성화된 invite는 1개만 허용한다.
- 제출은 append-only 이력 + latest submission 선택 규칙으로 처리한다.
- preview 점수는 비회원 제출 시 계산할 수 있지만 운영 점수(`matrix_scores`)에는 자동 반영하지 않는다.

## 7) 데이터 설계

### 7-1. 신규 테이블: `public_intake_invites`
비회원 설문 링크 발급/수명주기 관리 테이블.

권장 컬럼:
- `id uuid primary key`
- `pre_user_id uuid not null references public.pre_users(id)`
- `survey_id uuid not null references public.trait_surveys(id)`
- `token_hash text not null unique`
- `status text not null check (status in ('issued', 'opened', 'submitted', 'expired', 'revoked'))`
- `expires_at timestamptz not null`
- `max_submission_count integer not null default 1`
- `submission_count integer not null default 0`
- `opened_at timestamptz`
- `submitted_at timestamptz`
- `revoked_at timestamptz`
- `created_by uuid not null references public.profiles(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

인덱스:
- `(pre_user_id, status)`
- `(expires_at)`
- partial unique index on `(pre_user_id)` where `status in ('issued', 'opened')`

설계 메모:
- 클라이언트에 전달하는 링크 token은 평문 1회 생성 후 운영자가 복사한다.
- DB에는 `sha256(token + server_pepper)`만 저장한다.

### 7-2. 신규 테이블: `public_intake_submissions`
실제 공개 제출 단위와 감사용 메타를 저장하는 테이블.

권장 컬럼:
- `id uuid primary key`
- `invite_id uuid not null references public.public_intake_invites(id)`
- `pre_user_id uuid not null references public.pre_users(id)`
- `submission_no integer not null`
- `source text not null default 'self' check (source = 'self')`
- `respondent_name text`
- `consent_version text`
- `survey_answer_count integer not null`
- `skill_item_count integer not null`
- `preview_x_score numeric(5,2)`
- `preview_y_score numeric(5,2)`
- `status text not null check (status in ('accepted', 'rejected'))`
- `rejection_reason text`
- `client_ip_hash text`
- `user_agent_hash text`
- `submitted_at timestamptz not null default now()`

인덱스:
- `(pre_user_id, submitted_at desc)`
- `(invite_id, submission_no desc)`

### 7-3. 기존 테이블 변경
`pre_trait_responses`
- `submission_id uuid null references public.public_intake_submissions(id)`

`pre_skill_assessments`
- `submission_id uuid null references public.public_intake_submissions(id)`

설계 이유:
- public self 제출을 한 덩어리로 묶어 latest complete submission을 판단하기 쉽다.
- 이후 `map_pre_user_to_account(...)`가 최신 submission 기준으로 source를 보존해 이관하기 쉬워진다.

### 7-4. 파생 view/RPC
1. `public.get_pre_user_latest_self_scores(target_pre_user_id uuid)`
- latest accepted self submission 기준 preview X/Y 반환

2. `public.get_pre_user_public_intake_summary(target_pre_user_id uuid)`
- 최근 invite 상태, 제출 시각, preview 점수, 제출 횟수, 만료 여부 반환

3. 후속 확장:
- `public.get_candidate_team_synergy_report(pre_user_ids uuid[])`

## 8) API / RPC 설계

### 8-1. Authenticated admin/registrar 경로
1. `POST /pre-users/{id}/public-invites`
- 설명: 공개 설문 링크 발급
- Body: `{ survey_id?, expires_in_hours?, max_submission_count? }`
- 권한: `registrar/manager/admin`
- 동작:
  - 기존 활성 invite 있으면 revoke 또는 생성 거부
  - token 생성 후 hash 저장
  - 응답에는 `invite_url` 평문 1회 반환

2. `POST /pre-users/{id}/public-invites/{invite_id}/revoke`
- 설명: 링크 회수
- 권한: `registrar/manager/admin`

3. `GET /pre-users/{id}/public-intake-summary`
- 설명: 공개 설문 진행 상태 조회
- 권한: `registrar/manager/admin`

4. `GET /pre-users/{id}/public-submissions/latest`
- 설명: 최근 제출 원문/핵심 요약 및 preview 점수 조회
- 권한: `manager/admin`

### 8-2. Public 비회원 경로
공개 경로는 Supabase REST 테이블 접근이 아니라 Edge Function으로 고정한다.

1. `GET /public/intake/{token}`
- 설명: 공개 설문 페이지 진입. 앱 라우트가 token을 읽고 Edge Function으로 token 유효성 + 설문 메타를 확인한다.
- 응답: `{ pre_user_label, survey, invite_status, expires_at }`
- 설문 문항: `questions: [{ id, category, prompt_text, prompt_left, prompt_right, domain_key?, construct_key?, score_direction?, weight?, interpretation_note?, order_index }]`
- 비고:
  - `pre_user_id` 직접 노출 금지
  - 이름은 필요 시 마스킹 허용
  - `prompt_text`/AEB 메타데이터는 표시와 관리자 검토 보조용이며 운영 점수 자동 반영 근거가 아니다.

2. `POST /public/intake/{token}/submit`
- Body:
  - `respondent_name`
  - `responses: [{ question_id, value }]`
  - `skills: [{ tag, proficiency }]`
  - `ax_observations?: [{ capability_key, prompt_text, value, evidence_note?, source, model_version }]`
  - `consent_version`
- 서버 동작:
  - token hash 검증
  - invite 만료/회수/제출 한도 확인
  - preview X/Y 계산
  - transaction 내부에서 `public_intake_submissions` 생성
  - AX self observation은 `public_intake_submissions.ax_observations`에 staging 원문으로만 저장
  - `pre_trait_responses` / `pre_skill_assessments` / `pre_skill_items` 저장
  - invite `submission_count`, `submitted_at`, `status` 갱신

3. 선택 경로: `POST /public/intake/{token}/open`
- 목적: 최초 열람 시점 기록
- 단, GET 시점 갱신으로 충분하면 생략 가능

## 9) 권한 / 보안 규칙
1. anon role에 `pre_users`, `pre_trait_responses`, `pre_skill_assessments`, `pre_skill_items` 직접 권한을 열지 않는다.
2. 공개 token은 평문 저장 금지, 만료 시간 필수다.
3. 토큰 검증/쓰기 경로는 Edge Function에서 service role로 수행한다.
4. 동일 token 재사용 정책은 `max_submission_count`로 제어한다.
5. IP/User-Agent는 평문 저장 대신 hash 저장을 기본으로 한다.
6. rate limiting은 Edge Function 또는 API gateway 레벨에서 적용한다.
7. 감사 로그:
   - invite 발급/회수
   - public submit 수락/거절
   - pre_user -> account 매핑

## 10) 운영 점수 및 매핑 규칙

### 10-1. 운영 점수 반영
- 공개 제출 직후 `matrix_scores`는 갱신하지 않는다.
- preview 점수는 staging 해석용으로만 사용한다.
- 운영 반영은 다음 단계 중 하나를 거친다.
  - 계정 매핑 후 `profiles` 기반 경로 이관
  - 후속 후보군 시뮬레이션 RPC 도입 후 별도 활용

### 10-2. `map_pre_user_to_account(...)` 반영 원칙
Step 1 SQL(`docs/specs/public-intake-update-2026-04-06.sql`)에서 source 보존형으로 갱신한다.

변경 원칙:
1. `pre_*` 원본 `source`를 그대로 보존한다.
2. 이관 시 최신 complete submission 기준으로 옮긴다.
3. manager 입력과 self 입력이 함께 있으면 각 source별 latest set을 따로 유지한다.
4. `recorded_by`가 null인 public self 제출은 null 그대로 허용한다.

## 11) 관리자 UI 설계

### 11-1. pre-user 패널 확장
- `공개 설문 링크 발급`
- `링크 복사`
- `만료 시간 표시`
- `상태 표시: issued/opened/submitted/expired/revoked`
- `회수/재발급`
- `최근 제출 preview 점수 표시`

### 11-2. 제출 검토 패널
- 최근 제출 시각
- 응답자 이름
- 응답 completeness
- preview X/Y
- self 제출 원문 보기
- AI/AX self observation 원문 보기
- manager 보정 입력과 나란히 비교
- 계정 매핑 전환 액션

### 11-3. Public 설문 UI
- intro/동의
- respondent_name 입력
- 9문항 설문: `prompt_text` 질문 본문 + 양방향 anchor(`prompt_left`/`prompt_right`) 표시
- 스킬 3개 이상 입력
- AI/AX 작업 방식 self observation 입력
- 제출 완료 확인
- 재제출 허용 정책 안내

## 12) QA 계획
1. 정상 경로
- invite 발급 성공
- public submit 성공
- preview 점수 계산 일치
- 관리 콘솔 상태 반영

2. 권한 경계
- anon이 테이블 REST 직접 쓰기 불가
- 일반 로그인 사용자가 타인의 pre_user invite 발급 불가
- revoke 후 submit 불가

3. 예외 경로
- 만료 token 거절
- 중복 submit 거절 또는 정책대로 처리
- 부분 응답 거절
- invalid skill count 거절

4. 매핑 회귀
- public self source가 mapping 후에도 self로 유지되는지 확인
- manager source와 혼합된 경우 latest selection 규칙 유지 확인

## 13) 구현 단계 제안

### Step 1. 스키마/RLS
- `public_intake_invites`
- `public_intake_submissions`
- `pre_*`에 `submission_id` 추가
- invite summary view/RPC 추가

### Step 2. Public Edge Function
- token 검증
- validation
- score preview 계산
- staging write transaction

### Step 3. 운영 콘솔
- pre-user 패널에 invite 발급/회수/상태/제출 요약 추가

### Step 4. 매핑 보정
- `map_pre_user_to_account(...)` source 보존 이관으로 수정

### Step 5. 후속 확장
- `pre_user` preview matrix
- 후보군 팀 시뮬레이션

## 14) 적용 전 체크포인트
- `pre_user` 스키마가 운영 환경에 이미 적용되어 있어야 한다.
- public URL base domain이 확정되어 있어야 한다.
- service role secret 사용 위치(Edge Function)와 audit policy가 정리되어 있어야 한다.
- 개인정보 최소 수집 항목과 동의 문구 버전이 운영 승인되어야 한다.

## 15) 최종 권고
- 첫 구현은 `pre_user + public invite token + staging write + admin review`로 제한한다.
- `profiles` 기반 운영 UX와 후보군/비회원 UX를 섞지 않는다.
- 이후 실제 운영 수요가 확인되면 `member_card` 일반화 또는 `candidate simulation` 확장으로 간다.
