# 다음 세션 핸드오프 (2026-07-10, 통합본)

이 문서는 2026-07-09~10에 걸쳐 **최소 2개의 서로 다른 세션(모델/컨텍스트가 다름)** 이 같은 워킹 디렉터리에서 동시에 작업한 결과를 하나로 합친 것이다. 두 세션의 원본 초안이 같은 파일 경로(`docs/reports/next-session-handoff-2026-07-10.md`)에 충돌해서 이 통합본으로 대체했다. 다음 세션은 `.agent/agent.md` 세션 동기화 루틴(agent.md → README → ROADMAP/task → CHANGELOG) 후 이 문서를 읽고 시작한다.

## 1) 현재 위치

- `internal_beta_01_2026_07` — D0 운영자 점검 PASS, D1 대기
- 계획: `docs/plans/internal-beta-test-01-2026-06-30.md` (D0-D5)
- D0 결과: `docs/reports/internal-beta-01-d0-readiness-2026-07-10.md` — `qa:public-intake-preflight` / `qa:public-intake` / `qa:smoke` 전부 실환경 PASS(기능 기준). 로컬 Supabase env 블로커 해소.
- FDE reliability gate: **`no_go` 유지** — 베타는 evidence-collection 전용. 역할 추천/advisory 출력을 배치 논의에 사용 금지.

## 2) 현재 git 스냅샷 (2026-07-10 16:40 KST 기준)
- 브랜치: `main`, `origin/main`과 동기화 예정 (이 통합 커밋 push 후 확인)
- 병합된 PR: #1(서비스평가/하니스 개선), #2(AI synthetic pre-review), #3(D0 readiness note)
- 오늘 다수 세션이 거의 동시에 push하면서 `next-session-handoff-2026-07-10.md` 파일명이 두 세션에서 각각 생성되어 충돌 — 이 문서로 통합

## 3) 이번 세션들에서 끝난 것 (통합)

**세션 A (본 대화, Claude Sonnet 5)**
1. Supabase 프로젝트 복구 확인(`wyvjoxxuwykdxrkcbkgg`, 재시작 후 `ACTIVE`)
2. 로컬 자격증명 구성: `demo/.env`, `scripts/smoke/.env` (Management API로 service_role key 조회 + `TEST_USER_*`/`TEST_MANAGER_*` 신규 테스트 계정 생성)
3. QA 게이트 전체 재검증 PASS (`qa:fast`/`qa:rls`/`qa:admin`/`qa:public-intake-preflight`/`qa:smoke`)
4. 내부 베타 참가자 6명 가명 생성: **`selim1`~`selim6`** (`pre_users`, `external_ref=internal_beta_01_2026_07`), 1회용 초대 링크 발급(만료 2026-07-19), 링크는 `.private/internal-beta-01-invites-2026-07-08.csv`에만 저장, 사용자에게 전달 완료
5. `demo/src/PublicIntakePage.jsx` 익명성 UX 수정 (`b692890`): 동의 문구를 "SynergyLab 운영 검토용" → "팀 구성 및 협업 방식 검토를 위한"으로, 이름 입력란을 "이름(안내받은 코드)" + placeholder `selim1`로 변경
6. `.claude/launch.json` 추가 (`ee8991f`)

**세션 B (다른 컨텍스트, co-author Claude Fable 5)**
- 서비스 종합 평가: `service-comprehensive-evaluation-2026-07-09.md` (P0~P2)
- PR #1: 이론 문서 정합화(성향 응집 개명, Big5 표현 보수화), 시너지 산식 순수 모듈 분리(`demo/src/lib/teamSynergyMetrics.js`) + 테스트, WG-3 루프 닫기 스크립트, **CI 잠복 결함 수정**(job-level if의 secrets 참조로 QA Gate 실행 불가였던 문제) + smoke-guard/secret-scan/Release Gate 워크플로 추가
- PR #2: AI synthetic pre-review 1차 실행(5-persona × 27문항 = 135건, high-attention 27→9 축소, legacy 문항 중립성 리스크 발견), 임계값 민감도 시뮬레이터(발화율 64/58/73%), gitleaks 오탐 allowlist(`.gitleaks.toml`)
- PR #3: D0 readiness note (`docs/reports/internal-beta-01-d0-readiness-2026-07-10.md`)

## 4) ⚠️ 열린 블로커 / 확인 필요 사항 (우선순위순)

