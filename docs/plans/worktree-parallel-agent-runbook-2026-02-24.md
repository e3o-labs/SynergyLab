# Worktree 병렬 실행 런북 (전문가 에이전트) - 2026-02-24

## 1) 목적
- `main` 안정성을 유지하면서 `member-card` 전환 작업을 병렬로 진행한다.
- 각 에이전트는 분리된 worktree/branch에서 독립 구현 후 통합 브랜치에서 순차 병합한다.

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

---

## 4) 에이전트 시작 절차
1. 해당 worktree로 이동
   - 예: `Set-Location .worktrees/wg2-foundation`
2. 상태 확인
   - `git status -sb`
   - `git branch --show-current`
3. 세션 동기화 문서 확인
   - `.agent/agent.md`
   - `README.md`
   - `ROADMAP.md`
   - `task.md`
   - `CHANGELOG.md`

---

## 5) 병합 순서
1. `feat-wg2-foundation-schema` -> `int-member-card`
2. `feat-wg2-api-subject-model` -> `int-member-card`
3. `feat-wg1-admin-ui-card-flow` -> `int-member-card`
4. `feat-wg0-qa-automation` -> `int-member-card`
5. 통합 QA 후 `int-member-card` -> `main`

---

## 6) 통합 체크리스트
- [ ] 신규 스키마가 기존 API/화면을 깨지 않음
- [ ] 기존 로그인 사용자 경로 정상 동작
- [ ] 카드 기반(비계정) 경로는 플래그 OFF 시 비노출
- [ ] 감사로그/권한 시나리오 테스트 통과
- [ ] QA 리포트 작성 완료
