# ROADMAP

이 로드맵은 `docs/plans/mvp-roadmap.md`와 통합 개념서(`docs/concepts/skill-trait-synergy.md`)를 기준으로 정리된 MVP 단계 계획입니다.

## MVP Phase Plan

### Phase 1: 데이터 모델 & 백엔드 기반
- 백엔드 선정: Supabase(클라우드) 우선
- 스키마 정의: Users, Teams, Team_Members, Trait_Surveys/Questions/Responses, Skill_Assessments/Items, Matrix_Scores/History, Team_Synergy_Scores/History, Admin_Audit_Log
- API 계약 v0 정의 (사용자/설문/스킬/매트릭스/팀 시너지/감사 로그)
- RLS/권한 정책 초안

**산출물**
- `docs/specs/data-model.md`
- `docs/specs/api-contract-v0.md`
- Supabase 프로젝트(클라우드)

### Phase 2: 입력 시스템 (설문 + 스킬)
- Y축 설문 UI 및 응답 저장
- X축 스킬 입력 UI 및 저장
- 관리자 보정/승인 흐름
- LLM 설문 문항 생성 프레임워크

**산출물**
- 설문/스킬 입력 화면
- 점수 계산/정규화 로직
- `docs/specs/survey-llm-framework.md`
- `docs/specs/survey-ui-map-template.json`

### Phase 3: 시각화 대시보드
- 매트릭스(산점도) 렌더링
- 사용자 선택 시 레이더 차트
- 팀 구성 시너지 지표 표시(분면 균형/역할 분포/성향 분산)

**산출물**
- 대시보드 연결(/matrix)
- 팀 시너지 계산 결과 표시

### Phase 4: 관리자 & 팀 운영
- 관리자 UI (CRUD, 감사 로그)
- 팀 시나리오 저장/비교
- 시너지 리포트(초기 버전)

**산출물**
- `/admin` 운영 콘솔
- 팀 시너지 분석 리포트

### Algorithm Evidence Baseline (AEB): 알고리즘/이론/검증 베이스라인
- 설문/점수화/팀 기준선/검증 절차를 일반 기능 개발과 분리해 제품의 과학적 베이스라인으로 관리
- Theory Model, Measurement Model, Team Calibration Model, Validation Model 4개 축으로 산출물 분리
- 검증되지 않은 알고리즘은 운영 `matrix_scores`에 자동 반영하지 않고 advisory/staging 경로에만 둠

