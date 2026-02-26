# 다음 세션 멀티에이전트 실행 핸드오프 (2026-02-26)

## 1) 목적
- 새 세션에서 작업 방식(워크트리 기반 병렬 개발)과 개발 목표를 끊김 없이 재개한다.
- `WG-2 -> WG-3 -> WG-4 -> Release` 순서의 우선순위를 병렬 실행으로 단축한다.

## 2) 현재 스냅샷 (고정 기준)
- 기준 시각: 2026-02-26
- 루트 브랜치: `main` (`fd88952`, `origin/main` 대비 ahead 14)
- WG-2 작업 브랜치: `feat-wg2-preuser-model` (`6fcf672`, clean)
- 활성 worktree:
  - `.worktrees/int` -> `int-member-card`
  - `.worktrees/wg0-qa` -> `feat-wg0-qa-automation`
  - `.worktrees/wg1-ui` -> `feat-wg1-admin-ui-card-flow`
  - `.worktrees/wg2-api` -> `feat-wg2-api-subject-model`
  - `.worktrees/wg2-foundation` -> `feat-wg2-foundation-schema`
  - `.worktrees/wg2-preuser` -> `feat-wg2-preuser-model`

## 3) 세션 시작 체크리스트 (안전 부트)
1. 루트 동기화
   - `git fetch origin`
   - `git switch main`
   - `git pull --ff-only`
2. 상태 확인
   - `git worktree list`
   - `git status -sb`
3. 필수 문서 동기화
   - `docs/reports/next-session-handoff-2026-02-25.md`
   - `docs/reports/next-multi-agent-execution-2026-02-26.md` (본 문서)
   - `ROADMAP.md`, `task.md`, `CHANGELOG.md`
   - `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`

## 4) 멀티에이전트 운영 원칙
1. 브랜치/워크트리 격리
   - 각 에이전트는 본인 worktree에서만 수정/커밋.
   - 루트 `main`에서 직접 구현 금지.
2. 파일 오너십 고정
   - 공통 파일(`README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md`)은 통합 에이전트만 최종 반영.
3. 머지 기준 통일
   - 각 브랜치 자체 QA + 통합 브랜치 QA(`npm --prefix demo run qa:smoke`) 통과 후 머지.
4. 충돌 예방
   - 동일 파일 동시 수정 금지.
   - 불가피한 경우 선점 에이전트 우선, 나머지는 리베이스 후 재적용.

## 5) 병렬 트랙 계획 (다음 세션 실행)

### Agent A - WG-2 안정화 (현재 브랜치 재사용)
- 브랜치/경로: `feat-wg2-preuser-model` / `.worktrees/wg2-preuser`
- 목표:
  - `pre_users` SQL 적용 검증
  - `map_pre_user_to_account` 예외 시나리오 보강
  - RLS 스모크 실행/결과 보고서 갱신
- 완료 기준:
  - `scripts/smoke/rls-smoke.mjs` PASS 결과 확보
  - WG-2 관련 문서와 코드 불일치 0건

### Agent B - WG-3/P1 팀 시너지 리포트 v1
- 신규 브랜치/경로:
  - `git branch feat-wg3-report-v1 main`
  - `git worktree add .worktrees/wg3-report feat-wg3-report-v1`
- 목표:
  - 리포트 v1 산출물 포맷 확정
  - 경고 규칙/표시 기준 문서화 및 운영 콘솔 연계 범위 구현
- 주요 파일(예상):
  - `docs/specs/team-synergy-metrics.md`
  - `demo/src/SynergyLabDashboard.jsx` (해당 영역만)

### Agent C - WG-4/P2 CI 게이트
- 신규 브랜치/경로:
  - `git branch feat-wg4-ci-gate main`
  - `git worktree add .worktrees/wg4-ci feat-wg4-ci-gate`
- 목표:
  - PR 스모크/메인 회귀 CI 워크플로 초안 작성
  - 실패 시 머지 차단 조건 명시
- 주요 파일(예상):
  - `.github/workflows/*.yml`
  - `docs/plans/*ci*`, `docs/plans/*automation*`

### Agent D - Release/P1 메타 문서
- 신규 브랜치/경로:
  - `git branch feat-release-meta-docs main`
  - `git worktree add .worktrees/release-meta feat-release-meta-docs`
- 목표:
  - `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md` 작성
  - 공개 프로세스 문서와 링크 정합성 확보

### Agent INT - 통합 전용
- 신규 브랜치/경로:
  - `git branch int-next-session main`
  - `git worktree add .worktrees/int-next int-next-session`
- 역할:
  - A/B/C/D 순차 병합
  - 공통 문서 최종 반영
  - 최종 QA 게이트 실행

## 6) 통합 순서 (권장)
1. Agent A (`feat-wg2-preuser-model`)
2. Agent B (`feat-wg3-report-v1`)
3. Agent C (`feat-wg4-ci-gate`)
4. Agent D (`feat-release-meta-docs`)
5. 최종 QA: `npm --prefix demo run qa:smoke`
6. `int-next-session -> main` 병합

## 7) 완료 정의 (DoD)
- WG-2/P1: `pre_users` + 매핑 RPC + 권한 스모크 결과 문서화 완료
- WG-3/P1: 리포트 v1 포맷/경고 규칙/연계 범위 확정
- WG-4/P2: PR smoke + main 회귀 CI 초안 동작 확인
- Release/P1: 공개 메타 문서 3종 초안 완료

## 8) 장애 대응 규칙
- `index.lock`/`ORIG_HEAD.lock`:
1. 다른 터미널 Git 쓰기 중단
2. 동일 명령 단일 터미널 재시도
3. 반복 시 권한 상승 1회 실행
- 의존성 미설치로 QA 실패 시:
1. `npm --prefix demo install`
2. `npm --prefix demo run qa:smoke` 재실행

## 9) 세션 종료 체크리스트
1. 각 worktree `git status -sb` clean
2. 산출물 반영 확인: `ROADMAP.md`, `task.md`, `CHANGELOG.md`
3. 루트 `main` 최종 확인:
   - `git status -sb`
   - `git log --oneline --decorate --max-count=8`