### (A) 🔴 보안: 서비스 롤 키 노출 가능성 — 로테이션 검토 필요
- 세션 B 기록: "2026-07-10 세션 로그에 로컬 .env 값이 노출됨(마스킹 실수)".
- 세션 A(본 대화)에서도 Supabase Management API 응답을 검증 과정에서 `SUPABASE_SERVICE_ROLE_KEY`(legacy JWT) 전체 값과 anon key가 tool 출력/대화 로그에 평문으로 여러 번 남았다. 세션 로그가 어디까지 보관/열람되는지 확실치 않으므로, **보수적으로 service_role key 로테이션을 권장**한다.
- 로테이션 시 갱신해야 할 곳: `scripts/smoke/.env`의 `SUPABASE_SERVICE_ROLE_KEY`, (등록 시) GitHub Actions secret `SUPABASE_SERVICE_ROLE_KEY`. `VITE_*`(anon key)는 원래 공개 키라 로테이션 필수는 아니지만 같이 검토 가능.
- 로테이션은 Supabase 대시보드(Project Settings → API → service_role → Roll) 또는 Management API로 가능. 이번 세션에서 쓴 Personal Access Token은 사용자가 "추가 완료" 후 작업에만 썼고, **폐기 여부는 아직 미확인** — 폐기 안 됐다면 로테이션에 재사용 가능하나, 작업 후 반드시 폐기할 것.

### (B) 🔴 프로덕션 배포가 최신 코드를 반영하지 않음
- `https://synergylab-demo.vercel.app` 실제 서빙 JS 번들을 두 차례(16:31, 16:40) 직접 확인 — 계속 옛 문구("SynergyLab 운영 검토용")가 나감. 이번 세션들의 문구 수정(§3-A-5)이 라이브에 반영 안 됨.
- 로컬에 Vercel CLI/프로젝트 연결이 없어 직접 재배포 불가.
- 세션 B의 D0 리포트가 말한 "라이브 배포 기준 qa:smoke PASS"는 기능적 통과이며 화면 문구 최신 여부와는 별개 — 모순 아님.
- **조치**: Vercel 대시보드에서 GitHub 자동 배포 연결 확인 → 최신 `main` 기준 수동 Redeploy → 재배포 후 번들 재확인 (`curl`로 "팀 구성 및 협업 방식 검토" 문자열 존재 확인).

### (C) 🟡 참가자 가명 스킴 불일치 (해결됨 — 이 문서가 기준)
- 세션 A: 참가자 6명 `selim1~selim6` 이미 생성/초대 완료.
- 세션 B의 D0 리포트/구 핸드오프는 "참가자 5-10명(`p01`-`p10`) roster 확정"을 미완료 항목으로 적어놓았으나, 이는 세션 A의 작업을 모르고 쓴 것.
- **`selim1~6`가 실제 최신 roster** (`.private/internal-beta-01-invites-2026-07-08.csv` 참조). `p01-p10` 언급은 무시.
- selim1, selim6은 초대 링크가 이미 `opened` 상태(제출 0건) — 사용자가 이미 일부 전달했을 가능성.

### (D) 🟡 GitHub Actions secrets 미등록
- CI `qa-gate.yml`의 `check-secrets` job이 정확히 아래 **7개** 존재를 확인함(코드로 확인 완료, `.github/workflows/qa-gate.yml:39-49`):
  `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`, `TEST_MANAGER_EMAIL`, `TEST_MANAGER_PASSWORD`
- 미등록 시 `smoke` job은 스킵되고 `Smoke Guard`(별도 워크플로로 추정)가 의도적으로 실패 처리.
- 값은 로컬 `demo/.env`/`scripts/smoke/.env`와 동일 — 단, (A) 로테이션을 먼저 할지 결정 후 그 값으로 등록할 것.

### (E) 🟢 FDE reliability gate
- 여전히 `no_go`. 베타는 evidence-collection 전용.

### (F) 🟢 WG-3 사소 정리 (급하지 않음)
- 경고 임계값 사본이 3곳(클라이언트 모듈 / v12 후보 생성기 BASELINE / 적용 SQL RPC)에 중복 — v1.2 적용 시점에 단일 소스로 통합 예정 (`task.md` 기록).

## 5) 다음 세션 시작 체크리스트
1. `git fetch origin && git status -sb` (ahead/behind 0 확인)
2. (A) 서비스 롤 키 로테이션 여부 결정 → 로테이션 시 `scripts/smoke/.env` 갱신
3. (B) Vercel 재배포 확인/트리거 → 번들 재확인
4. (D) GitHub Actions secrets 7종 등록 (로테이션 이후 값 기준)
5. (C) `.private/internal-beta-01-invites-2026-07-08.csv` 기준으로 selim2~5 배포 진행, selim1/6 열람자 확인
6. `npm --prefix demo run qa:smoke` 재검증
7. `task.md`/`ROADMAP.md`/`CHANGELOG.md`에 이번 세션들 내용 반영

## 6) 유용한 명령
- `npm --prefix demo run qa:fast` (유닛 33+lint+build)
- `npm --prefix demo run qa:smoke` (실환경 풀 게이트)
- `npm --prefix demo run qa:public-intake-preflight` (배포 확인)
- `node scripts/ops/summarize-fde-review-gate.mjs --output docs/reports/fde-internal-mvp-reliability-gate-current-<날짜>.md` (FDE 게이트 재판정)
- 리뷰어 안내: AI pre-review high-attention 9개 문항 우선 확인 — `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`