**산출물**
- `docs/plans/algorithm-evidence-baseline-2026-04-21.md`
- `docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`
- `docs/specs/algorithm-evidence-measurement-model-v1.md`
- `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- `docs/specs/algorithm-evidence-item-review-log-v1.md`
- `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`
- `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`
- `docs/specs/team-contribution-balance-model-v1.md`
- `docs/specs/team-contribution-balance-mapping-v1.md`
- `docs/specs/team-contribution-behavior-rating-scale-v1.md`
- `docs/specs/ax-capability-model-v1.md`
- `docs/specs/ax-capability-team-contribution-crosswalk-v1.md`
- `docs/specs/ax-behavior-rating-scale-v1.md`
- `docs/specs/ax-validation-outcome-schema-v1.md`
- `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`
- `docs/plans/closed-human-pilot-prep-2026-05-03.md`
- `docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`
- `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`
- `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`
- `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`
- `docs/reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md`
- `docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`
- `docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`
- `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`
- `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`
- `docs/reviews/ax-organization-fit-review-2026-04-26.md`
- `docs/reviews/ax-capability-theory-background-review-2026-04-26.md`
- `docs/reviews/ax-evidence-peer-review-2026-04-28.md`
- `docs/reviews/survey-theory-scoring-review-2026-04-21.md`
- `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv`
- `docs/reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv`
- `docs/reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv`
- `docs/reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv`

### FDE Role Deployment Application
- FDE는 AEB/AX 위에 올라가는 프로젝트 맥락 기반 역할 배치 advisory layer로 관리
- 프로젝트 유형 분류(Type A~F), 역할 적합도 관찰, 팀 역할 공백 검토를 운영 `matrix_scores`와 분리
- 첫 적용 단위는 public intake 문항 확장이 아니라 관리자/PM용 project classification + role deployment review
- 검증 전에는 채용/보상/성과평가/자동 역할 선별에 사용하지 않음

**산출물**
- `docs/concepts/fde-role-model-synergylab-v1.md`
- `docs/specs/fde-role-fit-assessment-framework-v1.md`
- `docs/specs/project-role-deployment-matrix-v1.md`
- `docs/specs/project-type-classification-checklist-v1.md`
- `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`
- `docs/plans/fde-adoption-roadmap-v1.md`
- `docs/plans/fde-project-application-analysis-2026-05-18.md`
- `docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`
- `docs/reviews/fde-role-deployment-review-packet-v1-2026-05-18.md`
- `docs/reviews/fde-project-classification-template-v1-2026-05-18.csv`
- `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`
- `docs/reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv`
- `docs/reviews/fde-project-classification-review-v1-2026-05-18.csv`
- `docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`

## Status (2026-12-30, 대시보드 분해 3차)
- OSS/코드 구조: 입력 탭과 로그인 상태를 컴포넌트 5개와 훅 3개(`useAuthSession`, `useSelfAssessment`, `useMatrixReview`)로 분리했다. `SynergyLabDashboard.jsx`는 약 2,320줄이다. 로그아웃·계정 전환 시 입력 탭의 이전 사용자 입력과 제출 결과도 비운다. 다음은 운영 콘솔 패널이다.

## Status (2026-12-22, 대시보드 분해 2차)
- OSS/코드 구조: 대시보드 탭(매트릭스, 상세, 팀 시뮬레이터)을 컴포넌트 4개와 훅 2개(`useMatrix`, `useTeamSimulator`)로 분리했다. `SynergyLabDashboard.jsx`는 3,587줄에서 약 2,960줄로 줄었다. 로그아웃·계정 전환 시 이전 사용자의 팀 구성이 화면에 남던 문제도 고쳤다. 다음은 입력 탭, 그다음 운영 콘솔 패널이다.

## Status (2026-12-16, 대시보드 분해 1차)
- OSS/코드 구조: 4천 줄 대시보드 분해 시작. 순수 로직 3개 모듈을 `demo/src/lib/`로, 화면 조각 3개를 `demo/src/components/`로 옮기고 단위 테스트 24건을 추가했다(동작 변경 없음). 다음은 탭별 컴포넌트와 훅 분리다.

## Status (2026-12-16, 데모 시드)
- OSS/설치: 로컬 스택용 샘플 데이터 `local:seed-demo` 추가. 가상의 샘플 인원 10명("(샘플)" 표시)과 샘플 팀 2개(균형/쏠림)가 생기고 시너지 리포트도 계산되므로, 새 설치본에서도 매트릭스·레이더·팀 리포트·경고를 바로 볼 수 있다. 로컬 전용이고 `--remove`로 지운다. 백엔드 없는 데모 모드는 대시보드 분해 뒤로 미룬다.

## Status (2026-12-16)
- OSS/CI: CI 스모크를 러너 안에서 띄운 로컬 Supabase 스택 기반으로 전환했다. 시크릿 없이 `qa:rls`/`qa:admin`/`qa:public-intake`/`qa:account-access`를 실행하므로 포크 PR도 전체 검증되고, 두 Edge Function이 처음으로 CI에 들어갔다. CI는 더 이상 운영 파일럿 DB에 접속하지 않는다. 운영 배포 전 파일럿 대상 `qa:smoke`는 메인테이너가 수동으로 실행한다.

## Status (2026-12-10)
- OSS/설치: 로컬 설치 경로 추가 — `npx supabase start`가 `docs/specs` 적용 SQL에서 생성한 `supabase/migrations/` 15개로 전체 DB를 만들고, `local:bootstrap`이 로컬 관리자/매니저/일반 계정과 env를 준비한다. 첫 관리자 지정 스크립트(`set-app-role.mjs`) 추가. 로컬 스택에서 RLS/관리자/공개 설문/계정 접근 스모크 전부 PASS. `account-access` 운영 배포 시 `ACCOUNT_ACCESS_REDIRECT_ORIGINS` 설정이 필수가 됐다.

## Status (2026-12-07)
- WG-2: 계정이 필요한 사람(관리자/매니저/등록 회원)을 위해 이메일 인증 기반 계정 접근을 구현했다. 관리자가 허용한 이메일만 인증 메일(초대/비밀번호 재설정)을 받을 수 있고(Edge Function `account-access` + `signup_allowlist`), 로그인 화면에서 인증 링크로 돌아오면 비밀번호를 정한다. 허용 여부는 응답으로 노출되지 않고 이메일별 60초 쿨다운이 있으며 새 계정은 항상 `user`다. 비회원 가명 설문은 계정이 필요 없는 초대 링크 방식 그대로다. **코드는 브랜치에 있고 DB/Auth 설정/함수/프론트 배포는 미적용** — Supabase 프로젝트가 8월 이후 비활성으로 정지되어 복구가 먼저 필요하다 (`docs/plans/account-access-rollout-2026-12-07.md`).

## Status (2026-08-10)
- WG-2: 관리자 대시보드 "입력" 탭이 하드코딩된 옛 문항 텍스트(`SURVEY_QUESTIONS`, 2026-01-29 최초 구현 당시 짧은 문구)를 쓰고 있어 공개 참여 설문(`prompt_text` 반영, 2026-04-06)과 표시 문장이 달랐던 문제를 근본 수정. `trait_questions`를 로그인 사용자 권한으로 DB에서 직접 조회하도록 전환하고 표시/채점 로직을 순수 모듈로 분리(`demo/src/lib/traitSurveyQuestions.js`). RLS 변경 없이 기존 정책으로 충분함을 확인, `qa:fast`(42 tests)/`qa:rls`/`qa:admin` PASS. "(X축)"/"(Y축)" 헤더 표기도 제거. 레포 루트에 방치돼있던 미사용 mock `SynergyLabDashboard.jsx`(258줄, 초기 커밋 이후 미수정)도 함께 제거.
- 감사 후속: `docs/reports/final-session-audit-2026-07-13.md`의 L-3(SECURITY.md 연락처)와 data-model.md 8테이블 미문서화 항목을 해소하고 감사 리포트 자체의 추적 상태도 갱신. M-3(legacy JWT)는 legacy API 키 프로젝트 단위 disable까지 추가 진전(완전 무효화는 선택적 후속으로 유지).
- 운영: 2026-07-13~08-10 사이 저장소가 짧게 GitHub Public으로 전환된 적이 있었음(Vercel Git 연동 시도 과정) — gitleaks 전체 이력 재스캔으로 실제 키/토큰 유출은 없음을 확인 후 다시 Private로 전환. Vercel GitHub App 연동은 완료되어 이후 `main` push 시 자동 배포되며, Root Directory는 `demo`로 설정됨.

## Status (2026-07-10, 세션 갱신)
- Internal Beta: D0 운영자 점검 4개 블로커(로컬 Supabase env, 노출된 service_role 키, GitHub Actions secrets 미등록, Vercel 배포 stale) 전부 해소. 참가자 6명(`selim1`~`selim6`) 생성 및 초대 링크 발급 완료, D1(제출 수집) 진입 가능 상태. Vercel 프로젝트가 GitHub Git 연동이 없어 `main` push 자동 배포가 동작한 적이 없었다는 것을 확인했고, 지금은 `vercel deploy --prod` 수동 트리거로 최신 코드가 반영된 상태다 — 자동 배포가 필요하면 별도로 Git 연동을 구성해야 한다.
- 보안: 세션 로그에 평문 노출됐던 `SUPABASE_SERVICE_ROLE_KEY`를 새 secret 타입 키로 교체하고 legacy API 키를 프로젝트 단위로 비활성화했다. `qa:public-intake`/`qa:smoke` 재검증으로 회귀 없음을 확인했다.

## Status (2026-07-10)
- AEB: AI synthetic pre-review 1차 실행 완료(protocol v1, 5-persona × 27문항 = 135건). human review 우선 확인 대상을 27→9개로 축소했고, legacy 문항의 중립성 리스크(자동화/유연성 anchor의 사회적 바람직성)가 패널 공통 지적으로 드러남. AI 결과는 우선순위 안내용이며 human content validity를 대체하지 않음 (`docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`).
- WG-3: 임계값 민감도 합성 시뮬레이터 추가. 합성 팀 1000개 기준 경고 발화율 baseline 64% / conservative(delta3) 58% / aggressive(delta5) 73% — v1.2 후보 검토의 공학적 참고 자료 (`scripts/ops/simulate-team-synergy-thresholds.mjs`).

## Status (2026-07-09)
- 평가: 서비스 종합 평가(이론/성능/하네스/발전형 루프)를 완료하고 P0~P2 개선 우선순위를 고정했다. 결론은 "검증 인프라는 성숙, 실제 인간 데이터는 0건, 게이트 `no_go`"이며 최우선 과제는 검증 실행 그 자체다 (`service-comprehensive-evaluation-2026-07-09.md`).
- AEB: 이론 문서 정합화 완료. 개념서 Y축을 "Big 5/HEXACO 참고 배경 + 자체 업무 선호 지표"로 재규정하고, `psychological_safety_proxy`는 UI/문서 표기를 `성향 응집(추정)`으로 보수화했다. JSON/DB 키는 v1.1 호환 유지, `trait_cohesion_proxy` 개명은 v1.2 스키마 변경 시 적용한다 (`docs/concepts/skill-trait-synergy.md`, `docs/specs/team-synergy-metrics.md`).
- WG-3: 팀 시너지 산식을 대시보드에서 순수 모듈로 분리하고(`demo/src/lib/teamSynergyMetrics.js`) 유닛 테스트를 추가했다. 지표 라벨/임계값/가중치가 이 모듈로 단일화되었고 `computeTeamSynergy`는 thresholds/weights 옵션 주입을 지원한다.
- WG-3: 발전형 루프 마무리 단계로 임계값 변경 적용 전/후 튜닝 권고 리포트를 비교하는 비파괴 판정 스크립트(`improved`/`regressed`/`unchanged`/`insufficient_data`)를 추가했다 (`scripts/ops/compare-team-synergy-tuning-windows.mjs`).
- WG-4: CI 강화. smoke secret 게이팅을 job-level `if`의 secrets 참조(워크플로 검증 오류 유발)에서 `check-secrets` output 방식으로 수정했고, smoke skip을 push/dispatch에서 명시적 실패로 처리하는 `smoke-guard`, gitleaks CLI 기반 `secret-scan`, FDE 게이트 `--fail-on-no-go` 수동 `Release Gate` 워크플로를 추가했다 (`.github/workflows/qa-gate.yml`, `.github/workflows/release-gate.yml`).
- WG-3 후속: 경고 임계값이 클라이언트 모듈/`generate-team-synergy-v12-candidates.mjs` BASELINE/적용 SQL RPC 3곳에 사본으로 존재한다. 튜닝 적용 시 3곳 동기화가 필요하며, 단일 소스 통합은 v1.2 작업으로 남긴다.

## Status (2026-05-19)
- Internal Beta: 다음 목표를 `internal_beta_01_2026_07`로 고정했다. 이 실행은 내부 구성원 5-10명 대상 evidence-collection beta이며 public release, HR/성과평가, 자동 역할 배정, 추천 정확도 검증 완료가 아니다. D0-D5 실행계획, entry gate, No-Go, private/committed evidence 경계를 별도 계획으로 정리했다 (`docs/plans/internal-beta-test-01-2026-06-30.md`).
- FDE/Internal MVP: 내부 구성원 대상 MVP에서 역할 추천을 "신뢰 가능한 advisory"로 올리기 위한 최소 gate를 추가했다. 이 gate는 reviewer A/B project classification, misuse-risk feedback, closed pilot role-fit observation을 자동 요약해 `no_go`/`conditional_internal_advisory`/`go_internal_advisory`로 판정하며, 현재 blank reviewer data 기준 report는 `no_go`이다. public release/HR/자동 배정/운영 `matrix_scores`와는 계속 분리한다 (`docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`, `scripts/ops/summarize-fde-review-gate.mjs`, `docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`).
- WG-2: public intake와 일반 사용자 제출 완료 화면의 문구를 보수화해 결과를 `검토용 응답 경향/staging preview`로 표시하고, 운영 점수/자동 판단/역할 적합 판정이 아님을 명시했다 (`demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`).
- FDE: 관리자 콘솔 실제 팀 관리 패널에 `project classification + role deployment advisory` runtime v0을 추가. 6개 프로젝트 축과 선택 팀의 역할 신호로 Type A-F, 필수/보강 역할, 역할 공백을 preview-only로 보여주며 DB 저장, public intake 확장, participant-facing FDE 라벨, 자동 역할 배정, 운영 `matrix_scores` 동기화는 계속 금지 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/lib/fdeRoleAdvisory.js`, `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`).
- FDE: L1 human/domain review 실행 준비를 위해 reviewer A/B용 프로젝트 분류 CSV, misuse-risk CSV, closed human pilot reviewer-only role-fit observation working copy, review summary template을 작성. 실제 reviewer 판단값은 아직 미수집이며, 작성 파일은 독립 리뷰 입력용이다 (`docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`, `docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv`, `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`, `docs/reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md`).
- FDE: 역할 정의/평가 프레임/프로젝트 배치 매트릭스 문서를 현재 SynergyLab 구조에 적용하기 위한 분석을 완료. 결론은 `project classification + role deployment advisory`부터 문서/파일럿으로 시작하고, public intake 확장과 운영 점수 반영은 보류 (`docs/plans/fde-project-application-analysis-2026-05-18.md`).
- FDE: human/domain review packet과 프로젝트 유형 분류, 역할 적합도 관찰, 오용 리스크 피드백 CSV 템플릿을 작성. FDE-L1 exit criteria는 최소 2명 리뷰어, 3~5개 프로젝트 수동 분류, `not_observed`/confidence/source 분리, high/critical misuse-risk 제거로 정의 (`docs/reviews/fde-role-deployment-review-packet-v1-2026-05-18.md`).
- FDE: 저장소 기준 현재/예정 워크스트림 5개를 Type A~F로 1차 수동 분류. Public intake 운영은 Type B, AEB 문항 리뷰는 Type F, closed human pilot/FDE role deployment/admin advisory prototype은 Type E 중심으로 분류했고, runtime prototype은 FDE-L1 review summary 전까지 보류로 판정 (`docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`).
- FDE/Pilot: closed human pilot 결과 수집과 FDE role-fit 관찰은 `분리 수집 조건부 결합`으로 결정. FDE 관찰은 reviewer-only worksheet에만 기록하고 participant-facing 결과, public intake 문항, 운영 `matrix_scores`, 자동 역할 판정에는 연결하지 않음 (`docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`).
- Phase 1: 스키마/권한/기본 백엔드 기반 구축 완료 + 멤버 카드/Pre-user 확장 SQL 적용 완료.
- Phase 2: 설문/스킬 입력 → 저장 → 표시 스모크 통과, 관리자 보정/승인 흐름은 운영 콘솔/스모크까지 1차 연계 완료.
- Phase 2 확장 설계: 실제 대상자 비회원 self 입력을 위한 public intake 설계안 추가(`pre_user + public invite token + staging write + admin review`) (`docs/specs/public-intake-survey.md`).
- WG-2: public intake Step 1 additive SQL/RPC 스캐폴드 추가(`public_intake_invites`, `public_intake_submissions`, summary RPC, source 보존형 `map_pre_user_to_account`) 및 DB ensure 자동 적용 목록 반영 (`docs/specs/public-intake-update-2026-04-06.sql`, `scripts/smoke/ensure-pre-user-schema.mjs`).
- WG-2: public intake 마무리 완료. 앱 공개 설문 페이지(`/public/intake/{token}`) + Edge Function submit 연동 + respondent name 저장 + `prompt_text` 문항 본문/AEB 표시 메타데이터 + 최근 제출 raw detail 조회를 기존 staging/admin review 흐름 위에 최소 변경으로 고정 (`demo/src/PublicIntakePage.jsx`, `supabase/functions/public-intake/index.ts`, `demo/src/SynergyLabDashboard.jsx`, `docs/specs/public-intake-update-2026-04-06.sql`).
- WG-2: 관리자 스모크/공개 설문 스모크를 respondent name + recent submission detail 검증까지 확장 (`scripts/smoke/admin-console-smoke.mjs`, `scripts/smoke/public-intake-smoke.mjs`).
- AEB/AX: public intake에 AX self-observation staging payload를 추가. 결과는 `public_intake_submissions.ax_observations`에만 저장하고 관리자 상세에서 원문을 확인하며 운영 `matrix_scores`에는 자동 반영하지 않음 (`demo/src/PublicIntakePage.jsx`, `supabase/functions/public-intake/index.ts`, `docs/specs/public-intake-update-2026-04-06.sql`).
- Phase 3: 매트릭스/레이더/팀 시뮬레이터 UI와 지표 계산 표시 완료, 팀 시너지 리포트 v1 산출물/경고 규칙 정의 완료(운영 콘솔 렌더링 구현 후속).
- Phase 4: 운영 콘솔 고도화 1차와 QA 게이트(`qa:smoke`) 통합 PASS 상태 확보, Phase B 문서 트랙(Policy/Release/WG-4 Ops) 착수 완료.
- 정책: `display_mode` 서버측 조회 경로 1차(RPC `get_matrix_view` + 모드 정규화 함수) 및 모드별 실산출 집계 1차(`weighted_mix`/`manager_only`) 연결 완료.
- WG-4: Branch Protection은 1인 개발(worktree + 수동 `qa:smoke`) 기준으로 조건부 보류, 협업/배포 전환 시 필수 적용.
- 성능: Vite manual chunk 분할 적용으로 빌드 청크 경고(>500 kB) 해소 완료.
- WG-3: 팀 시너지 리포트 v1 구현 1차(DB/RPC 스펙 + 운영 콘솔 리포트 조회/재계산/JSON 내보내기 UI) 반영 완료. 실환경 SQL 적용/검증 후 운영 고정 예정.
- WG-3: 팀 시너지 리포트 v1 SQL을 Supabase에 적용했고, 확장된 `qa:admin`/`qa:smoke`까지 PASS 확인.
- WG-2: `qa:rls`에 pre-user 권한 경계(일반/등록자/관리자) + `map_pre_user_to_account` 경로를 추가 검증했고 `qa:rls`/`qa:smoke` PASS 확인.
- WG-2: 운영 콘솔에 pre-user 스테이징 패널(조회/생성/계정매핑/매핑이력) 반영, `qa:admin`/`qa:smoke` PASS로 회귀 없음 확인.
- WG-3: 팀 시너지 리포트 운영 고정 v1.1(경고 `metric_key` 정합화 + JSON export 메타 포맷 개선) 반영, `qa:admin`/`qa:smoke` PASS 확인.
- WG-3: 운영 피드백 루프 보강(카테고리/메모 + 누적 로그 조회/내보내기)으로 v1.2 임계값 튜닝 입력 데이터 수집 경로 확보.
- WG-3: v1.2 튜닝 기준(최근 30건, 최소 8건, 카테고리 비율/평균 점수 기반 트리거)을 운영 콘솔/스펙에 고정.
- WG-3: 비파괴 권고안 생성 스크립트로 튜닝 분석 단계와 실제 적용 단계를 분리(안전 변경 파이프라인 구축).
- WG-3: 권고안 JSON을 보수/공격 임계값 후보안으로 변환하는 비파괴 후보 생성 스크립트 및 샘플 산출물 추가.
- WG-3: conservative v1.2 SQL 드래프트를 별도 파일로 작성(미적용)하여 적용 전 리뷰/승인 단계 분리.
- WG-3: `profiles` 기준으로 대시보드(시뮬레이션/조회)와 운영(실제 팀 관리) UX를 분리하고, 운영 팀 불러오기/대시보드 조합 저장 흐름을 1차 연결.
- 운영: `qa:ensure-db`를 통한 DB 스키마 자동 보정(다중 SQL + 적용 로그) 도입, DB URL 미설정 환경은 REST 마커 확인 모드로 안전 동작.
- 운영: `schema_migration_log`를 별도 SQL 스펙으로 분리해 수동/자동 경로 모두에서 동일 정의 사용.
- AEB: 알고리즘/이론/검증 작업을 별도 phase로 분리하고, 설문 v1.1 메타데이터와 team-local calibration/validation 데이터 표면을 미적용 SQL draft로 정의 (`docs/plans/algorithm-evidence-baseline-2026-04-21.md`, `docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`).
- AEB: 측정 모델 v1을 추가해 기존 9문항의 domain/construct mapping, item/domain/overall score, response quality, confidence, team-local calibration 산식을 문서화 (`docs/specs/algorithm-evidence-measurement-model-v1.md`).
- AEB: v1.2 item bank 초안을 추가해 construct별 단일 문항 한계를 보완할 27개 후보 문항과 content validity review 기준을 정의 (`docs/specs/algorithm-evidence-item-bank-v1-2.md`).
- AEB: content validity review packet과 item review log 스펙을 추가해 v1.2 문항은행을 L1 리뷰 가능한 실행 단위로 전환 (`docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`, `docs/specs/algorithm-evidence-item-review-log-v1.md`).
- AEB: 리뷰어별 채점 CSV, candidate summary CSV, pre-review risk notes를 추가해 human review 실행 준비 완료 (`docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`).
- AEB: Nemotron-Personas-Korea의 AI synthetic reviewer 활용 가능성을 검토하고, human review 대체가 아니라 AI-assisted pre-review로 제한하기로 정리 (`docs/reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md`).
- AEB: AI synthetic reviewer protocol v1을 추가해 persona panel, prompt guardrail, JSON/CSV 출력, evidence 제한, 실행 workflow를 정의 (`docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`).
- AEB: Big Five/OCEAN, `big5_chat`, Belbin, Korean persona dataset 결합 가능성을 검토하고 Big Five는 optional external evidence, Belbin은 자체 `team_contribution_balance`로 일반화하는 방향을 정리 (`docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`).
- AEB: Big Five/텍스트추정/AI리뷰/PM평가 등 외부 증빙을 운영 점수와 분리 저장하는 `external_trait_observations` SQL draft와 자체 `team_contribution_balance` 모델 후보를 추가 (`docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`, `docs/specs/team-contribution-balance-model-v1.md`).
- AEB: `team_contribution_balance` contribution key별 AEB item/Big Five 가설/manager rating/outcome mapping과 manager/PM 행동평가 척도 초안 추가 (`docs/specs/team-contribution-balance-mapping-v1.md`, `docs/specs/team-contribution-behavior-rating-scale-v1.md`).
- AEB: `team_contribution_balance` mapping/rating human review packet과 CSV 템플릿을 추가해 contribution model을 L1 리뷰 가능한 실행 단위로 전환 (`docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`, `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`, `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`).
- AEB/AX: AI-native/AX 조직 목적 적합성을 검토하고, AEB 위에 `AX Capability Model`과 `team_contribution_balance` crosswalk를 별도 레이어로 추가 (`docs/reviews/ax-organization-fit-review-2026-04-26.md`, `docs/specs/ax-capability-model-v1.md`, `docs/specs/ax-capability-team-contribution-crosswalk-v1.md`).
- AEB/AX: Human-AI complementarity, human-AI interaction, responsible AI governance, future skills, team-local calibration, testing standards를 AX capability 이론 배경으로 정리 (`docs/reviews/ax-capability-theory-background-review-2026-04-26.md`).
- AEB/AX: peer review 관점에서 AX 이론/측정 베이스라인을 냉정하게 평가하고, construct boundary, self-report 한계, outcome linkage, role opportunity bias를 핵심 리스크로 정리 (`docs/reviews/ax-evidence-peer-review-2026-04-28.md`).
- AEB/AX: manager/PM 관찰 근거 수집을 위한 AX behavior rating scale과 AX validation outcome schema, non-applied SQL draft를 추가해 self-report 이후 검증 데이터 구조를 확정 (`docs/specs/ax-behavior-rating-scale-v1.md`, `docs/specs/ax-validation-outcome-schema-v1.md`, `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`).
- AEB/Pilot: synthetic agent public intake pilot 자동화를 추가해 built-in persona로 공개 링크 발급/제출/관리자 summary-detail 조회를 stress test한다. 이 결과는 알고리즘 정확도 증거가 아니라 human pilot 전 flow/wording 점검으로만 사용한다 (`scripts/smoke/agent-public-intake-pilot.mjs`, `docs/plans/agent-public-intake-pilot-runbook-2026-04-29.md`).
- AEB/Pilot: `qa:agent-pilot`를 8개 built-in persona로 실행해 공개 링크 발급/제출/관리자 summary-detail 경로 PASS를 확인하고, preview/staging 신호가 운영 점수나 확정 적합도로 읽히지 않도록 문구를 보수화했다 (`docs/reports/agent-public-intake-pilot-result-2026-04-29.md`).
- AEB/Pilot: synthetic agent PASS를 5-10명 closed human pilot 준비 자료로 전환하고, self-report/manager rating/outcome note/wording feedback을 분리 수집하는 계획과 CSV 템플릿을 추가했다 (`docs/plans/closed-human-pilot-prep-2026-05-03.md`).
- WG-2/Pilot: closed human pilot 초대 전 배포 상태를 검증할 `qa:public-intake-preflight`를 추가해 SPA rewrite, CORS, JWT 없는 Edge Function resolve를 한 번에 확인한다 (`scripts/smoke/public-intake-deploy-preflight.mjs`).
- AEB/Pilot: 배포 preflight PASS 이후 실제 초대 전 사용할 closed human pilot 실행 런북과 participant briefing, rater instruction, wording feedback prompt를 추가했다 (`docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`).
- WG-2/Pilot: 2026-05-14 기준 `qa:public-intake-preflight`, `qa:public-intake`, `qa:smoke`를 재검증하고, 설문 전달 범위가 자동 발송이 아닌 관리자 링크 발급/복사 후 외부 채널 수동 전달임을 문서화했다 (`docs/reports/survey-deployment-verification-2026-05-14.md`).

