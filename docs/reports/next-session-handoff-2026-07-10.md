# 다음 세션 핸드오프 (2026-07-10, 통합본 — 갱신)

이 문서는 2026-07-09~10에 걸쳐 **최소 2개의 서로 다른 세션(모델/컨텍스트가 다름)** 이 같은 워킹 디렉터리에서 동시에 작업한 결과를 하나로 합친 것이다. 두 세션의 원본 초안이 같은 파일 경로에 충돌해서 통합했고, 이후 같은 세션에서 아래 §4의 블로커 4개를 전부 해소했다. 다음 세션은 `.agent/agent.md` 세션 동기화 루틴(agent.md → README → ROADMAP/task → CHANGELOG) 후 이 문서를 읽고 시작한다.

## 1) 현재 위치

- `internal_beta_01_2026_07` — **D0 운영자 점검 완전히 PASS, D1(참가자 제출 수집) 진입 가능**
- 계획: `docs/plans/internal-beta-test-01-2026-06-30.md` (D0-D5)
- D0 결과: `docs/reports/internal-beta-01-d0-readiness-2026-07-10.md`
- FDE reliability gate: **`no_go` 유지** (변동 없음) — 베타는 evidence-collection 전용. 역할 추천/advisory 출력을 배치 논의에 사용 금지.

## 2) 현재 git/배포 스냅샷
- `main`이 `origin/main`과 동기화됨
- 병합된 PR: #1(서비스평가/하니스 개선), #2(AI synthetic pre-review), #3(D0 readiness note)
- Vercel 프로덕션(`https://synergylab-demo.vercel.app`)은 `main` 최신 커밋 기준으로 수동 재배포됨(§4-B 참고)

## 3) 이번(2026-07-09~10)에 끝난 것 (통합)

**세션 A (본 대화, Claude Sonnet 5)**
1. Supabase 프로젝트 복구, 로컬 자격증명 구성(`demo/.env`, `scripts/smoke/.env`)
2. QA 게이트 전체 PASS (`qa:fast`/`qa:rls`/`qa:admin`/`qa:public-intake-preflight`/`qa:smoke`)
3. 내부 베타 참가자 6명 가명 생성: **`selim1`~`selim6`** (`pre_users`, `external_ref=internal_beta_01_2026_07`), 1회용 초대 링크 발급(만료 2026-07-19), 원본은 `.private/internal-beta-01-invites-2026-07-08.csv`에만 저장
4. `demo/src/PublicIntakePage.jsx` 익명성 UX 수정: 동의 문구 "팀 구성 및 협업 방식 검토를 위한"으로, 이름 입력란 "이름(안내받은 코드)"로 변경
5. `.claude/launch.json` 추가 (demo dev 서버 preview 실행 설정)
6. **보안 로테이션**: 세션 로그에 평문 노출됐던 `SUPABASE_SERVICE_ROLE_KEY`(legacy JWT)를 새 `secret` 타입 키로 교체, legacy API 키(anon/service_role) 프로젝트 단위 **disable** 처리, `qa:public-intake`/`qa:smoke` 재검증으로 회귀 없음 확인
7. **GitHub Actions secrets 7종 등록** (`gh secret set`): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `TEST_USER_EMAIL/PASSWORD`, `TEST_MANAGER_EMAIL/PASSWORD`
8. **Vercel 재배포**: 프로젝트에 GitHub Git 연동이 아예 없었다는 것(`link: null`)을 발견 — `main` push가 자동 배포로 이어진 적이 없었음. `npx vercel@latest deploy --prod`로 수동 재배포, 실제 서빙 번들에서 새 문구("팀 구성 및 협업 방식 검토", "안내받은 코드") 확인 완료
9. 동시 세션 파일 충돌(`next-session-handoff-2026-07-10.md`) 통합, git 동기화

**세션 B (다른 컨텍스트, co-author Claude Fable 5)**
- 서비스 종합 평가: `service-comprehensive-evaluation-2026-07-09.md` (P0~P2)
- PR #1: 이론 문서 정합화(성향 응집 개명, Big5 표현 보수화), 시너지 산식 순수 모듈 분리(`demo/src/lib/teamSynergyMetrics.js`) + 테스트, WG-3 루프 닫기 스크립트, CI 잠복 결함 수정(job-level if의 secrets 참조로 QA Gate 실행 불가였던 문제) + smoke-guard/secret-scan/Release Gate 워크플로 추가
- PR #2: AI synthetic pre-review 1차 실행(5-persona × 27문항 = 135건, high-attention 27→9 축소, legacy 문항 중립성 리스크 발견), 임계값 민감도 시뮬레이터(발화율 64/58/73%), gitleaks 오탐 allowlist(`.gitleaks.toml`)
- PR #3: D0 readiness note

