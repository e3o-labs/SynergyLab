# 다음 세션 핸드오프 (2026-02-25)

## 1) 목적
- 새 세션에서도 컨텍스트를 빠르게 동기화하고, worktree 작업 방식을 깨지 않고 이어서 개발한다.
- 우선순위 작업(WG-2 -> WG-3 -> WG-4)을 안전한 절차로 재개한다.

## 2) 현재 스냅샷 (고정 기준)
- 루트 브랜치: `main`
- 기준 커밋: `3fbfa08` (`Harden worktree runbook with safety operations`)
- 원격 대비 상태: `main...origin/main [ahead 13]`
- worktree 상태: 전부 clean
  - `.worktrees/int` -> `int-member-card`
  - `.worktrees/wg0-qa` -> `feat-wg0-qa-automation`
  - `.worktrees/wg1-ui` -> `feat-wg1-admin-ui-card-flow`
  - `.worktrees/wg2-api` -> `feat-wg2-api-subject-model`
  - `.worktrees/wg2-foundation` -> `feat-wg2-foundation-schema`

## 3) 다음 세션 시작 체크리스트 (안전 부트)
1. 루트에서 동기화
   - `git fetch origin`
   - `git switch main`
   - `git pull --ff-only`
2. 상태 확인
   - `git worktree list`
   - `git status -sb`
3. 세션 문서 동기화
   - `.agent/agent.md`
   - `README.md`
   - `ROADMAP.md`
   - `task.md`
   - `CHANGELOG.md`
   - `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`

## 4) 작업 재개 방식 (권장)
1. 기존 완료 브랜치 재사용 금지
   - 기존 `wg0/1/2` worktree는 참고용으로만 유지
2. 새 작업은 새 브랜치 + 새 worktree로 시작
   - 예시:
     - `git branch feat-wg2-preuser-model main`
     - `git worktree add .worktrees/wg2-preuser feat-wg2-preuser-model`
3. 해당 worktree에서만 구현/커밋 진행
4. 머지 전 QA 게이트 실행
   - `npm --prefix demo run qa:smoke`

## 5) 우선순위 실행 순서 (다음 세션)
1. WG-2/P1: `pre_users` 스테이징 + 계정 매핑 RPC
2. WG-2/P1: 등록자/관리자/일반 사용자 권한 시나리오 스모크 자동화
3. WG-3/P1: 팀 시너지 리포트 v1 산출물 포맷 확정
4. WG-4/P2: CI 게이트 초안(PR 스모크 + main 회귀)
5. Release/P1: `LICENSE` / `SECURITY.md` / `CONTRIBUTING.md` 작성

## 6) 장애 대응 (즉시 실행 규칙)
- `index.lock`/`ORIG_HEAD.lock` 오류 발생 시:
1. 다른 터미널의 Git 쓰기 작업 중단
2. 단일 터미널에서 동일 명령 재시도
3. 반복 시 권한 상승 모드로 1회 재실행

## 7) 세션 종료 체크리스트
1. 작업 worktree clean 확인: `git status -sb`
2. 문서 동기화: `task.md`, `CHANGELOG.md`, 관련 spec/report
3. 루트 `main`에서 최종 로그 확인
   - `git status -sb`
   - `git log --oneline --decorate --max-count=5`

