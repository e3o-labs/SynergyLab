# ROADMAP

이 로드맵은 `docs/plans/mvp-roadmap.md`와 통합 개념서(`docs/concepts/skill-trait-synergy.md`)를 기준으로 정리된 MVP 단계 계획입니다.

## MVP Phase Plan

### Phase 1: 데이터 모델 & 백엔드 기반
- 백엔드 선정: Supabase(클라우드) 우선
- 스키마 정의: Users, Teams, Team_Members, Trait_Surveys/Questions/Responses, Skill_Assessments/Items, Matrix_Scores/History, Team_Synergy_Scores/History, Admin_Audit_Log
- API 계약 v0 정의 (사용자/설문/스킬/매트릭스/팀 시너지/감사 로그)
- RLS/권한 정책 초안

**산출물**
- `docs/specs/data-model.md`
- `docs/specs/api-contract-v0.md`
- Supabase 프로젝트(클라우드)

### Phase 2: 입력 시스템 (설문 + 스킬)
- Y축 설문 UI 및 응답 저장
- X축 스킬 입력 UI 및 저장
- 관리자 보정/승인 흐름
- LLM 설문 문항 생성 프레임워크

**산출물**
- 설문/스킬 입력 화면
- 점수 계산/정규화 로직
- `docs/specs/survey-llm-framework.md`
- `docs/specs/survey-ui-map-template.json`

### Phase 3: 시각화 대시보드
- 매트릭스(산점도) 렌더링
- 사용자 선택 시 레이더 차트
- 팀 구성 시너지 지표 표시(분면 균형/역할 분포/성향 분산)

**산출물**
- 대시보드 연결(/matrix)
- 팀 시너지 계산 결과 표시

### Phase 4: 관리자 & 팀 운영
- 관리자 UI (CRUD, 감사 로그)
- 팀 시나리오 저장/비교
- 시너지 리포트(초기 버전)

**산출물**
- `/admin` 운영 콘솔
- 팀 시너지 분석 리포트

## Status (2026-02-23)
- Phase 1: 스키마/권한/기본 백엔드 기반 구축 완료.
- Phase 2: 설문/스킬 입력 → 저장 → 표시 스모크 통과, 관리자 보정/승인 흐름 스펙 + RPC 정의 완료(운영 UI는 후속).
- Phase 3: 매트릭스/레이더/팀 시뮬레이터 UI 완료, 팀 시너지 지표 계산 로직 정의 및 데모 표시 완료(백엔드 연동은 후속).
- Phase 4: 운영 콘솔 기초 화면 착수(사용자 관리/팀 운영/감사 로그 조회), 상세 CRUD/리포트 고도화는 후속.

## 체크포인트
- 각 Phase 완료 시 `docs/plans/regression-test-plan.md` 기준 회귀 테스트 수행
- 문서 최신화: `README.md`, `ROADMAP.md`, `CHANGELOG.md`

## Next (계획: 평가 데이터 분리/정책화)
- **입력 데이터 이중화**
  - 동일 사용자에 대해 `self`/`manager` 입력 공존
  - 입력자 가중치/타임스탬프 기반 누적 기록
- **분석/산출 기준 확장**
  - 평균/최저/최고/가중치 등 산출 규칙 선택
  - 팀/조직 단위 정책으로 계산 기준 고정
- **표시 정책 옵션화**
  - 팀원에게 표시 범위 선택: self만 / 혼합 / 관리자 선택값
  - 정책 변경 이력 및 권한 기준 정리
- **사용자 전용 입력/조회 분리**
  - 팀원 로그인 → 본인 입력 및 개인 그래프(InBody 방식)
  - 관리자/매니저 화면과 사용자 화면 분리