## 체크포인트
- 각 Phase 완료 시 `docs/plans/regression-test-plan.md` 기준 회귀 테스트 수행
- 문서 최신화: `README.md`, `ROADMAP.md`, `CHANGELOG.md`
- 퍼블릭 공개는 MVP 게이트 충족 시에만 수행: `docs/plans/public-release-process.md`
- 멀티에이전트 실행 전 `docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`로 Go/No-Go 판정 및 기록

## Next (2026-05-19 우선순위 — 2026-07-13 주석: 아래 첫 항목은 완료됨)
- ~~Internal Beta/P0: D0 readiness 실행~~ → **완료(2026-07-10)**: Supabase env 확보, `qa:public-intake-preflight`/`qa:public-intake`/`qa:smoke` PASS, 참가자 roster는 `p01-p05` 대신 별도 private roster로 확정 (`docs/reports/internal-beta-01-d0-readiness-2026-07-10.md`). 현재 우선순위는 D1 제출 수집.
- FDE/Internal MVP/P0: `node scripts/ops/summarize-fde-review-gate.mjs --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`를 기준으로 reviewer CSV와 role-fit observation 수집 상태를 매일 갱신하고, `conditional_internal_advisory` 이상이 되기 전에는 내부 역할 추천을 데모/검토용으로만 유지
- FDE/P1: reviewer A/B working copy를 실제 human/domain reviewer에게 전달하고 독립 작성값 수집
- FDE/P1: 수집된 reviewer CSV를 `fde-role-deployment-review-summary-template-v1-2026-05-19.md`에 통합해 Type A~F disagreement/high-risk 항목 정리
- FDE/Pilot/P1: closed human pilot 실행 시 `fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`만 reviewer-only로 사용하고 participant-facing output과 계속 분리
- FDE/P2: 관리자 콘솔 runtime v0 결과를 수동 분류/리뷰 결과와 대조 검증. 저장/공개 설문/운영 `matrix_scores` 자동 반영은 Phase FDE-2 회고 전까지 계속 금지
- AEB/Pilot/P1: closed human pilot 실행. `qa:public-intake-preflight` PASS 및 배포 URL(`https://synergylab-demo.vercel.app/public/intake`) 확인 완료 상태에서 synthetic 결과는 validation sample로 쓰지 않고 5-10명 closed human pilot에서 self-report/manager rating/outcome note/wording feedback을 분리 수집한 뒤 completion/confusion/not-observed/misuse-risk 요약 작성 (`docs/reports/public-intake-preflight-report-2026-05-11.md`)
- WG-2/P1: public intake 운영 유지점검: Supabase `ACTIVE_HEALTHY`, Vercel 배포 접근성, Edge Function JWT-free resolve를 pilot 초대 전후로 재확인
- WG-2/P2: 설문 전달 자동화가 필요해질 경우 email/SMS/Kakao/Slack 발송, bulk dispatch, delivery receipt tracking을 public intake와 별도 단계로 설계
- AEB/P1: 설문 v1.1 메타데이터 리뷰 계속: public intake에는 표시용 `prompt_text`/해석 주의문만 반영했고, weight/score_direction은 아직 운영 점수에 연결하지 않음
- AEB/P1: v1.2 content validity review 실행: 최소 2명 리뷰어 독립 채점, 로그 통합, accept/revise/reject/needs_more_review 결정
- AEB/P1: AI pre-review 실행 준비: protocol v1 기준으로 실행 방식 선택, selected persona 기록 방식 결정, 27개 문항 5-role synthetic review 실행 준비
- AEB/P1: `team_contribution_balance` 리뷰 실행: mapping/rating template을 리뷰어별로 복제해 최소 2명 이상 독립 검토
- AEB/AX/P1: AX capability model 리뷰: capability key, team contribution crosswalk, reporting wording, organization AX maturity context 검토
- AEB/AX/P1: AX item bank v1.3 후보 문항 작성. public intake의 AX self-observation은 검증 데이터 수집용 staging 신호로만 유지
- AEB/AX/P1: AX behavior rating scale과 outcome schema를 리뷰어 템플릿/CSV 수집 포맷으로 전환하고 최소 2명 human/domain review 실행
- AEB/P1: accepted item bank snapshot 작성: L1 리뷰 결과를 반영한 운영 미적용 문항은행 버전 고정
- AEB/P1: team-local calibration profile과 validation outcome 수집 스펙을 운영 미적용 상태로 검토
- Product/P1: SaaS 증빙 트랙은 AEB evidence level 기준으로 이론 백서, 파일럿 검증, 추천 정확도, 실무 outcome 수집 체계 준비
- WG-3: 운영 고정 후속(실사용 피드백 수집 및 임계값/문구 미세조정, 필요 시 v1.2)
- WG-2/WG-3 확장(P2): `pre_user` 후보군 직접 팀 시뮬레이션 설계/후속 구현 준비 (`docs/plans/pre-user-team-simulation-plan-2026-03-13.md`)
- WG-4: 협업/배포 전환 시점에 GitHub Branch Protection `QA Gate` required checks 적용 및 검증 기록
- Release: `LICENSE` 라이선스 유형 최종 확정(법무/운영 승인) 및 공개 문구 정제
- 공개: MVP 게이트 충족 전까지 저장소 Private 유지, 충족 시 공개 프로세스 실행
