# 프로젝트 완성 UAT 체크리스트 (2026-03-03)

## 1) 목적
- `docs/reports/project-complete-user-journey-2026-03-03.md`의 역할별 여정을 실제 검증 가능한 테스트 항목으로 전환한다.
- "완성" 판단을 감(感)이 아니라 증적 기반으로 수행한다.

## 2) 범위
- 역할:
  - 일반 사용자(`user`)
  - 등록자(`registrar`)
  - 관리자/매니저(`manager`, `admin`)
  - 운영 담당자(품질/배포)
- 시스템:
  - Demo UI (`demo/src/SynergyLabDashboard.jsx`)
  - Supabase SQL/RPC/RLS
  - QA 스모크 파이프라인 (`qa:smoke`)

## 3) 사전 조건
1. 최신 코드 기준 `main` 동기화 완료
2. 필수 환경변수 설정(`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, 테스트 계정)
3. DB 스키마 기준 반영:
  - `schema_migration_log` 포함 최신 스펙 반영
  - WG-3 v1.2는 승인 전이면 "드래프트 미적용" 상태 유지

## 4) UAT 공통 게이트
1. `npm --prefix demo run qa:smoke` PASS
2. 치명 이슈(데이터 손상/권한 우회/주요 플로우 실패) 0건
3. 주요 플로우 증적(스크린샷/로그/JSON 산출물) 확보

## 5) 역할별 체크리스트

### A. 일반 사용자(user)
1. 로그인 성공 및 본인 프로필 로드
2. 설문(Y축) 입력/저장 성공
3. 스킬(X축) 입력/저장 성공
4. 매트릭스에서 본인 점수 확인 가능
5. 팀 소속 시 팀 시너지 조회 가능(권한 범위 내)
6. 비권한 관리자 기능 접근 불가 확인

합격 기준:
- 입력-저장-조회 루프를 단독으로 1회 이상 완결

### B. 등록자(registrar)
1. pre-user 생성 가능
2. pre-user 목록/검색 가능
3. 계정 매핑 수행 가능(`map_pre_user_to_account`)
4. 매핑 이력 조회 가능
5. 매핑 후 제한(수정/재매핑 정책) 정상 동작

합격 기준:
- pre-user -> 매핑 -> 이력 확인까지 단절 없이 수행

### C. 관리자/매니저(manager/admin)
1. 사용자/팀/팀멤버 관리 가능
2. 팀 시너지 리포트 조회/재계산/이력 조회 가능
3. 경고/인사이트/분면 분포 표시 정상
4. 리포트 JSON 내보내기 정상(`summary`, `operator_feedback`)
5. 피드백 로그 누적/조회/내보내기/초기화 동작
6. v1.2 권고 표시(최근 30건 기준) 정상 렌더링

합격 기준:
- 운영 콘솔 핵심 플로우(조회/재계산/내보내기/피드백 루프) 완결

### D. 운영 담당자(품질/배포)
1. 비파괴 분석 흐름 실행
   - `analyze-team-synergy-feedback-log.mjs`
   - `generate-team-synergy-v12-candidates.mjs`
2. 후보안/드래프트 파일 생성 및 리뷰 기록
3. (승인 시) 적용 전 체크/롤백 계획 점검
4. QA 게이트 재실행 및 PASS 확인

합격 기준:
- 적용 전 의사결정 자료(권고안/후보안/드래프트/롤백 계획) 완비

## 6) End-to-End 시나리오 체크
1. pre-user 등록 -> 계정 매핑
2. 사용자 설문/스킬 입력
3. 관리자 팀 구성/리포트 재계산
4. 피드백 로그 누적 및 권고안 생성
5. 후보안 생성 후 승인 대기(미적용 유지)

합격 기준:
- 시나리오 전체가 오류 없이 1회 성공

## 7) 실패 분류 기준
- Critical:
  - 권한 우회, 데이터 손상, 핵심 경로 완전 실패
- Major:
  - 핵심 경로 부분 실패(우회 가능)
- Minor:
  - UI 문구/표시 불일치, 운영성 저하

## 8) 결과 기록 템플릿
- 실행 일시:
- 실행자:
- 환경(로컬/스테이징):
- 실행 커밋 SHA:
- 역할별 결과:
  - user: PASS/FAIL
  - registrar: PASS/FAIL
  - manager/admin: PASS/FAIL
  - ops: PASS/FAIL
- End-to-End 결과: PASS/FAIL
- 증적 링크/파일:
- 이슈 목록(심각도 포함):
- 최종 판정: Go / No-Go

## 9) 승인 규칙
1. Critical 0건 + 공통 게이트 PASS 시 Go
2. Critical 1건 이상 또는 공통 게이트 실패 시 No-Go
3. No-Go 시 수정 후 전체 UAT 재실행