## 4) 블로커 처리 결과 — 전부 해소됨

### (A) ✅ 보안: 서비스 롤 키 노출 — 해소
- 새 `secret` 타입 키로 교체 완료, legacy API 키 프로젝트 단위 disable 완료, `qa:public-intake`/`qa:smoke` PASS로 회귀 없음 확인.
- 잔여 참고: legacy JWT는 Supabase 정책상 API로 개별 삭제/로테이션이 지원되지 않아 기술적으로는 여전히 유효할 수 있으나, disable 처리로 실제 인증 경로는 차단됨. 완전한 무효화를 원하면 JWT secret 전체 재발급(대시보드, anon 키/세션 전체 영향)이 별도 옵션으로 남아있음 — 지금은 불필요 판단.

### (B) ✅ 프로덕션 배포 stale — 해소
- 원인: Vercel 프로젝트가 GitHub와 Git 연동 자체가 없었음(`link: null`). 자동 배포 훅이 존재하지 않았던 것.
- 조치: `npx vercel@latest deploy --prod --token=<PAT>` (프로젝트 링크는 `demo/.vercel/project.json`, gitignored — `projectId=prj_ftoRDdT290m5LnpFD2XyHXAA9QTG`, `orgId=team_0HtgfOfbb7qql4DOvd4bsCcs`)로 수동 재배포, 새 번들에서 신규 문구 확인.
- **주의**: 앞으로도 `main` push는 자동 배포로 이어지지 않는다. 배포가 필요할 때마다 위 명령을 수동 재실행하거나, Vercel 대시보드에서 GitHub 레포를 연결해 자동 배포를 구성해야 한다.

### (C) ✅ 참가자 가명 스킴 불일치 — 해소 (`selim1~6`가 기준)
- `selim1~6`이 실제 최신 roster. `p01-p10` 언급(세션 B 문서)은 무시할 것.
- 배포 재검증 시점 기준 selim1, selim6은 초대 링크 `opened` 상태(제출 0건), selim2~5는 `issued`(미열람).

### (D) ✅ GitHub Actions secrets 미등록 — 해소
- 7종 전부 등록 완료. CI `qa-gate.yml`의 `check-secrets` job이 통과해 `smoke` job이 정상 실행될 것으로 기대됨 — 다음 PR/push에서 확인 필요.

### (E) 🟢 FDE reliability gate
- 여전히 `no_go`. 베타는 evidence-collection 전용.

### (F) 🟢 WG-3 사소 정리 (급하지 않음)
- 경고 임계값 사본이 3곳(클라이언트 모듈 / v12 후보 생성기 BASELINE / 적용 SQL RPC)에 중복 — v1.2 적용 시점에 단일 소스로 통합 예정 (`task.md` 기록).

## 5) 다음 세션 시작 체크리스트
1. `git fetch origin && git status -sb` (ahead/behind 0 확인)
2. 다음 CI 실행(PR 또는 push)에서 `qa-gate.yml`의 `smoke` job이 secrets 인식 후 정상 실행되는지 확인 (§4-D 검증)
3. `.private/internal-beta-01-invites-2026-07-08.csv` 기준으로 selim2~5 링크 배포 진행, selim1/6 열람자 확인 및 제출 유도
4. 참가자 제출 수집되면 D2-D3(매니저/PM 행동관찰 + 리뷰어 A/B FDE CSV 수집) 진행
5. `npm --prefix demo run qa:smoke` 정기 재검증

## 6) 유용한 명령
- `npm --prefix demo run qa:fast` (유닛 33+lint+build)
- `npm --prefix demo run qa:smoke` (실환경 풀 게이트)
- `npm --prefix demo run qa:public-intake-preflight` (배포 확인)
- `npx vercel@latest deploy --prod --token=<PAT>` (수동 프로덕션 재배포, `demo/`에서 실행)
- `node scripts/ops/summarize-fde-review-gate.mjs --output docs/reports/fde-internal-mvp-reliability-gate-current-<날짜>.md` (FDE 게이트 재판정)
- 리뷰어 안내: AI pre-review high-attention 9개 문항 우선 확인 — `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`
