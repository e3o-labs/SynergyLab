# 다음 세션 실행 계획 (2026-02-26)

## 1) 목적
- 다음 세션에서 WG-2 외부 블로커 해소를 우선 완료한다.
- 블로커 해소 후 멀티에이전트 병렬 실행 가능 상태로 전환한다.

## 2) 기준 스냅샷
- 기준 시각: 2026-02-26
- 루트 브랜치: `main`
- 기준 커밋: `05d2757` (`Automate pre-user schema check and CI QA gate`)
- 현재 판정: `No-Go` (`docs/reports/multi-agent-decision-2026-02-26.md`)

## 3) 단계별 실행

### Phase A (단일 트랙, 필수)
1. 환경 확인
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_DB_URL`(또는 `DATABASE_URL`)
   - `TEST_USER_EMAIL`, `TEST_USER_PASSWORD`, `TEST_MANAGER_EMAIL`, `TEST_MANAGER_PASSWORD`
2. WG-2 자동 적용 경로 검증
   - `npm --prefix demo run qa:rls`
3. 통합 게이트 확인
   - `npm --prefix demo run qa:smoke`
4. 결과 문서 반영
   - `docs/reports/qa-report-2026-02-26.md` 업데이트

### Phase B (병렬 전환, 조건부)
- 전환 조건: Phase A 완료 + Go/No-Go 재판정 `Go`
- 병렬 트랙:
1. Policy Agent: `docs/specs/evaluation-input-policy.md`
2. Release Agent: `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`
3. WG-4 Ops Agent: 브랜치 보호 규칙 적용 가이드 문서
4. Integrator Agent: `README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md` 최종 반영

## 4) 충돌 방지 규칙
1. 공통 파일은 Integrator만 수정
2. 각 에이전트는 전용 branch/worktree만 사용
3. `git add/commit/merge`는 단일 터미널 순차 실행
4. 머지 순서: WG-2 -> Policy -> Release -> WG-4 -> Integrator

## 5) 완료 기준
1. `qa:rls`, `qa:smoke` 통과
2. 협업/배포 전환 시 브랜치 보호 규칙에서 `QA Gate`를 Required Check로 고정
3. 다음 세션 핸드오프/프롬프트 문서 최신화

## 6) 상태 업데이트 (2026-02-27)
- Phase A 결과: **완료**
  - `npm --prefix demo run qa:rls` PASS
  - `npm --prefix demo run qa:smoke` PASS
  - WG-2 외부 블로커(`pre_users` 미적용) 해소
- Go/No-Go 재판정: **Go**
  - 기록: `docs/reports/multi-agent-decision-2026-02-26.md`
- 다음 실행 포커스(Phase B):
1. Policy: `docs/specs/evaluation-input-policy.md`
2. Release: `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`
3. WG-4 Ops: 브랜치 보호 규칙 적용 가이드
4. Integrator: `README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md` 최종 반영

## 7) 진행 업데이트 (2026-02-27, 추가)
- Policy 서버측 조회 경로 1차 적용
  - SQL 추가: `docs/specs/display-mode-update-2026-02-27.sql`
  - 클라이언트 조회 경로: `/rpc/get_matrix_view` 우선 + 레거시 fallback 유지
- Policy 모드별 실제 집계 1차 적용
  - SQL 추가: `docs/specs/display-mode-aggregation-update-2026-02-27.sql`
  - `weighted_mix` 60/40 + source 부재 시 fallback 규칙 반영
- 재검증
  - `npm --prefix demo run qa:smoke` PASS
- 잔여 포커스
1. `display_mode` 운영 점수(`matrix_scores`) 동기화 전략 확정 및 fallback 제거 조건 정의
2. 협업/배포 전환 시 GitHub Branch Protection `QA Gate` Required checks 적용(운영 계정 권한으로 수행)
