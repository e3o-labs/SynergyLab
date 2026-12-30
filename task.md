# task

## now (2026-12-30 기준, 대시보드 분해 3차)
- [OSS/P1] **대시보드 분해 3차(브랜치 `refactor/dashboard-split-3-2026-12-30`)** — 입력 탭을 `SessionPanel`/`SurveyForm`/`SkillForm`/`SubmittedTrendPanel`/`MatrixReviewPanel`과 `useAuthSession`/`useSelfAssessment`/`useMatrixReview` 훅으로 분리. 제출 전 검증은 `demo/src/lib/selfAssessment.js`. 2,958 → 약 2,320줄
  - 기존 문제 수정: 로그아웃·계정 전환 시 이메일·비밀번호 입력값, 설문·스킬 입력, 제출 결과 카드, 보정 초안을 비운다
  - 검증: `qa:fast` 102 tests(신규 5), 로컬 스택에서 관리자·일반 사용자·매니저로 브라우저 확인, 콘솔 오류 없음, `qa:rls`/`qa:admin` PASS
  - 후속(기존 버그): 스킬 태그 칸이 한 글자마다 포커스를 잃는다. 행 `key`에 태그 값이 들어 있어서다(`SkillForm.jsx`)
  - 다음 단계: ④ 운영 콘솔 패널(사용자, pre-user, 팀/시너지)

## now (2026-12-30 기준, 의존성 보안)
- [보안/P1] **Dependabot 경고 51번 해소(브랜치 `fix/es-toolkit-alert-51-2026-12-30`)** — `recharts@3.7.0`의 간접 의존성 `es-toolkit`을 1.44.0 → 1.54.0으로 올림(최초 패치 1.53.1). recharts의 semver 범위(`^1.39.3`) 안이라 `overrides` 없이 lockfile만 변경, 다른 패키지는 그대로
  - 검증: `qa:fast` 97 tests PASS, 로컬 스택 + 샘플 데이터로 매트릭스 산점도(점, 툴팁, 표시 모드 전환)와 레이더 차트 브라우저 확인
  - 경고는 `main`에 머지된 뒤 닫힘

