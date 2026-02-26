# Worktree 병렬 실행 런북 (전문가 에이전트) - 2026-02-24

## 1) 목적
- `main` 안정성을 유지하면서 `member-card` 전환 작업을 병렬로 진행한다.
- 각 에이전트는 분리된 worktree/branch에서 독립 구현 후 통합 브랜치에서 순차 병합한다.

## 1-1) 시작 전 Go/No-Go 결정 (필수)
- 결정 기준: `docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`
- 기본 결정자: 오케스트레이션 에이전트 (없으면 세션 오너)
- `No-Go` 판정 시: 단일 브랜치/단일 worktree로 진행
- `Go` 판정 시: 본 런북의 worktree 맵/격리 규칙에 따라 분산 실행
- 모든 판정 결과는 세션 보고 또는 핸드오프 문서에 기록

---

## 2) Worktree 맵
- 통합 브랜치: `int-member-card`
- Foundation Agent
  - Path: `.worktrees/wg2-foundation`
  - Branch: `feat-wg2-foundation-schema`
  - Scope: 스키마/권한/RPC(추가형 마이그레이션만)
- API Agent
  - Path: `.worktrees/wg2-api`
  - Branch: `feat-wg2-api-subject-model`
  - Scope: subject 모델 API(하위호환 유지)
- UI Agent
  - Path: `.worktrees/wg1-ui`
  - Branch: `feat-wg1-admin-ui-card-flow`
  - Scope: 운영 UI 카드/매핑 흐름(기능 플래그 기본 OFF)
- QA Agent
  - Path: `.worktrees/wg0-qa`
  - Branch: `feat-wg0-qa-automation`
  - Scope: 스모크 자동화 및 게이트 스크립트

---

## 3) 공통 작업 규칙
1. `main` 직접 작업 금지.
2. 삭제/리네임보다 추가 방식 우선(기존 기능 무손상 원칙).
3. 상태 변경 전 Plan-Forward(작업 의도/영향/롤백 포인트 명시).
4. 머지 전 최소 게이트 통과:
   - `npm --prefix demo run lint`
   - `npm --prefix demo run build`
   - `node scripts/smoke/rls-smoke.mjs`
5. 문서 동기화:
   - `task.md`, `CHANGELOG.md`
   - 관련 spec/report 파일
6. Git 쓰기 작업(`add/commit/merge`)은 동일 저장소에서 동시에 1개만 실행한다.

---

## 4) 워크트리 안전 규칙 (필수)
1. 새 작업은 항상 `main` 최신 동기화 후 `새 브랜치 + 새 worktree`로 시작한다.
2. 같은 브랜치를 두 개 이상의 worktree에서 동시에 checkout 하지 않는다.
3. 머지 완료된 worktree는 재사용하지 않고 종료 후 제거한다.
4. 루트와 worktree에서 동시에 `git add/commit/merge`를 실행하지 않는다.
5. 각 세션 시작/종료에 `git status -sb`로 clean 상태를 확인한다.
6. `git reset --hard`, `git checkout --` 같은 파괴 명령은 승인 없이는 사용하지 않는다.

---

## 5) 세션 시작 절차 (안전 부트)
0. 실행 모드 판정
   - Go/No-Go 체크리스트 채점 및 기록
   - `No-Go`면 본 절차의 병렬 할당 단계는 생략
1. 루트 저장소 상태 동기화
   - `git fetch origin`
   - `git switch main`
   - `git pull --ff-only`
2. worktree 상태 확인
   - `git worktree list`
   - `git status -sb`
3. 작업 대상 worktree 진입
   - 예: `Set-Location .worktrees/wg2-foundation`
4. 브랜치/상태 확인
   - `git branch --show-current`
   - `git status -sb`
5. 세션 문서 동기화
   - `.agent/agent.md`
   - `README.md`
   - `ROADMAP.md`
   - `task.md`
   - `CHANGELOG.md`

---

## 6) 병합 순서
1. `feat-wg2-foundation-schema` -> `int-member-card`
2. `feat-wg2-api-subject-model` -> `int-member-card`
3. `feat-wg1-admin-ui-card-flow` -> `int-member-card`
4. `feat-wg0-qa-automation` -> `int-member-card`
5. 통합 QA 후 `int-member-card` -> `main`

---

## 7) 통합 체크리스트
- [ ] 신규 스키마가 기존 API/화면을 깨지 않음
- [ ] 기존 로그인 사용자 경로 정상 동작
- [ ] 카드 기반(비계정) 경로는 플래그 OFF 시 비노출
- [ ] 감사로그/권한 시나리오 테스트 통과
- [ ] QA 리포트 작성 완료

---

## 8) 세션 종료/정리 절차
1. 작업 worktree에서 상태 확인
   - `git status -sb`
2. 병합/반영이 끝난 worktree 정리
   - `git worktree remove .worktrees/<name>`
   - `git worktree prune`
3. 루트 `main`에서 최종 확인
   - `git status -sb`
   - `git log --oneline --decorate --max-count=5`

---

## 9) 장애 대응 (자주 발생)
- `index.lock`/`ORIG_HEAD.lock` 권한 오류 발생 시:
1. 동시에 실행 중인 다른 Git 쓰기 작업이 없는지 확인
2. 현재 작업을 중단하고 단일 터미널에서 재시도
3. 반복되면 권한 상승 모드로 동일 명령 1회 재실행
