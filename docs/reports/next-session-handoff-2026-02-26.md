# 다음 세션 핸드오프 (2026-02-26)

## 1) 목적
- 다음 세션에서 작업을 끊김 없이 재개한다.
- WG-2 외부 블로커 해소 후 병렬 실행 전환까지 연결한다.

## 2) 현재 스냅샷 (고정 기준)
- 루트 브랜치: `main`
- 기준 커밋: `05d2757` (`Automate pre-user schema check and CI QA gate`)
- 원격 대비 상태: `main...origin/main [ahead 18]`
- worktree:
  - `.worktrees/int` -> `int-member-card`
  - `.worktrees/wg0-qa` -> `feat-wg0-qa-automation`
  - `.worktrees/wg1-ui` -> `feat-wg1-admin-ui-card-flow`
  - `.worktrees/wg2-api` -> `feat-wg2-api-subject-model`
  - `.worktrees/wg2-foundation` -> `feat-wg2-foundation-schema`
  - `.worktrees/wg2-preuser` -> `feat-wg2-preuser-model` (`c5a452a`)

## 3) 이번 세션까지 반영된 핵심 변경
1. pre-user 스키마 자동 점검/적용 스크립트 추가
   - `scripts/smoke/ensure-pre-user-schema.mjs`
2. QA 자동화 연결
   - `demo/package.json`: `qa:ensure-preuser`, `qa:rls` 연결
3. CI 게이트 워크플로 추가
   - `.github/workflows/qa-gate.yml`
4. 운영 기준 문서화
   - 멀티에이전트 Go/No-Go 체크리스트/결정 기록

## 4) 남은 블로커
- WG-2: `SUPABASE_DB_URL`(또는 `DATABASE_URL`) 미설정 환경에서는 자동 SQL 적용 불가
- 현재 `qa:rls`는 DB URL 미설정 시 안내 메시지와 함께 실패가 정상 동작

## 5) 다음 세션 시작 체크리스트
1. 루트 동기화
   - `git fetch origin`
   - `git switch main`
   - `git pull --ff-only`
2. 상태 확인
   - `git status -sb`
   - `git worktree list`
3. 문서 동기화
   - `README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md`
   - `docs/plans/next-session-execution-plan-2026-02-26.md`
   - `docs/reports/multi-agent-decision-2026-02-26.md`

## 6) 즉시 실행 순서 (권장)
1. `npm --prefix demo run qa:rls` (DB URL 포함 환경)
2. `npm --prefix demo run qa:smoke`
3. `docs/reports/qa-report-2026-02-26.md` 결과 갱신
4. Go/No-Go 재판정 후 병렬 전환 여부 결정

## 7) 업데이트 (2026-02-27)
1. WG-2 블로커 해소
   - Supabase에 `pre-user-update-2026-02-26.sql` 적용 완료
   - `pre_users`, `pre_trait_responses`, `pre_skill_assessments` 존재 확인
2. 게이트 재검증
   - `npm --prefix demo run qa:rls` -> PASS
   - `npm --prefix demo run qa:smoke` -> PASS
3. 의사결정 상태
   - Go/No-Go 재판정: `Go`
   - 기록: `docs/reports/multi-agent-decision-2026-02-26.md`
4. 다음 세션 시작 우선순위
   - Phase B 병렬 트랙 착수(Policy / Release / WG-4 Ops / Integrator)

## 8) 추가 업데이트 (2026-02-27, Policy 서버측 경로)
1. 반영 사항
   - `display_mode` 서버측 조회 SQL 초안 추가
     - `docs/specs/display-mode-update-2026-02-27.sql`
   - API 클라이언트 조회 경로를 RPC 우선으로 전환
     - `demo/src/api/apiClient.js`: `POST /rpc/get_matrix_view` 우선, 미배포 환경은 기존 `matrix_scores` fallback
   - 정책/API 문서 동기화
     - `docs/specs/api-contract-v0.md`
     - `docs/specs/evaluation-input-policy.md`
2. 게이트 확인
   - `npm --prefix demo run qa:smoke` -> PASS
3. 남은 작업
   - `display_mode` 운영 점수(`matrix_scores`) 동기화 전략 확정 및 fallback 제거 조건 정의
   - GitHub Branch Protection `QA Gate` Required checks는 협업/배포 전환 시점에 적용(리포지토리 관리자 권한 필요)

## 9) 추가 업데이트 (2026-02-27, Policy 실집계 + 운영 기준 조정)
1. 반영 사항
   - `get_matrix_view` 모드별 실제 점수 집계 1차 연결
     - `weighted_mix` 60/40
     - `manager_only` manager source 우선
     - source 부재 시 운영 점수 fallback
     - 파일: `docs/specs/display-mode-aggregation-update-2026-02-27.sql`
2. 운영 기준 조정
   - 현재 1인 개발(worktree + 수동 `qa:smoke`) 기준으로 Branch Protection은 조건부 보류
   - 협업/배포 전환 시 `QA Gate` Required checks 적용으로 전환
