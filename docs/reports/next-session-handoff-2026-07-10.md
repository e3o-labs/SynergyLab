# 다음 세션 핸드오프 (2026-07-10)

## 1) 목적
- 오늘 여러 세션(최소 2개, 서로 다른 모델/컨텍스트)이 같은 워킹 디렉터리에서 동시에 작업했다.
- 다음 세션이 상태를 다시 추측하지 않도록 실제 git/배포/DB 상태를 한 번에 정리한다.

## 2) 현재 스냅샷 (고정 기준, 2026-07-10 16:31 KST 확인)
- 체크아웃 브랜치: `main`
- `main` 기준 커밋: `3b562a9` (`Merge pull request #2 from e3o-labs/feature/synthetic-prereview-and-threshold-sim-2026-07-10`)
- 원격 대비 상태: `main...origin/main` — ahead/behind 없음 (완전 동기화)
- **병합 안 된 별도 브랜치 존재**: `docs/internal-beta-d0-readiness-2026-07-10` (local + `origin`에 모두 있음)
  - tip 커밋: `36220eb Record internal beta 01 D0 operator readiness PASS` (다른 세션, author `sunjin.jo`, co-author `Claude Fable 5`, 2026-07-10 16:14 작성)
  - 내용: `docs/reports/internal-beta-01-d0-readiness-2026-07-10.md` 추가. `qa:public-intake-preflight`/`qa:public-intake`/`qa:smoke` 전체 PASS를 라이브 배포 기준으로 기록.
  - **아직 `main`에 머지 안 됨** — 다음 세션에서 내용 검토 후 머지 여부 결정 필요.

## 3) 이번 세션(본 대화)에서 반영된 변경
1. Supabase 프로젝트 복구 확인 (project ref `wyvjoxxuwykdxrkcbkgg`, 재시작 후 `ACTIVE`, DNS/REST 정상)
2. 로컬 자격증명 구성
   - `demo/.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL` 채움
   - `scripts/smoke/.env`: Management API로 조회한 `SUPABASE_SERVICE_ROLE_KEY`, 신규 생성한 `TEST_USER_*`/`TEST_MANAGER_*` 테스트 계정, `PUBLIC_INTAKE_PAGE_BASE_URL` 채움
   - 두 파일 모두 `.gitignore`에 이미 있어 커밋 안 됨
3. QA 게이트 전체 재검증: `qa:fast`/`qa:rls`/`qa:admin`/`qa:public-intake-preflight`/`qa:smoke` 전부 PASS (로컬 기준)
4. 내부 베타 참가자 6명 가명 생성 (`pre_users`, `external_ref=internal_beta_01_2026_07`)
   - 가명: **`selim1`~`selim6`** (사용자 요청으로 `p01~p06`에서 변경)
   - 각 1회용 공개설문 초대 링크 발급, 만료 2026-07-19
   - 링크 원본은 `.private/internal-beta-01-invites-2026-07-08.csv`에만 저장 (커밋 안 됨, `.gitignore`에 `.private/` 추가)
   - 사용자에게 링크 전달 완료 (수동 배포 예정이라고 함)
5. `demo/src/PublicIntakePage.jsx` 익명성 관련 UX 수정 (커밋 `b692890`)
   - 동의 문구: "SynergyLab 운영 검토용" → "**팀 구성 및 협업 방식 검토를 위한**"
   - 이름 입력란: 라벨 "이름" → "**이름(안내받은 코드)**", placeholder `홍길동` → `selim1`, 안내 문구 추가
   - "제출 항목" 목록: "이름 1개" → "이름/코드 1개"
6. `.claude/launch.json` 추가 (demo dev 서버 preview 실행 설정, 커밋 `ee8991f`)
7. 위 변경 모두 `origin/main`에 push 완료

## 4) 다른 세션(들)이 만든 변경 (이번 대화 밖에서 발생, 참고용)
- PR #1 (`improve/service-eval-p0-p2-2026-07-09`, 머지 커밋 `8ec762c`): 서비스 종합 평가 + P0-P2 하니스 개선, `psychological_safety_proxy` → "성향 응집(추정)" 명칭/해석 보수화, `demo/src/lib/teamSynergyMetrics.js` 로직 추출, `.github/workflows/release-gate.yml` 추가
- PR #2 (`feature/synthetic-prereview-and-threshold-sim-2026-07-10`, 머지 커밋 `3b562a9`): AI synthetic pre-review 1차 실행 + threshold sensitivity simulator 추가
- 미머지 브랜치 `docs/internal-beta-d0-readiness-2026-07-10` (`36220eb`): 위 2) 참고

