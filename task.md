# task

## now (2026-02-28 기준)
- [WG-3/P1] 팀 시너지 리포트 v1 운영 고정(실사용 피드백 수집 + 경고 문구/내보내기 포맷 미세조정)
- [WG-4/P3] 1인 개발 운영 기준에서 Branch Protection 보류/전환 조건 명시
- [성능/P2] 번들 크기 경고 해소 (코드 스플리팅/청크 전략)
- [Release/P1] MVP 게이트 기반 퍼블릭 공개 체크리스트 실행 준비 (`docs/plans/public-release-process.md`)
- [운영/P0] 세션 시작 시 멀티에이전트 Go/No-Go 판정 기록 운영

## next
- [운영/P0] Phase B 병렬 트랙 실작업 착수(Policy API/UI 구현, Release 법무 확정, WG-4 설정 적용, Integrator 통합)
- [Release/P1] `LICENSE` 최종 라이선스 유형 확정(법무/운영 승인)
- [WG-4/P2] 협업/배포 전환 시점에 GitHub Branch Protection(`QA Gate`) 적용 + 검증 로그 기록

## done (2026-01-30~2026-03-02)
- [WG-3/P1] v1.2 안전 변경 기반 추가: 비파괴 분석 스크립트(`analyze-team-synergy-feedback-log.mjs`)로 운영 피드백 로그에서 권고안 JSON 생성, 적용 단계 분리 (`scripts/ops/analyze-team-synergy-feedback-log.mjs`, `docs/plans/wg3-v12-safe-change-plan-2026-03-02.md`, `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json`)
- [WG-3/P1] v1.2 준비 기준 고정: 피드백 로그(최근 30건) 기반 튜닝 권고 산출(표본수/카테고리 비율/과탐지·미탐지 조건) 및 관리자 콘솔 표시 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 피드백 로그 루프 추가: 팀 시너지 JSON 내보내기 시 피드백 로그를 로컬에 누적하고 최근 로그 조회/로그 JSON 내보내기/초기화 지원 + `qa:smoke` PASS (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 피드백 수집 보강: 팀 시너지 내보내기 전에 카테고리/메모 입력을 받아 `operator_feedback` 메타로 JSON에 기록 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 운영 콘솔 팀 시너지 리포트 미세조정: 경고 지표 라벨/현재값 표시, high/medium 요약 카운트 노출, JSON export summary 메타 추가 + `qa:smoke` PASS (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`)
- [운영/P0] `schema_migration_log` 테이블 정의를 SQL 스펙으로 분리하고 `qa:ensure-db` 자동 적용 대상에 포함 (`docs/specs/schema-migration-log-update-2026-03-01.sql`, `scripts/smoke/ensure-pre-user-schema.mjs`, `scripts/smoke/README.md`)
- [운영/P0] DB schema ensure 자동화 확장: 다중 SQL 자동 적용 + 적용 이력(`schema_migration_log`) + `qa:ensure-db` 명령 도입, `qa:rls`/`qa:smoke` PASS (`scripts/smoke/ensure-pre-user-schema.mjs`, `demo/package.json`, `scripts/smoke/README.md`, `.github/workflows/qa-gate.yml`)
- [WG-3/P1] 팀 시너지 리포트 운영 고정 v1.1 반영: `metric_key` 정합화(`avg_y`), `report_version v1.1`, 운영 콘솔 JSON export 메타 포맷 개선 + `qa:admin`/`qa:smoke` PASS (`docs/specs/team-synergy-report-update-2026-02-28.sql`, `docs/specs/team-synergy-metrics.md`, `demo/src/SynergyLabDashboard.jsx`)
- [WG-2/P1] 비계정 대상 데이터 등록 모델(v1) 운영 콘솔 반영 완료: pre-user 조회/생성/계정매핑/매핑이력 UI + API 메서드 + `qa:admin`/`qa:smoke` 통과 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `scripts/smoke/admin-console-smoke.mjs`)
- [WG-2/P1] 등록자/관리자/일반 사용자 pre-user 권한 경계 스모크 자동화 확장 (`map_pre_user_to_account` 매핑/매핑 후 수정 차단/이력 접근 경계) + `qa:rls`/`qa:smoke` PASS (`scripts/smoke/rls-smoke.mjs`)
- [WG-3/P1] `team-synergy-report-update-2026-02-28.sql` Supabase 적용 완료 + 실환경 기준 `qa:admin`/`qa:smoke` 통과 확인
- [WG-3/P1] 관리자 스모크(`qa:admin`)에 팀 시너지 리포트 조회/재계산/이력 검증 경로 확장 (`scripts/smoke/admin-console-smoke.mjs`)
- [WG-3/P1] 팀 시너지 리포트 v1 구현 1차 완료: DB/RPC 스펙 SQL + API client + 운영 콘솔 리포트 조회/재계산/JSON 내보내기 UI 반영 (`docs/specs/team-synergy-report-update-2026-02-28.sql`, `demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`, `docs/specs/api-contract-v0.md`, `docs/specs/team-synergy-metrics.md`)
- [WG-3/P1] 팀 시너지 리포트 v1 완료 계획 수립 (`docs/plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`)
- [성능/P2] Vite manual chunk 전략으로 번들 크기 경고 해소(모든 청크 < 500 kB) 및 `qa:smoke` 재검증 PASS (`demo/vite.config.js`)
- [정책/P1] `display_mode` 클라이언트 조회를 RPC 단일 경로로 전환(legacy `matrix_scores` fallback 제거) (`demo/src/api/apiClient.js`)
- [정책/P1] 운영 점수(`matrix_scores`) 동기화 전략 확정: 관리자 RPC `sync_matrix_scores_from_display` 추가 + fallback 제거 조건 정의 (`docs/specs/matrix-score-sync-update-2026-02-27.sql`, `docs/specs/evaluation-input-policy.md`, `docs/specs/api-contract-v0.md`)
- [운영/P0] 1인 개발(worktree 기반) 운영 정책에 맞춰 Branch Protection을 조건부 항목으로 조정(지금은 수동 `qa:smoke` 게이트 유지)
- [정책/P1] `display_mode` 모드별 실제 점수 집계 1차 구현(`weighted_mix` 60/40, `manager_only` 소스 우선, 최신 source 레코드 기반 산출 + 운영점수 fallback) (`docs/specs/display-mode-aggregation-update-2026-02-27.sql`)
- [정책/P1] `display_mode` 서버측 조회 경로 1차 구현: `normalize_matrix_display_mode`/`get_matrix_view` SQL 추가 + API 클라이언트 RPC 우선 조회/레거시 fallback 연결 (`docs/specs/display-mode-update-2026-02-27.sql`, `demo/src/api/apiClient.js`)
- [정책/P1] `display_mode` UI/API 클라이언트 훅 반영(권한 기반 모드 제한 + 요청 헤더 전달) 및 QA 스모크 통과 (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `docs/specs/api-contract-v0.md`)
- [운영/P0] Phase B 문서 반영 이후 통합 게이트 재검증 PASS (`npm --prefix demo run qa:smoke`)
- [운영/P0] Phase B 문서 트랙 완료: 평가 입력/표시 정책 v1.0 확정 + Release 메타 문서 + 브랜치 보호 적용 가이드 + 공통 문서 동기화 (`docs/specs/evaluation-input-policy.md`, `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `docs/plans/branch-protection-qa-gate-guide-2026-02-27.md`, `README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md`)
- [운영/P0] pre-user 스키마 적용 후 게이트 재검증 통과: `qa:rls` PASS, `qa:smoke` PASS, Go/No-Go 재판정 `Go` (`docs/reports/qa-report-2026-02-26.md`, `docs/reports/multi-agent-decision-2026-02-26.md`)
- [WG-2/P1] pre-user 스키마 자동 적용 스크립트 DB 연결 해석 강화 (`SUPABASE_DB_URL`/`DATABASE_URL`/`SUPABASE_DATABASE_URL` + `SUPABASE_DB_PASSWORD` 기반 URL 조합) 및 CI/env 문서 동기화 (`scripts/smoke/ensure-pre-user-schema.mjs`, `.github/workflows/qa-gate.yml`, `scripts/smoke/.env.example`, `scripts/smoke/README.md`)
- [운영/P0] Phase A 실행 결과 기록: `qa:rls`/`qa:smoke` 실패 원인(DB URL 미설정) 문서화 및 No-Go 재판정 반영 (`docs/reports/qa-report-2026-02-26.md`, `docs/reports/multi-agent-decision-2026-02-26.md`)
- [WG-0/P0] 보조 스모크 단독 검증 완료: `qa:admin`, `node scripts/smoke/rls-smoke.mjs` PASS 확인(블로커 범위가 pre-user 자동 적용 단계임을 재확인)
- [운영/P0] 다음 세션 실행계획/핸드오프/시작 프롬프트 문서 생성 (`docs/plans/next-session-execution-plan-2026-02-26.md`, `docs/reports/next-session-handoff-2026-02-26.md`, `docs/reports/next-session-prompt-2026-02-26.md`)
- [WG-4/P2] GitHub Actions QA Gate 초안 반영 (PR/push + fast QA + smoke QA) (`.github/workflows/qa-gate.yml`)
- [WG-2/P1] pre-user 스키마 자동 점검/적용 스크립트 추가 (`scripts/smoke/ensure-pre-user-schema.mjs`, `demo/package.json`)
- [WG-3/P1] 팀 시너지 리포트 v1 산출물 템플릿/경고 규칙/운영 콘솔 연계 범위 정의 (`docs/specs/team-synergy-metrics.md`)
- [운영/P0] 멀티에이전트 Go/No-Go 1차 판정 기록 완료 (`docs/reports/multi-agent-decision-2026-02-26.md`, 결과: No-Go)
- [운영/P0] 멀티에이전트 Go/No-Go 규칙/체크리스트 수립 (`docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`, `.agent/agent.md`, `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- 다음 세션 안전 재개용 핸드오프 문서 작성 (`docs/reports/next-session-handoff-2026-02-25.md`)
- 워크트리 안전 운영 규칙/시작·종료 절차를 런북에 고정 (`docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- `int-member-card` 통합 브랜치 작업을 `main`에 병합하고 통합 QA 통과 (`npm --prefix demo run qa:smoke`, 2026-02-25)
- [WG-0/P0] QA 명령 표준화 + admin 콘솔 스모크 자동화 추가 (`demo/package.json`, `scripts/smoke/admin-console-smoke.mjs`)
- [WG-1/P0] 관리자 UI 고도화 1차(검색/필터, 위험 액션 확인, 로딩 가드, 오류 UX 개선)
- [WG-2/P1] 멤버 카드 기반 스키마/권한/RPC/API 스캐폴드 반영 (`docs/specs/member-card-*`, `demo/src/api/apiClient.js`)
- 병렬 개발용 worktree/브랜치 초기화 + 런북 작성 (`.worktrees/*`, `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`)
- 등록자 계정 생성/관리자 비계정 데이터 등록 요구 검토 리포트 작성 (`docs/reports/review-registration-admin-data-entry-2026-02-24.md`)
- 우선순위 작업 그룹 기반 자동화 실행 계획 수립 (`docs/plans/automation-execution-plan-2026-02-24.md`)
- 세션 QA 실행 및 결과 문서화 (`docs/reports/qa-report-2026-02-24.md`)
- 데모 프리뷰 HTTP 200 스모크 재확인 (2026-02-24)
- `demo` 테스트 스크립트 부재 확인 및 자동화 갭 기록 (2026-02-24)
- 관리자 운영 콘솔 기초 화면 추가(사용자 관리, 팀 운영, 감사 로그 조회, 2026-02-23)
- Supabase SQL 업데이트 적용 완료(보정/승인 RPC + RLS)
- 관리자 보정/승인 흐름 정의 및 최소 구현
- 팀 시너지 지표 계산 로직(가중치/정규화) 정의 및 연동
- 회귀 테스트 실행 기록 작성(미실행/블로커)
- RLS 스모크 자동 테스트 통과(override/approve/source=manager, 2026-02-23)
- 데모 UI 기본 스모크 통과(build + preview HTTP 200, 2026-02-23)
- 설문/스킬 입력 → 저장 → 표시 스모크 통과
- Supabase Auth 로그인 연동 및 RLS 본인 쓰기 허용
- LLM 설문 문항 생성 프레임워크/시드/매핑 템플릿 정리
