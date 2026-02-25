# 자동화 진행 계획 (Priority Group) - 2026-02-24

## 1) 기준 원칙 (.agent + QA workflow 정렬)
- Manager-Worker Pattern: 작업 지시(Manager)와 실행(Worker) 책임을 분리한다.
- Plan-Forward Mode: 상태 변경 작업 전 계획/의도/영향을 먼저 확정한다.
- Evaluation Loop: 구현 결과는 QA 게이트 통과 후 문서화한다.
- QA 워크플로는 `Auditor -> QA -> Writer` 3단계를 모든 그룹에 동일 적용한다.

---

## 2) 우선순위 작업 그룹 (순차 진행)

### WG-0 (P0): 자동화 기반 정비
- 목적: 현재 수동 분산된 검증 명령을 표준 QA 진입점으로 통합
- 범위:
  - `demo/package.json`에 QA 명령 그룹 정의 (`qa:smoke`, `qa:gate` 등)
  - `scripts/smoke`에 관리자 콘솔 핵심 플로우 스모크 추가(사용자/팀/감사로그)
  - 실행 문서 갱신 (`scripts/smoke/README.md`)
- QA 게이트:
  - Auditor: `.agent/agent.md`, `docs/specs/api-contract-v0.md`, `docs/specs/access-control.md` 정합성 확인
  - QA: `lint + build + rls-smoke + admin-smoke` 자동 통과
  - Writer: `README.md`, `CHANGELOG.md`, `task.md` 반영
- 완료 기준:
  - 단일 명령으로 기능 단위 스모크 실행 가능
  - 실패 시 원인 파악 가능한 로그 구조 확보

### WG-1 (P0): 관리자 운영 콘솔 품질화
- 목적: baseline 운영 콘솔을 실사용 가능한 CRUD 품질로 상향
- 범위:
  - 사용자: 생성/수정/비활성 검증, 오류 메시지/권한 가드 보강
  - 팀: 생성/수정/멤버 추가/제외 안정화, 예외 처리 보강
  - 감사로그: 조회 실패/빈 데이터/권한 오류 UX 보강
- QA 게이트:
  - Auditor: `docs/specs/admin-features-plan.md` 요구사항 대비 구현 누락 점검
  - QA: 운영 콘솔 핵심 시나리오 스모크 자동화 + 수동 샘플 점검
  - Writer: QA 리포트/작업큐/변경로그 기록
- 완료 기준:
  - 주요 CRUD 실패 케이스에서 사용자 가시 오류 메시지 제공
  - 권한 미충족 케이스에서 오동작 없이 차단

### WG-2 (P1): API 계약 v0 정합성 봉합
- 목적: 문서 계약과 실제 API 클라이언트/화면 동작의 갭 제거
- 범위:
  - 계약 대비 구현 매트릭스 작성(implemented/partial/missing)
  - 우선순위 엔드포인트(사용자/팀/감사로그) 미구현 항목 보강
  - 쿼리 파라미터(필터/정렬/페이지네이션) 최소 범위 적용
- QA 게이트:
  - Auditor: `docs/specs/api-contract-v0.md` 기준 계약 충족 여부 검토
  - QA: 계약 기반 요청/응답 스모크 검증
  - Writer: 스펙/README/CHANGELOG 동기화
- 완료 기준:
  - Phase 4 핵심 API 항목이 문서와 구현에서 동일하게 동작

### WG-3 (P1): 팀 시너지 리포트 v1 연계
- 목적: 팀 시너지 지표를 운영 관점 리포트 흐름으로 연결
- 범위:
  - 시너지 지표 표시 기준/문구/경고 조건 정리
  - 운영 콘솔과 대시보드 간 조회 흐름 정합화
  - 리포트 초안 포맷 정의
- QA 게이트:
  - Auditor: `docs/specs/team-synergy-metrics.md` 계산/표시 규칙 확인
  - QA: 팀 구성 변화에 따른 지표/메시지 갱신 검증
  - Writer: 리포트 문서/로드맵 상태 반영
- 완료 기준:
  - 팀 변경 시 지표가 예측 가능한 규칙으로 갱신
  - 초기 리포트 산출물이 운영 의사결정에 사용 가능

### WG-4 (P2): CI 게이트와 운영 루틴 고정
- 목적: 로컬 성공을 PR/main 품질 게이트로 고정
- 범위:
  - PR: 기능 단위 스모크 자동 실행
  - main/Phase gate: 전체 회귀 체크 자동 실행
  - 실패 시 머지 차단 정책 연결
- QA 게이트:
  - Auditor: CI 실행 범위가 `docs/plans/test-automation-plan.md`와 일치하는지 검토
  - QA: 실제 PR 시뮬레이션으로 pass/fail 동작 검증
  - Writer: 운영 가이드/체인지로그 업데이트
- 완료 기준:
  - PR 단계에서 회귀가 자동 탐지되고 배포 전 차단 가능

---

## 3) 실행 루틴 (모든 WG 공통)
1. Planning: 대상 WG 범위/리스크/승인 포인트 명시
2. Dev: Worker 단위 구현 및 자체 단위 검증
3. QA: `Auditor -> QA` 순서로 게이트 통과
4. Report: `Writer` 단계 문서 동기화
5. Handoff: 다음 WG 진입 조건과 남은 리스크 기록

---

## 4) 즉시 실행 순서 (권장)
1. WG-0 착수: QA 명령 표준화 + admin 스모크 스크립트 추가
2. WG-1 착수: 운영 콘솔 오류 UX/권한 가드 강화
3. WG-2 착수: API 계약 갭 매트릭스 기반 봉합
4. WG-3 착수: 팀 시너지 리포트 v1 연결
5. WG-4 착수: CI 게이트 적용

---

## 5) 산출물 맵
- 계획 문서: `docs/plans/automation-execution-plan-2026-02-24.md`
- 실행 큐: `task.md`
- QA 결과: `docs/reports/qa-report-YYYY-MM-DD.md`
- 상태/이력: `ROADMAP.md`, `CHANGELOG.md`