## 5) ⚠️ 남은 블로커 / 확인 필요 사항

### (A) 프로덕션 배포가 최신 코드를 반영하지 않음 — 우선순위 높음
- `https://synergylab-demo.vercel.app`의 실제 서빙 JS 번들을 직접 확인한 결과, **아직 옛 문구("SynergyLab 운영 검토용")가 나감** — 이번 세션의 익명성 UX 수정(§3-5)이 라이브에 반영 안 됨.
- 로컬에 Vercel CLI/프로젝트 연결이 없어 직접 재배포 불가.
- 다른 세션의 D0 리포트(§2)는 "라이브 배포 기준 qa:smoke PASS"라고 적었지만, 이건 기능적 통과이지 화면 문구 최신 여부를 검증한 게 아님 — **모순 아님, 별개 검증 범위임**.
- **조치 필요**: Vercel 대시보드에서 GitHub 자동 배포 연결 확인 → 최신 `main`(`3b562a9` 이후) 기준으로 수동 Redeploy → 재배포 후 번들 재확인.

### (B) 참가자 가명 스킴 불일치 — 사람 조율 필요
- 이번 세션: 참가자 6명 **`selim1~selim6`**로 이미 생성/초대 완료 (§3-4).
- 다른 세션의 D0 리포트(§2, `36220eb`)는 남은 D0 항목으로 "참가자 5-10명(`p01`-`p10` 가명 참조) roster 확정"을 **아직 안 된 것**으로 적어놓음.
- 즉 두 세션이 서로 다른 가명 체계를 전제하고 있음. **`selim1~6`가 실제로 이미 존재하는 최신 roster**이니, 다음 세션은 이 문서와 `.private/internal-beta-01-invites-2026-07-08.csv`를 기준으로 삼고 `p01-p10` 언급은 무시할 것.
- selim1, selim6은 초대 링크가 이미 `opened` 상태(제출은 아직 0건) — 사용자가 이미 일부 배포했을 가능성.

### (C) GitHub Actions secrets 미등록 (다른 세션 리포트에서 언급, 미확인)
- D0 리포트(`36220eb`)에 따르면 CI "Smoke Guard"가 `SUPABASE_URL` 등 7종 저장소 secret 미등록으로 의도된 실패 상태라고 함.
- 이번 세션에서는 `.github/workflows/` 변경 여부를 직접 확인하지 않았음 — 다음 세션에서 `.github/workflows/qa-gate.yml`, `release-gate.yml` 내용과 실제 GitHub Settings → Secrets 상태를 대조 확인 필요.

### (D) FDE reliability gate
- 여전히 `no_go` (변동 없음). 베타는 evidence-collection 목적으로만 진행, advisory 출력을 배치 논의에 쓰지 않음.

## 6) 다음 세션 시작 체크리스트
1. 저장소 동기화
   - `git fetch origin`
   - `git switch main && git status -sb` (ahead/behind 0 확인)
   - `git log --oneline -1 docs/internal-beta-d0-readiness-2026-07-10` 로 §2 브랜치 머지 여부 재확인
2. 배포 상태 확인 (§5-A)
   - Vercel 대시보드에서 최신 배포 커밋 해시 확인
   - 필요 시 재배포 후, `curl`로 프로덕션 JS 번들에서 "팀 구성 및 협업 방식 검토" 문자열 존재 확인
3. 참가자 상태 재확인 (§5-B)
   - `.private/internal-beta-01-invites-2026-07-08.csv` 존재 확인
   - `pre_users?external_ref=eq.internal_beta_01_2026_07` REST 조회로 `selim1~6` 상태(issued/opened/submitted) 갱신 확인
4. QA 재검증
   - `npm --prefix demo run qa:smoke`
5. 문서 동기화
   - `task.md`, `ROADMAP.md`, `CHANGELOG.md`에 §3, §4 내용 반영 여부 확인 (이번 핸드오프 작성 시점에는 아직 미반영)
   - `README.md`의 "Latest session handoff" 링크를 본 문서로 갱신

## 7) 즉시 실행 순서 (권장)
1. Vercel 재배포 트리거 및 배포 확인 (§5-A) — 이게 끝나야 실제 참가자 테스트를 안전하게 시작할 수 있음
2. `docs/internal-beta-d0-readiness-2026-07-10` 브랜치 내용 검토 후 머지 또는 폐기 결정
3. GitHub Actions secrets 등록 여부 확인/처리 (§5-C)
4. 배포 확인 끝나면 selim2~5(아직 미열람) 링크 배포 진행, selim1/selim6은 실제 열람자에게 재확인
