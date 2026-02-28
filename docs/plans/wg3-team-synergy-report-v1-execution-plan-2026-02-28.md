# WG-3 Team Synergy Report v1 실행 계획 (2026-02-28)

## 1) 목적
- 우선순위 1번 항목인 **WG-3 팀 시너지 리포트 v1(운영 콘솔 렌더링/저장/내보내기)**를 완료한다.
- 현재 프론트 계산 중심 상태를 **운영 저장/이력/내보내기 가능한 v1 운영 상태**로 전환한다.

## 2) 현재 상태 요약
1. 계산 규칙/경고 규칙/리포트 템플릿은 정의 완료
   - `docs/specs/team-synergy-metrics.md`
2. 대시보드(팀 시뮬레이터)에서 프론트 계산/표시는 동작
   - `demo/src/SynergyLabDashboard.jsx`
3. DB에는 `team_synergy_scores`, `team_synergy_history` 테이블이 있으나
   - 운영 저장용 RPC/쓰기 경로가 미구현
   - `apiClient`에 팀 시너지 전용 API 메서드 없음

## 3) 완료 범위 (v1)
1. 운영 콘솔에서 팀 단위 시너지 리포트 조회
2. 운영 콘솔에서 리포트 재계산/저장
3. 운영 콘솔에서 JSON 내보내기
4. QA 스모크 통과 + 문서 동기화

## 4) 제외 범위 (v1 이후)
1. PDF 생성
2. Slack/Email 자동 알림
3. 시점별 diff 시각화

## 5) 구현 단계

### Phase A. DB/RPC 기반 마련
1. SQL 업데이트 파일 추가
   - 파일명: `docs/specs/team-synergy-report-update-2026-02-28.sql`
2. 핵심 함수 구현
   - `get_team_synergy_report(team_id uuid)`:
     - active team member + matrix 점수 기반 계산
     - `score_total`, `balance_index`, `role_diversity`, `psychological_safety_proxy`
     - `quadrant_distribution`, `warnings`, `insight_summary`, `generated_at`, `member_count`
   - `recompute_team_synergy_report(team_id uuid, reason text default null)`:
     - manager/admin 권한 체크
     - `team_synergy_scores` upsert
     - `team_synergy_history` insert
3. 권한
   - 조회: 기존 select 정책 유지
   - 저장: RPC 경유(`security definer`) 중심으로 제한

### Phase B. API 클라이언트
1. `demo/src/api/apiClient.js` 메서드 추가
   - `getTeamSynergyReport(teamId)`
   - `recomputeTeamSynergyReport({ teamId, reason })`
   - `getTeamSynergyHistory(teamId, limit?)`

### Phase C. 운영 콘솔 UI
1. Admin 화면에 "팀 시너지 리포트 v1" 섹션 추가
2. 표시 항목
   - 총점 + 3개 하위 지표
   - 분면 분포
   - warnings 목록(severity, message, suggested_action)
   - `generated_at`, `member_count`
3. 동작
   - 재계산 버튼(선택 reason 입력)
   - JSON 내보내기 버튼(브라우저 다운로드)

### Phase D. QA/문서
1. `npm --prefix demo run qa:smoke` PASS
2. 필요 시 관리자 스모크에 시너지 리포트 조회/재계산 시나리오 추가
3. 문서 동기화
   - `docs/specs/api-contract-v0.md`
   - `docs/specs/team-synergy-metrics.md` (필요 시 v1.1)
   - `task.md`, `ROADMAP.md`, `CHANGELOG.md`, `docs/reports/qa-report-2026-02-26.md`

## 6) 수용 기준 (DoD)
1. 운영 콘솔에서 팀 선택 시 최신 리포트가 표시된다.
2. 재계산 시 DB(`team_synergy_scores`, `team_synergy_history`)가 갱신된다.
3. JSON 내보내기 결과가 `team-synergy-report-v1` 템플릿 필드를 포함한다.
4. `qa:smoke`가 PASS한다.
5. 변경 사항이 문서/체인지로그에 반영된다.

## 7) 리스크와 대응
1. 리스크: 팀 멤버/점수 데이터 누락
   - 대응: 계산 시 결측 fallback(0) + warning 메시지 추가
2. 리스크: 권한 경계 누락
   - 대응: recompute RPC 내 manager/admin 강제
3. 리스크: UI/DB 계산 불일치
   - 대응: DB 함수를 단일 기준으로 두고 UI는 함수 결과 렌더링

## 8) 실행 순서 체크리스트
- [ ] Phase A SQL 작성/적용
- [ ] Phase B API 클라이언트 연동
- [ ] Phase C 운영 콘솔 UI 연동
- [ ] Phase D QA/문서 완료

## 9) 사용자 수동 작업(필요 시점)
1. SQL 완성 후 Supabase SQL Editor에서 `team-synergy-report-update-2026-02-28.sql` 실행
2. 적용 후 검증 쿼리 결과 공유