## now (2026-12-22 기준, 대시보드 분해 2차)
- [OSS/P1] **대시보드 분해 2차(PR #14, 2026-12-30 머지)** — 대시보드 탭을 `MatrixPanel`/`PersonDetailPanel`/`TeamSimulatorPanel`/`TeamSynergySummary`와 `useMatrix`/`useTeamSimulator` 훅으로 분리. 저장 검증·멤버 동기화 계획은 `demo/src/lib/teamSimulator.js`. 3,587 → 약 2,960줄
  - 검증: `qa:fast` 97 tests(신규 7), 로컬 스택 + 샘플 데이터로 관리자·일반 사용자 화면 확인(팀 생성·업데이트는 DB까지), 콘솔 오류 없음, `qa:rls`/`qa:admin` PASS
  - 기존 문제 수정: 로그아웃하거나 같은 탭에서 다른 계정으로 로그인하면 시뮬레이터 팀 구성, 선택한 사람, 인원 목록, 표시 모드를 비운다(이전 사용자의 팀원 이름이 남던 문제)
  - 후속: 입력 탭의 제출 결과 카드와 입력값도 로그아웃 시 비우는지 ③에서 함께 처리
  - 다음 단계: ③ 입력 탭 ④ 운영 콘솔 패널

## now (2026-12-16 기준, 대시보드 분해)
- [OSS/P1] **대시보드 분해 1차(PR #13, 2026-12-22 머지)** — 동작 변경 없이 순수 로직을 `demo/src/lib/`(`dashboardModel`, `adminConsoleModel`, `teamSynergyFeedback`, `downloadJson`)로, 작은 화면 조각(`ButterflyTraitRow`, `MatrixTooltip`, `AuditLogPanel`)을 `demo/src/components/`로 옮김. 4,074 → 약 3,590줄
  - 검증: `qa:fast` 90 tests(신규 24), 로컬 스택 + 샘플 데이터로 입력·대시보드·운영 탭 브라우저 확인, 콘솔 오류 없음, `qa:rls`/`qa:admin` PASS
  - 다음 단계(각각 PR 하나): ② 대시보드 탭(매트릭스, 상세, 팀 시뮬레이터)을 컴포넌트와 `useMatrix`/`useTeamSimulator` 훅으로 ③ 입력 탭(설문, 스킬, 관리자 보정) ④ 운영 콘솔 패널(사용자, pre-user, 팀/시너지)을 패널별 컴포넌트와 훅으로. 그다음 백엔드 없는 데모 모드(B안)

## now (2026-12-16 기준, 데모 시드)
- [OSS/P0] **로컬 데모 시드(PR #12, 2026-12-22 머지)** — `npm --prefix demo run local:seed-demo`로 가상의 샘플 인원 10명(이름 "(샘플)", `@sample.synergylab.local`)과 self/manager 응답, 샘플 팀 2개(균형 87점 / 쏠림 56점, 분면 편중 경고)를 로컬 스택에 넣는다. 재실행하면 초기화, `--remove`로 삭제, 로컬 URL만 허용
  - 검증: `qa:fast` 65 tests, 로컬 스택에서 2회 시드·삭제 확인, 로컬 관리자로 대시보드 확인(샘플 이름, 팀 불러오기, 리포트·경고), 샘플 데이터가 있는 상태에서 스모크 4종 PASS
  - 후속: 백엔드 없는 데모 모드(B안)는 대시보드 분해(3번) 뒤에 진행. CI(로컬 스택 스모크)에 시드 적용 단계를 넣을지 검토

## now (2026-12-16 기준)
- [OSS/P0] **CI 스모크 로컬 스택 전환(PR #11, 2026-12-16 머지)** — `qa-gate.yml`의 시크릿 의존 `smoke`/`check-secrets`/`smoke-guard`를 `Local Stack Smoke` 잡 하나로 교체. `supabase start`(CLI 3.6.0 고정) → `local:bootstrap` → `qa:rls`/`qa:admin`/`qa:public-intake`/`qa:account-access`.
  - 검증: env 파일 없는 worktree에서 같은 단계 실행해 4개 스모크 PASS(CI와 같은 `psql` 스키마 ensure 경로 포함), `qa:fast` 60 tests PASS. 빈 DB에서의 최종 확인은 PR CI 실행으로 한다.
  - 사용자 판단: 저장소 시크릿 `SUPABASE_*`/`TEST_*`는 이제 CI가 쓰지 않음. 삭제할지는 사용자 결정(운영 세션 소관)
  - 다음 OSS 작업: 데모(샘플 데이터) 모드 → 대시보드 분해 → 공개 Edge Function 레이트리밋(M-2) → THIRD-PARTY-NOTICES

## now (2026-12-10 기준)
- [OSS/P0] **로컬 설치 경로 추가(브랜치 `feature/local-install-path-2026-12-10`)** — 클라우드 계정 없이 `npx supabase start` → `npm --prefix demo run local:bootstrap` → `npm --prefix demo run dev`로 실행. `supabase/migrations/`는 `docs/specs/*.sql`에서 생성(`scripts/ops/sync-local-migrations.mjs`, `qa:fast`가 불일치 검사). 첫 관리자 지정 `scripts/ops/set-app-role.mjs`.
  - 검증: 빈 로컬 DB에 마이그레이션 15개 적용, `qa:ensure-db`/`qa:rls`/`qa:admin`/`qa:public-intake`/`qa:account-access` PASS, 브라우저에서 로컬 관리자 로그인과 설문 9문항 표시 확인, `qa:fast` 59 tests
  - **배포 영향**: `account-access`의 기본 redirect 주소가 로컬 전용으로 바뀜 → 운영 배포 시 Function secret `ACCOUNT_ACCESS_REDIRECT_ORIGINS=https://synergylab-demo.vercel.app` 필수(롤아웃 문서 4단계 반영)
  - 라이선스 Apache-2.0 전환 완료(2026-12-11, 사용자 결정): LICENSE 원문·NOTICE·package.json, 기여 조건(inbound=outbound) 명시
  - 외부 기여자용 README/CONTRIBUTING 재작성 + `docs/README.md` 문서 인덱스 + PR·이슈 템플릿 완료(2026-12-11, 같은 PR)
  - 후속(오픈소스 P0 나머지): 데모(샘플 데이터) 모드, CI 스모크를 로컬 스택 기반으로 전환해 포크 PR도 검증

## now (2026-12-07 기준)
- [WG-2/P1] **이메일 인증 기반 계정 접근 구현(코드 완료, 적용 대기)** — 로그인이 필요한 사람(관리자/매니저/등록 회원)이 시너지랩 화면에서 이메일 인증으로 계정을 만들고 비밀번호를 정하거나 되찾는 기능. 가입은 **관리자 허용 목록(`signup_allowlist`)에 등록된 이메일만** 가능(2026-12-07 사용자 결정). 브랜치 `feature/email-account-access-2026-12-07` (`docs/plans/account-access-rollout-2026-12-07.md`, `docs/specs/account-access-update-2026-12-07.sql`, `supabase/functions/account-access/index.ts`, `demo/src/AccountAccess.jsx`, `demo/src/lib/accountAccess.js`)
  - 검증 완료: `qa:fast`(50 tests + lint + build), 브라우저에서 로그인 화면 카드/입력 검증/연결 실패 문구/만료·초대 링크 진입(입력 탭 자동 열림) 확인
  - **미검증(실환경 없음)**: SQL 적용, Edge Function, 인증 메일 발송, 비밀번호 설정 화면, 관리자 허용 목록 패널 — Supabase 프로젝트가 정지돼 있고 이전 PAT가 폐기돼 있음
  - **적용 순서(사람 필요)**: ① Supabase 프로젝트 Restore ② SQL 적용 ③ Auth 설정(**신규 가입 끄기 필수**, URL 설정, SMTP, 메일 템플릿) ④ `SUPABASE_ACCESS_TOKEN=<PAT> node scripts/ops/deploy-edge-function.mjs account-access` ⑤ PR 머지 후 Vercel 수동 배포 ⑥ `npm --prefix demo run qa:account-access` + 수동 E2E
  - 후속: IP 단위 레이트리밋(공개 확대 전 M-2와 함께), 허용 목록 CSV 일괄 등록(필요 시)

## now (2026-08-10 기준)
- [WG-2/P1] **대시보드 "입력" 탭 성향 설문 문항 DB 동적 조회 전환 완료(2026-08-10)**: 하드코딩 `SURVEY_QUESTIONS` 상수를 제거하고 `trait_questions`를 로그인 사용자 권한으로 직접 조회하도록 변경. 표시 필드 매핑(`prompt_text` → `category` → 기본값 fallback)과 문항 수 무관 0~100 정규화 산식을 순수 모듈로 분리하고 유닛 테스트 9건 추가 (`demo/src/lib/traitSurveyQuestions.js`, `demo/src/lib/traitSurveyQuestions.test.mjs`, `demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`, `demo/package.json`)
  - RLS 확인 결과: 기존 `trait_questions_select_authenticated`/`trait_surveys_select_authenticated` 정책으로 일반 로그인 사용자 SELECT가 이미 허용됨 — 신규 정책/SQL 변경 없음
  - 실검증: 테스트 일반 사용자 JWT로 `trait_questions` 9행 조회 성공, 공개 설문 `resolve_public_intake_link` 문항 투영과 id/문장/좌우 anchor 완전 일치 확인(활성 survey는 `8c2a2d7e-…` 1개뿐이라 두 경로가 같은 템플릿 사용). `qa:fast`(42 tests) / `qa:rls` / `qa:admin` = `qa:smoke` 전체 PASS
  - 문항 미로드 시 로딩/오류/빈 상태 안내와 제출 버튼 비활성화 추가, 스킬 입력/제출 흐름은 변경 없음
  - "성향 설문 (Y축)" → "성향 설문", "스킬 입력 (X축)" → "스킬 입력"으로 축 표기 정리(매트릭스 범례의 `X축: 직무 역량 / Y축: 업무 성향` 설명은 유지)

## now (2026-07-13 기준)
- [감사/P0] 세션 종료 전 3축 감사(보안/문서/계약) 완료: 베타 블로커 없음. 발견/조치 내역은 `docs/reports/final-session-audit-2026-07-13.md`
- [WG-2/P0] 응답자 가명 기능 구현 + **배포 3종 완료·E2E 검증됨(2026-07-13)**: DB SQL 적용, Edge Function 재배포, Vercel 재배포 모두 반영 확인. 실검증 — 가명 포함 초대 발급 → Edge 응답 `subject.respondent_alias` 평문 반환(실명 필드는 마스킹 유지) → 테스트 데이터 정리, `qa:public-intake`/`qa:smoke` 회귀 PASS (`docs/specs/public-intake-alias-update-2026-07-13.sql`, `supabase/functions/public-intake/index.ts`, `demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`)
- [감사/P1] 잔여 후속: M-2 공개 인테이크 레이트리밋(공개 확대 전), L-3 SECURITY.md 연락처, data-model.md 8테이블 반영, THIRD-PARTY-NOTICES, 커밋 이력 내 selim 언급 정리(레포 공개 전)

## now (2026-07-10 기준, 세션 갱신)
- [Internal Beta/P0] D0 운영자 점검 4개 블로커 전부 해소 완료:
  1. Supabase 프로젝트 재시작 + `demo/.env`/`scripts/smoke/.env` 자격증명 복구, `qa:fast`/`qa:rls`/`qa:admin`/`qa:public-intake-preflight`/`qa:smoke` 전체 PASS
  2. 세션 로그에 평문 노출됐던 `SUPABASE_SERVICE_ROLE_KEY`를 새 `secret` 타입 키로 교체 + legacy API 키 프로젝트 단위 비활성화(disable) + `qa:public-intake`/`qa:smoke` 재검증 PASS로 회귀 없음 확인
  3. GitHub Actions repository secrets 7종(`SUPABASE_URL`/`SUPABASE_ANON_KEY`/`SUPABASE_SERVICE_ROLE_KEY`/`TEST_USER_EMAIL`/`TEST_USER_PASSWORD`/`TEST_MANAGER_EMAIL`/`TEST_MANAGER_PASSWORD`) `gh secret set`으로 등록 완료
  4. Vercel 프로젝트가 GitHub와 Git 연동이 아예 안 되어 있었음(`link: null`)을 발견 — `main` push가 자동 배포로 이어진 적이 없었음. `vercel deploy --prod`로 수동 재배포하고 실제 서빙 번들에 최신 문구 반영 확인
- [Internal Beta/P0] 참가자 6명 가명 생성 완료: `selim1`~`selim6` (`pre_users.external_ref=internal_beta_01_2026_07`), 1회용 공개설문 초대 링크 발급, 원본 토큰은 `.private/`(커밋 제외)에만 보관
- [WG-2/P1] Public intake 익명성 UX 보수화: 동의 문구를 "팀 구성 및 협업 방식 검토를 위한"으로, 이름 입력란을 "이름(안내받은 코드)"로 변경해 가명 기반 진행에서 실명 입력 오인 소지 제거 (`demo/src/PublicIntakePage.jsx`)
- [운영/P0] 동시 세션 정리: 다른 세션이 독립 작성한 `docs/reports/next-session-handoff-2026-07-10.md`와 파일 경로 충돌이 발생해 하나로 통합, git 동기화 완료

## now (2026-07-10 기준)
- [AEB/P1] AI synthetic pre-review 1차 실행 완료: protocol v1 기준 5-persona 패널(Nemotron-Personas-Korea 실레코드, claude-fable-5)로 27개 문항은행 후보 × 5 리뷰 = 135건 평가·집계. 분류 결과 high_risk 2(전부 legacy), needs_human_review 7, revise_first 7, low_risk 11(전부 v1.2 신규 후보) — human review 우선 확인 대상이 27→9개로 축소. human content validity evidence를 대체하지 않으며 우선순위 안내로만 사용 (`docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`, `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10.csv`, `docs/reviews/algorithm-evidence-ai-pre-review-personas-2026-07-10.json`, `scripts/ops/aggregate-ai-prereview.mjs`)
- [WG-3/P1] 임계값 민감도 합성 시뮬레이터 추가: 결정론적 seed 기반 합성 팀 1000개로 baseline/보수(delta3)/공격(delta5) 프로파일별 경고 발화율 비교(64%/58%/73%). 클라이언트 산식(`computeTeamSynergy` thresholds 주입)을 그대로 사용하며 human data/정확도 증거가 아님 (`scripts/ops/simulate-team-synergy-thresholds.mjs`, `docs/reports/team-synergy-threshold-simulation-sample-2026-07-10.json`)
- [AEB/P1→후속] AI pre-review 결과의 human review 연계: high-attention 9개 항목을 리뷰어 A/B packet 우선 항목으로 전달하고, 첫 human 채점 배치에서 AI 패널과의 일치율을 측정해 트리아지 신뢰도를 검증

## now (2026-07-09 기준)
- [평가/P0] 서비스 종합 평가 리포트 작성 완료: 이론/성능/하네스/발전형 루프를 평가하고 P0~P2 개선 우선순위를 고정 (`service-comprehensive-evaluation-2026-07-09.md`)
- [AEB/P0] 이론 문서 정합화 완료: 개념서 Y축을 "Big 5/HEXACO 참고 배경 + 자체 업무 선호 지표"로 재규정하고, `psychological_safety_proxy`를 UI/문서에서 `성향 응집(추정)`으로 보수화. JSON/DB 키는 v1.1 호환 유지, `trait_cohesion_proxy` 개명은 v1.2 스키마 변경 시 적용 (`docs/concepts/skill-trait-synergy.md`, `docs/specs/team-synergy-metrics.md`, `demo/src/SynergyLabDashboard.jsx`)
- [WG-3/P1] 팀 시너지 산식 순수 모듈 분리 + 유닛 테스트 9건 추가: 대시보드 God-component에서 `computeTeamSynergy`를 추출해 spec/UI 단일 구현으로 고정, `qa:fast`에 `test:synergy` 포함 (`demo/src/lib/teamSynergyMetrics.js`, `demo/src/lib/teamSynergyMetrics.test.mjs`)
- [WG-3/P1] 발전형 루프 마무리 단계 추가: 임계값 변경 적용 전/후 튜닝 권고 리포트를 비교해 `improved`/`regressed`/`unchanged`/`insufficient_data` 판정과 롤백 검토 안내를 산출하는 비파괴 스크립트 + CLI 회귀 테스트(`test:tuning-compare`, `qa:fast` 포함) (`scripts/ops/compare-team-synergy-tuning-windows.mjs`, `scripts/ops/README.md`)
- [WG-4/P1] CI 강화: smoke secret 게이팅을 job-level `if`의 secrets 참조(워크플로 검증 오류로 QA Gate가 정상 실행된 적 없던 잠복 결함)에서 `check-secrets` output 방식으로 수정, smoke skip 시 push/dispatch 한정 명시적 실패(`smoke-guard`, PR/fast 실패 예외 처리), gitleaks CLI 기반 `secret-scan`(org 저장소 GITLEAKS_LICENSE 불필요), FDE 게이트 `--fail-on-no-go`를 수동 `Release Gate` 워크플로로 배선 (`.github/workflows/qa-gate.yml`, `.github/workflows/release-gate.yml`)
- [WG-3/P2] 후속: 경고 임계값 사본 3곳(클라이언트 `teamSynergyMetrics.js`, `generate-team-synergy-v12-candidates.mjs` BASELINE, 적용 SQL RPC) 단일 소스 통합을 v1.2 튜닝 적용 시점에 처리

## now (2026-05-19 기준)
- [Internal Beta/P0] 다음 작업 목표를 내부 구성원 대상 `internal_beta_01_2026_07`로 고정: 5-10명 내부 베타를 public release/검증 완료가 아니라 evidence-collection run으로 정의하고, FDE advisory는 reliability gate가 `conditional_internal_advisory` 이상일 때만 내부 회의 참고로 사용하도록 범위/진입조건/No-Go/일정표를 명시 (`docs/plans/internal-beta-test-01-2026-06-30.md`)
- [FDE/Internal MVP/P0] FDE internal MVP gate 자동화 검증 완료: `test:fde-gate` PASS, `qa:fast` PASS, 실제 reviewer data 기준 gate는 `no_go`, `qa:smoke`는 현재 로컬 `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` 미설정으로 `qa:rls`에서 중단 (`docs/reports/fde-internal-mvp-gate-automation-verification-2026-06-30.md`)
- [FDE/Internal MVP/P0] FDE internal MVP reliability gate CLI 회귀 테스트 추가: synthetic 임시 CSV fixture로 `go_internal_advisory`와 `no_go` 경로를 검증하고 `qa:fast`에 포함. 실제 reviewer evidence를 대체하지 않으며 판정 로직 회귀만 확인 (`scripts/ops/summarize-fde-review-gate.test.mjs`, `demo/package.json`)
- [FDE/Internal MVP/P0] 내부 구성원 대상 MVP에서 역할 추천을 "검증 완료"가 아니라 "신뢰 가능한 internal advisory"로 격상하기 위한 최소 gate와 자동 요약 스크립트 추가. reviewer A/B project classification, misuse-risk feedback, closed pilot role-fit observation을 `no_go`/`conditional_internal_advisory`/`go_internal_advisory`로 판정하며, 현재 blank reviewer data 기준 report는 `no_go`. public release/HR/자동 배정/운영 `matrix_scores`와 분리 (`docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`, `scripts/ops/summarize-fde-review-gate.mjs`, `docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`)
- [WG-2/P1] 설문 해석 보수화 완료: public intake와 일반 사용자 제출 결과를 `검토용 응답 경향/staging preview`로 표현하고, 운영 점수/자동 판단/역할 적합 판정이 아님을 user-facing 문구에 명시 (`demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`)
- [FDE/P1] FDE L1 human/domain review 실행용 working copy 작성: reviewer A/B 프로젝트 분류 CSV, misuse-risk CSV, closed human pilot reviewer-only role-fit observation CSV, review summary template을 준비. 실제 reviewer 판단값은 아직 미수집 (`docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`, `docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv`, `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`, `docs/reviews/fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv`, `docs/reviews/fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv`, `docs/reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md`)
- [FDE/P2] 관리자 콘솔 FDE runtime v0 적용: 실제 팀 관리 패널에서 6개 프로젝트 축 기반 Type A-F 분류, 필수/보강 역할, 역할 공백을 preview-only로 표시. DB 저장/public intake 확장/participant-facing FDE 라벨/자동 역할 배정/운영 `matrix_scores` 동기화는 비활성 유지 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/lib/fdeRoleAdvisory.js`, `demo/src/lib/fdeRoleAdvisory.test.mjs`, `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`)
- [FDE/Pilot/P1] Closed human pilot 결과 수집과 FDE role-fit 관찰의 결합 방식을 `분리 수집 조건부 결합`으로 결정: FDE 관찰은 reviewer-only worksheet로만 수집하고 participant-facing 결과/public intake/운영 `matrix_scores`/자동 역할 판정에는 연결하지 않도록 런북과 준비 문서에 반영 (`docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`, `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`, `docs/plans/closed-human-pilot-prep-2026-05-03.md`)
- [FDE/P1] 현재/예정 워크스트림 5개 Type A~F 1차 수동 분류 완료: closed human pilot(Type E/A), public intake operations(Type B/F), AEB v1.2 content review(Type F/E), FDE role deployment review(Type E/A), admin advisory prototype(Type E/C)을 분류하고 runtime prototype은 FDE-L1 review summary 전까지 보류로 판정 (`docs/reviews/fde-project-classification-review-v1-2026-05-18.csv`, `docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`)
- [FDE/P1] FDE human/domain review packet 및 CSV 템플릿 작성: 프로젝트 유형 분류, 역할 적합도 관찰, 오용 리스크 피드백을 최소 2명 이상 리뷰 가능한 단위로 전환하고 FDE-L1 exit criteria를 명시 (`docs/reviews/fde-role-deployment-review-packet-v1-2026-05-18.md`, `docs/reviews/fde-project-classification-template-v1-2026-05-18.csv`, `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`, `docs/reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv`)
- [FDE/P1] FDE 조직/역할 문서의 프로젝트 적용 분석 완료: 기존 public intake/AEB/AX/team synergy 구조와 대조해 첫 적용 단위를 `project classification + role deployment advisory`로 정리하고, 운영 `matrix_scores`/자동 역할 판정에는 연결하지 않는 게이트를 명시 (`docs/plans/fde-project-application-analysis-2026-05-18.md`)
- [AEB/Pilot/P1] Synthetic agent public intake pilot 자동화 추가: built-in persona가 실제 공개 링크 발급/제출/관리자 summary-detail 확인을 수행하되 알고리즘 정확도 증거가 아니라 flow/wording stress test로 제한 (`scripts/smoke/agent-public-intake-pilot.mjs`, `docs/plans/agent-public-intake-pilot-runbook-2026-04-29.md`)
- [AEB/Pilot/P1] Agent pilot 실행 PASS 및 문구 보수화: 8개 built-in persona로 공개 링크 발급/제출/관리자 summary-detail 확인을 완료하고, preview/staging 신호가 운영 점수나 확정 적합도로 읽히지 않도록 public intake/admin/team synergy 문구 조정 (`docs/reports/agent-public-intake-pilot-result-2026-04-29.md`, `demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`)
- [AEB/Pilot/P1] Closed human pilot 준비 패키지 추가: 5-10명 대상 self-report/manager rating/outcome note/wording feedback을 분리 수집하도록 실행 계획과 CSV 템플릿 작성 (`docs/plans/closed-human-pilot-prep-2026-05-03.md`, `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv`)
- [WG-2/P1] Public intake 배포 preflight 자동화 추가: human pilot 초대 전 배포 SPA rewrite(`/public/intake/{token}` 및 trailing slash)와 JWT 없는 Edge Function resolve/CORS를 확인하는 명령 추가 (`scripts/smoke/public-intake-deploy-preflight.mjs`, `demo/package.json`, `scripts/smoke/README.md`)
- [WG-2/P1] Public intake 배포 preflight 실행 결과 갱신: linked Supabase 프로젝트를 Management API restore로 재활성화해 `ACTIVE_HEALTHY` 상태와 `qa:public-intake` PASS를 확인. 이후 Vercel 배포 URL 설정으로 preflight No-Go 해소 (`docs/reports/public-intake-preflight-report-2026-05-11.md`)
- [WG-2/P1] Public intake 배포 preflight PASS: Vercel `synergylab-demo` production 배포(`https://synergylab-demo.vercel.app`) 후 `PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake`로 SPA rewrite/trailing slash/CORS/JWT-free Edge Function resolve 확인 완료 (`docs/reports/public-intake-preflight-report-2026-05-11.md`)
- [AEB/Pilot/P1] Closed human pilot 실행 런북 추가: 현재 배포 gate, participant briefing, invite execution, rater instruction, wording feedback prompt, completion summary, execution No-Go 규칙 작성 (`docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`)
- [WG-2/P1] 설문 배포/평가 검증 현행화: 2026-05-14 기준 Supabase `ACTIVE_HEALTHY`, Vercel production env, `qa:public-intake-preflight`, `qa:public-intake`, `qa:smoke` PASS 재확인. 설문 전달은 자동 발송이 아니라 관리자 링크 발급/복사 후 외부 채널 수동 전달 범위로 명시 (`docs/reports/survey-deployment-verification-2026-05-14.md`)
- [WG-2/P1] 비회원 공개 설문(public intake) 마무리 완료: 공개 설문 페이지(`/public/intake/{token}`) + respondent name 입력/저장 + `prompt_text` 문항 본문/AEB 표시 메타데이터 + staging submit + 관리자 recent raw submission preview 연결 + smoke 확장 (`demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `docs/specs/public-intake-update-2026-04-06.sql`, `scripts/smoke/public-intake-smoke.mjs`)
- [AEB/P1] Algorithm Evidence Baseline phase 신설: Theory/Measurement/Team Calibration/Validation 4개 모델로 알고리즘 증빙 베이스라인 분리 (`docs/plans/algorithm-evidence-baseline-2026-04-21.md`)
- [AEB/P1] 설문 이론/측정 검토 완료: 현재 단일 Guardian↔Explorer 축의 한계, public intake 문항 본문 메타데이터 누락, 구성개념별 하위 점수/검증 루프 필요성을 문서화 (`docs/reviews/survey-theory-scoring-review-2026-04-21.md`)
- [AEB/P1] 미적용 SQL draft 추가: `trait_questions` 메타데이터, `team_calibration_*`, `team_project_outcomes`, `team_recommendation_feedback`, `survey_validation_runs` 초안 (`docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`)
- [AEB/P1] 측정 모델 v1 추가: domain/construct mapping, item/domain/overall scoring, response quality, confidence, team-local calibration 산식 문서화 (`docs/specs/algorithm-evidence-measurement-model-v1.md`)
- [AEB/P1] v1.2 item bank 초안 추가: construct별 legacy anchor + 신규 후보 문항, content validity review rubric, full bank pilot gate 정의 (`docs/specs/algorithm-evidence-item-bank-v1-2.md`)
- [AEB/P1] v1.2 content validity review packet/log 추가: 리뷰어 역할, 독립 채점 절차, 결정 규칙, reviewer-level/candidate-summary 로그 스펙 정의 (`docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`, `docs/specs/algorithm-evidence-item-review-log-v1.md`)
- [AEB/P1] v1.2 human review 실행 템플릿 추가: 27개 candidate key가 채워진 reviewer-level CSV, candidate-summary CSV, pre-review risk notes 작성 (`docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`)
- [AEB/P1] Nemotron-Personas-Korea 활용성 검토: AI synthetic reviewer는 의미 있으나 human content validity 대체가 아니라 AI-assisted pre-review로 제한 (`docs/reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md`)
- [AEB/P1] AI synthetic reviewer protocol v1 추가: persona panel, prompt guardrail, JSON/CSV 출력, validation checks, product safety rule 정의 (`docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`)
- [AEB/P1] Big Five/Belbin 결합 가능성 검토: Big Five는 optional external evidence, `big5_chat`은 AI 실험/프롬프트 검토용, Belbin은 라이선스 전 직접 구현 금지 및 자체 `team_contribution_balance`로 일반화 (`docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`)
- [AEB/P1] Big Five/Belbin 후속 스펙 추가: `external_trait_observations` 미적용 SQL draft와 SynergyLab 자체 `team_contribution_balance` 모델 후보 정의 (`docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`, `docs/specs/team-contribution-balance-model-v1.md`)
- [AEB/P1] `team_contribution_balance` mapping/rating 초안 추가: contribution key별 item/Big Five/manager rating/outcome mapping과 manager/PM 행동평가 척도 정의 (`docs/specs/team-contribution-balance-mapping-v1.md`, `docs/specs/team-contribution-behavior-rating-scale-v1.md`)
- [AEB/P1] `team_contribution_balance` 리뷰 패킷/템플릿 추가: mapping review와 behavior rating review를 위한 L1 review packet 및 CSV 템플릿 작성 (`docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`, `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`, `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`)
- [AEB/AX/P1] AX 조직 목적 적합성 검토 및 모델 추가: AI-native/AX 조직의 역할 배치 의사결정 보조 목적에 맞춰 `AX Capability Model`과 `team_contribution_balance` crosswalk 정의 (`docs/reviews/ax-organization-fit-review-2026-04-26.md`, `docs/specs/ax-capability-model-v1.md`, `docs/specs/ax-capability-team-contribution-crosswalk-v1.md`)
- [AEB/AX/P1] AX 이론 배경 리뷰 추가: Human-AI complementarity, interaction, governance, future skills, team-local calibration, testing standards 관점에서 AX capability 근거 정리 (`docs/reviews/ax-capability-theory-background-review-2026-04-26.md`)
- [AEB/AX/P1] AX self-observation 기능 추가: public intake에서 AX 작업 방식 응답을 수집해 `public_intake_submissions.ax_observations` staging 원문으로 저장하고 관리자 상세에서 확인. 운영 `matrix_scores` 자동 반영 없음 (`demo/src/PublicIntakePage.jsx`, `supabase/functions/public-intake/index.ts`, `docs/specs/public-intake-update-2026-04-06.sql`)
- [AEB/AX/P1] AX 이론/검증 peer review 추가: construct boundary, self-report 한계, outcome linkage, role opportunity bias, product claim risk를 냉정하게 정리 (`docs/reviews/ax-evidence-peer-review-2026-04-28.md`)
- [AEB/AX/P1] AX 검증 데이터 구조 추가: manager/PM behavior rating scale, validation outcome schema, non-applied SQL draft 작성 (`docs/specs/ax-behavior-rating-scale-v1.md`, `docs/specs/ax-validation-outcome-schema-v1.md`, `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`)
- [Product/P1] SaaS 증빙/검증 companion 정의: 긴급 팀 구성 SaaS 유스케이스, 정확도 정의, 파일럿 검증 단계, 실무 outcome 수집 계획 문서화 (`docs/plans/saas-evidence-validation-plan-2026-04-21.md`)
- [WG-3/P1] 팀 시너지 리포트 v1 운영 고정(실사용 피드백 수집 + 경고 문구/내보내기 포맷 미세조정)
- [WG-4/P3] 1인 개발 운영 기준에서 Branch Protection 보류/전환 조건 명시
- [성능/P2] 번들 크기 경고 해소 (코드 스플리팅/청크 전략)
- [Release/P1] MVP 게이트 기반 퍼블릭 공개 체크리스트 실행 준비 (`docs/plans/public-release-process.md`)
- [운영/P0] 세션 시작 시 멀티에이전트 Go/No-Go 판정 기록 운영

## next
- ~~[Internal Beta/P0] D0 readiness 실행~~ → 완료(2026-07-10): env 확보 + preflight/intake/smoke PASS + private roster 확정 (`docs/reports/internal-beta-01-d0-readiness-2026-07-10.md`). 다음은 D1 제출 수집.
- [FDE/Internal MVP/P0] `scripts/ops/summarize-fde-review-gate.mjs`로 현재 reviewer CSV 상태를 report로 생성하고, reviewer A/B 작성값 + closed pilot role-fit 관찰값을 채운 뒤 `conditional_internal_advisory` 이상인지 재판정
- [FDE/P1] reviewer A/B working copy를 실제 human/domain reviewer에게 전달하고 독립 작성값 수집
- [FDE/P1] 수집된 reviewer CSV를 summary template에 통합해 Type A~F disagreement/high-risk 항목 정리
- [FDE/Pilot/P1] Closed human pilot 실행 시 FDE role-fit observation working copy는 reviewer-only로만 사용하고 participant-facing output과 분리 유지
- [FDE/P2] 관리자 콘솔 runtime v0 결과를 수동 분류/리뷰 결과와 대조 검증. public intake 문항 확장, 결과 저장, 운영 `matrix_scores` 연결은 Phase FDE-2 회고 전까지 보류
- [AEB/Pilot/P1] Closed human pilot 실행: 5-10명 초대, public intake 제출, manager/PM rating, outcome note, wording feedback 수집 후 completion/confusion/not-observed/misuse-risk 요약 작성
- [AEB/Pilot/P1] Closed human pilot 참가자/관리자 roster 확정: `p01`-`p10` pseudonymous refs, rater availability, outcome context 여부를 private working copy에 기록
- [WG-2/P2] 설문 전달 자동화 후보 검토: 필요 시 email/SMS/Kakao/Slack 발송, bulk dispatch, delivery receipt tracking을 별도 스펙으로 분리
- [WG-2/P1] public intake 운영 유지점검: pilot 초대 전후 Supabase `ACTIVE_HEALTHY`, Vercel public route, Edge Function JWT-free resolve 상태 재확인
- [AEB/P1] 설문 v1.1 설계 리뷰 계속: public intake에는 표시용 `prompt_text`/해석 주의문을 반영했으나, `weight`/`score_direction`은 운영 점수에 연결하지 않고 기존 9문항 호환성 검토 유지
- [AEB/P1] v1.2 content validity review 실행: 템플릿을 리뷰어별로 복제해 최소 2명 이상 점수 수집, candidate summary 작성, accepted/revised/rejected snapshot 생성
- [AEB/P1] AI pre-review 실행 준비: protocol v1 기준으로 실행 방식 선택, selected persona 기록 방식 결정, 27개 문항 5-role synthetic review 실행 준비
- [AEB/P1] `team_contribution_balance` 리뷰 실행: mapping/rating template을 리뷰어별로 복제해 최소 2명 이상 독립 검토, disagreement/high-risk 항목 summary 작성
- [AEB/AX/P1] AX capability model 리뷰 실행: capability key, crosswalk, 리포트 문구, organization AX maturity context를 human/domain reviewer 관점에서 검토
- [AEB/AX/P1] AX item bank v1.3 후보 문항 작성. 현재 public intake AX self-observation은 scoring이 아니라 검증 데이터 수집용으로 유지
- [AEB/AX/P1] AX behavior rating/outcome schema 리뷰 템플릿 작성 및 최소 2명 human/domain review 실행
- [AEB/P1] accepted item bank snapshot 작성: content validity 통과 문항과 수정 필요 문항을 별도 버전으로 고정
- [WG-3/P1] 분석 지표 보수화: `psychological_safety_proxy` 명칭/해석을 검토하고 실제 심리적 안전감으로 오인되지 않게 문서/UI 문구 조정
- [Product/P1] 검증 데이터 수집 스펙: 팀 구성 추천 수용/거절, 프로젝트 outcome, 리더 사후 평가, 경고 과탐지/미탐지 로그 모델 설계
- [AEB/P1] team-local calibration 스펙 리뷰: `team_calibration_profiles`, `team_calibration_samples`, `team_qualitative_ratings` 초안 및 표본 수별 보정 적용 규칙 검토
- [운영/P0] Phase B 병렬 트랙 실작업 착수(Policy API/UI 구현, Release 법무 확정, WG-4 설정 적용, Integrator 통합)
- [x] [Release/P1] `LICENSE` 최종 라이선스 유형 확정 → Apache-2.0 (2026-12-11)
- [WG-4/P2] 협업/배포 전환 시점에 GitHub Branch Protection(`QA Gate`) 적용 + 검증 로그 기록

## done (2026-01-30~2026-03-03)
- [운영/P0] 프로젝트 완성 UAT 자동 실행 1차: `qa:smoke` PASS + Ops 분석/후보 생성 스크립트 재실행 + 실행 리포트 작성 (`docs/reports/project-complete-uat-execution-2026-03-03.md`, `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-03.json`, `docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-03.json`)
- [운영/P0] 프로젝트 완성 UAT 체크리스트(역할별 + E2E + Go/No-Go 기준) 작성 및 문서 연결 (`docs/plans/project-complete-uat-checklist-2026-03-03.md`, `README.md`)
- [운영/P0] 프로젝트 완성 시 역할별 사용자 여정(일반/등록자/관리자/운영) 문서화 및 통합 시나리오 정리 (`docs/reports/project-complete-user-journey-2026-03-03.md`, `README.md`)
- [WG-3/P1] conservative 기준 v1.2 SQL 드래프트 작성(미적용): 경고/인사이트 임계값 37/73/27 및 `report_version=v1.2-rc-conservative` 반영 초안 (`docs/specs/team-synergy-report-v1-2-conservative-draft-2026-03-03.sql`)
- [WG-3/P1] 권고안 기반 v1.2 후보 자동생성(비파괴): 보수/공격 임계값 프로파일 + SQL 타깃 프리뷰 JSON 생성 스크립트 추가 (`scripts/ops/generate-team-synergy-v12-candidates.mjs`, `docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-02.json`)
- [WG-3/P1] v1.2 안전 변경 기반 추가: 비파괴 분석 스크립트(`analyze-team-synergy-feedback-log.mjs`)로 운영 피드백 로그에서 권고안 JSON 생성, 적용 단계 분리 (`scripts/ops/analyze-team-synergy-feedback-log.mjs`, `docs/plans/wg3-v12-safe-change-plan-2026-03-02.md`, `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json`)
- [WG-3/P1] v1.2 준비 기준 고정: 피드백 로그(최근 30건) 기반 튜닝 권고 산출(표본수/카테고리 비율/과탐지·미탐지 조건) 및 관리자 콘솔 표시 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 피드백 로그 루프 추가: 팀 시너지 JSON 내보내기 시 피드백 로그를 로컬에 누적하고 최근 로그 조회/로그 JSON 내보내기/초기화 지원 + `qa:smoke` PASS (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 피드백 수집 보강: 팀 시너지 내보내기 전에 카테고리/메모 입력을 받아 `operator_feedback` 메타로 JSON에 기록 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 콘솔 팀 시너지 리포트 미세조정: 경고 지표 라벨/현재값 표시, high/medium 요약 카운트 노출, JSON export summary 메타 추가 + `qa:smoke` PASS (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [운영/P0] `schema_migration_log` 테이블 정의를 SQL 스펙으로 분리하고 `qa:ensure-db` 자동 적용 대상에 포함 (`docs/specs/schema-migration-log-update-2026-03-01.sql`, `scripts/smoke/ensure-pre-user-schema.mjs`, `scripts/smoke/README.md`)
- [운영/P0] DB schema ensure 자동화 확장: 다중 SQL 자동 적용 + 적용 이력(`schema_migration_log`) + `qa:ensure-db` 명령 도입, `qa:rls`/`qa:smoke` PASS (`scripts/smoke/ensure-pre-user-schema.mjs`, `demo/package.json`, `scripts/smoke/README.md`, `.github/workflows/qa-gate.yml`)
- [WG-3/P1] 팀 시너지 리포트 운영 고정 v1.1 반영: `metric_key` 정합화(`avg_y`), `report_version v1.1`, 운영 콘솔 JSON export 메타 포맷 개선 + `qa:admin`/`qa:smoke` PASS (`docs/specs/team-synergy-report-update-2026-02-28.sql`, `docs/specs/team-synergy-metrics.md`, `demo/src/SynergyLabDashboard.jsx`)
- [WG-2/P1] 비계정 대상 데이터 등록 모델(v1) 운영 콘솔 반영 완료: pre-user 조회/생성/계정매핑/매핑이력 UI + API 메서드 + `qa:admin`/`qa:smoke` 통과 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `scripts/smoke/admin-console-smoke.mjs`)
- [WG-2/P1] 등록자/관리자/일반 사용자 pre-user 권한 경계 스모크 자동화 확장 (`map_pre_user_to_account` 매핑/매핑 후 수정 차단/이력 접근 경계) + `qa:rls`/`qa:smoke` PASS (`scripts/smoke/rls-smoke.mjs`)
- [WG-3/P1] `team-synergy-report-update-2026-02-28.sql` Supabase 적용 완료 + 실환경 기준 `qa:admin`/`qa:smoke` 통과 확인
- [WG-3/P1] 관리자 스모크(`qa:admin`)에 팀 시너지 리포트 조회/재계산/이력 검증 경로 확장 (`scripts/smoke/admin-console-smoke.mjs`)
- [WG-3/P1] 팀 시너지 리포트 v1 구현 1차 완료: DB/RPC 스펙 SQL + API client + 운영 콘솔 리포트 조회/재계산/JSON 내보내기 UI 반영 (`docs/specs/team-synergy-report-update-2026-02-28.sql`, `demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`, `docs/specs/api-contract-v0.md`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 팀 시너지 리포트 v1 완료 계획 수립 (`docs/plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`)
- [성능/P2] Vite manual chunk 전략으로 번들 크기 경고 해소(모든 청크 < 500 kB) 및 `qa:smoke` 재검증 PASS (`demo/vite.config.js`)
- [정책/P1] `display_mode` 클라이언트 조회를 RPC 단일 경로로 전환(legacy `matrix_scores` fallback 제거) (`demo/src/api/apiClient.js`)
- [정책/P1] 운영 점수(`matrix_scores`) 동기화 전략 확정: 관리자 RPC `sync_matrix_scores_from_display` 추가 + fallback 제거 조건 정의 (`docs/specs/matrix-score-sync-update-2026-02-27.sql`, `docs/specs/evaluation-input-policy.md`, `docs/specs/api-contract-v0.md`)
- [운영/P0] 1인 개발(worktree 기반) 운영 정책에 맞춰 Branch Protection을 조건부 항목으로 조정(지금은 수동 `qa:smoke` 게이트 유지)
- [정책/P1] `display_mode` 모드별 실제 점수 집계 1차 구현(`weighted_mix` 60/40, `manager_only` 소스 우선, 최신 source 레코드 기반 산출 + 운영점수 fallback) (`docs/specs/display-mode-aggregation-update-2026-02-27.sql`)
- [정책/P1] `display_mode` 서버측 조회 경로 1차 구현: `normalize_matrix_display_mode`/`get_matrix_view` SQL 추가 + API 클라이언트 RPC 우선 조회/레거시 fallback 연결 (`docs/specs/display-mode-update-2026-02-27.sql`, `demo/src/api/apiClient.js`)
- [정책/P1] `display_mode` UI/API 클라이언트 훅 반영(권한 기반 모드 제한 + 요청 헤더 전달) 및 QA 스모크 통과 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `docs/specs/api-contract-v0.md`)
- [운영/P0] Phase B 문서 반영 이후 통합 게이트 재검증 PASS (`npm --prefix demo run qa:smoke`)
- [운영/P0] Phase B 문서 트랙 완료: 평가 입력/표시 정책 v1.0 확정 + Release 메타 문서 + 브랜치 보호 적용 가이드 + 공통 문서 동기화 (`docs/specs/evaluation-input-policy.md`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `docs/plans/branch-protection-qa-gate-guide-2026-02-27.md`, `README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md`)
- [운영/P0] pre-user 스키마 적용 후 게이트 재검증 통과: `qa:rls` PASS, `qa:smoke` PASS, Go/No-Go 재판정 `Go` (`docs/reports/qa-report-2026-02-26.md`, `docs/reports/multi-agent-decision-2026-02-26.md`)
- [WG-2/P1] pre-user 스키마 자동 적용 스크립트 DB 연결 해석 강화 (`SUPABASE_DB_URL`/`DATABASE_URL`/`SUPABASE_DATABASE_URL` + `SUPABASE_DB_PASSWORD` 기반 URL 조합) 및 CI/env 문서 동기화 (`scripts/smoke/ensure-pre-user-schema.mjs`, `.github/workflows/qa-gate.yml`, `scripts/smoke/.env.example`, `scripts/smoke/README.md`)
- [운영/P0] Phase A 실행 결과 기록: `qa:rls`/`qa:smoke` 실패 원인(DB URL 미설정) 문서화 및 No-Go 재판정 반영 (`docs/reports/qa-report-2026-02-26.md`, `docs/reports/multi-agent-decision-2026-02-26.md`)
- [WG-0/P0] 보조 스모크 단독 검증 완료: `qa:admin`, `node scripts/smoke/rls-smoke.mjs` PASS 확인(블로커 범위가 pre-user 자동 적용 단계임을 재확인)
- [운영/P0] 다음 세션 실행계획/핸드오프/시작 프롬프트 문서 생성 (`docs/plans/next-session-execution-plan-2026-02-26.md`, `docs/reports/next-session-handoff-2026-02-26.md`, `docs/reports/next-session-prompt-2026-02-26.md`)
- [WG-4/P2] GitHub Actions QA Gate 초안 반영 (PR/push + fast QA + smoke QA) (`.github/workflows/qa-gate.yml`)
- [WG-2/P1] pre-user 스키마 자동 점검/적용 스크립트 추가 (`scripts/smoke/ensure-pre-user-schema.mjs`, `demo/package.json`)
- [WG-3/P1] 팀 시너지 리포트 v1 산출물 템플릿/경고 규칙/운영 콘솔 연계 범위 정의 (`docs/specs/team-synergy-metrics.md`)
- [운영/P0] 멀티에이전트 Go/No-Go 1차 판정 기록 완료 (`docs/reports/multi-agent-decision-2026-02-26.md`, 결과: No-Go)
- [운영/P0] 멀티에이전트 Go/No-Go 규칙/체크리스트 수립 (`docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`, `.agent/agent.md`, `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- 다음 세션 안전 재개용 핸드오프 문서 작성 (`docs/reports/next-session-handoff-2026-02-25.md`)
- 워크트리 안전 운영 규칙/시작·종료 절차를 런북에 고정 (`docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- `int-member-card` 통합 브랜치 작업을 `main`에 병합하고 통합 QA 통과 (`npm --prefix demo run qa:smoke`, 2026-02-25)
- [WG-0/P0] QA 명령 표준화 + admin 콘솔 스모크 자동화 추가 (`demo/package.json`, `scripts/smoke/admin-console-smoke.mjs`)
- [WG-1/P0] 관리자 UI 고도화 1차(검색/필터, 위험 액션 확인, 로딩 가드, 오류 UX 개선)
- [WG-2/P1] 멤버 카드 기반 스키마/권한/RPC/API 스캐폴드 반영 (`docs/specs/member-card-*`, `demo/src/api/apiClient.js`)
- 병렬 개발용 worktree/브랜치 초기화 + 런북 작성 (`.worktrees/*`, `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- 등록자 계정 생성/관리자 비계정 데이터 등록 요구 검토 리포트 작성 (`docs/reports/review-registration-admin-data-entry-2026-02-24.md`)
- 우선순위 작업 그룹 기반 자동화 실행 계획 수립 (`docs/plans/automation-execution-plan-2026-02-24.md`)
- 세션 QA 실행 및 결과 문서화 (`docs/reports/qa-report-2026-02-24.md`)
- 데모 프리뷰 HTTP 200 스모크 재확인 (2026-02-24)
- `demo` 테스트 스크립트 부재 확인 및 자동화 갭 기록 (2026-02-24)
- 관리자 운영 콘솔 기초 화면 추가(사용자 관리, 팀 운영, 감사 로그 조회, 2026-02-23)
- Supabase SQL 업데이트 적용 완료(보정/승인 RPC + RLS)
- 관리자 보정/승인 흐름 정의 및 최소 구현
- 팀 시너지 지표 계산 로직(가중치/정규화) 정의 및 연동
- 회귀 테스트 실행 기록 작성(미실행/블로커)
- RLS 스모크 자동 테스트 통과(override/approve/source=manager, 2026-02-23)
- 데모 UI 기본 스모크 통과(build + preview HTTP 200, 2026-02-23)
- 설문/스킬 입력 → 저장 → 표시 스모크 통과
- Supabase Auth 로그인 연동 및 RLS 본인 쓰기 허용
- LLM 설문 문항 생성 프레임워크/시드/매핑 템플릿 정리
