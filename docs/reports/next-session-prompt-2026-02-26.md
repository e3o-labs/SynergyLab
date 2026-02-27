# 다음 세션 시작 프롬프트 (2026-02-26)

## Prompt A: 기본 재개 (단일 트랙 우선)
```text
다음 문서를 우선 읽고 현재 상태를 동기화한 뒤 작업 재개:
- docs/reports/next-session-handoff-2026-02-26.md
- docs/plans/next-session-execution-plan-2026-02-26.md
- docs/reports/multi-agent-decision-2026-02-26.md
- ROADMAP.md
- task.md
- CHANGELOG.md

오늘 목표:
1) WG-2 외부 블로커 해소
2) qa:rls -> qa:smoke 통과
3) 결과를 qa-report와 task/changelog에 반영

실행:
- npm --prefix demo run qa:rls
- npm --prefix demo run qa:smoke

실패 시 원인/다음 조치를 명확히 기록하고, 성공 시 Go/No-Go 재판정까지 진행.
```

## Prompt B: 병렬 전환 (조건부)
```text
아래 조건이 모두 충족되면 멀티에이전트 병렬 실행으로 전환:
- WG-2 qa:rls PASS
- qa:smoke PASS
- docs/reports/multi-agent-decision-2026-02-26.md 재판정 결과 Go

전환 시 규칙:
1) 각 트랙은 전용 branch/worktree에서만 작업
2) 공통 파일(README/ROADMAP/task/CHANGELOG)은 Integrator만 수정
3) merge 순서: WG-2 -> Policy -> Release -> WG-4 -> Integrator
4) 최종 qa:smoke 통과 후 상태 보고

트랙:
- Policy: docs/specs/evaluation-input-policy.md
- Release: LICENSE, SECURITY.md, CONTRIBUTING.md
- WG-4 Ops: 브랜치 보호 규칙 적용 가이드(협업/배포 전환 시 적용)
- Integrator: 공통 문서 최종 반영
```

## Prompt C: 병렬 실행 재개 (2026-02-27 기준)
```text
다음 문서를 읽고 Phase B 병렬 실행을 시작:
- docs/reports/next-session-handoff-2026-02-26.md
- docs/plans/next-session-execution-plan-2026-02-26.md
- docs/reports/multi-agent-decision-2026-02-26.md
- docs/reports/qa-report-2026-02-26.md
- task.md

현재 상태:
- `qa:rls` PASS
- `qa:smoke` PASS
- Go/No-Go = Go

오늘 목표:
1) Policy/Release/WG-4 Ops 트랙 산출물 작성
2) Integrator가 공통 문서(README/ROADMAP/task/CHANGELOG) 최종 반영
3) 최종 `npm --prefix demo run qa:smoke` 재확인 후 결과 보고

규칙:
1) 트랙별 전용 branch/worktree 사용
2) 공통 파일은 Integrator만 수정
3) merge 순서: WG-2 -> Policy -> Release -> WG-4 -> Integrator
```

## Prompt D: Policy 서버측 경로 후속 (2026-02-27 기준)
```text
다음 문서를 읽고 Policy 후속 작업을 단일 트랙으로 진행:
- docs/specs/display-mode-update-2026-02-27.sql
- docs/specs/display-mode-aggregation-update-2026-02-27.sql
- docs/specs/evaluation-input-policy.md
- docs/specs/api-contract-v0.md
- docs/reports/qa-report-2026-02-26.md
- task.md

현재 상태:
- `display_mode` 조회 경로는 RPC 우선(`/rpc/get_matrix_view`) + fallback 적용 완료
- `weighted_mix`/`manager_only` 실집계 SQL 1차 반영 완료
- `qa:smoke` PASS

오늘 목표:
1) `display_mode` 운영 점수(`matrix_scores`) 동기화 전략 확정
2) 클라이언트 fallback 제거 조건/시점 명시
3) `npm --prefix demo run qa:smoke` 재검증 후 문서(task/changelog/qa-report) 갱신
```
