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

## Status (2026-03-13)
- Phase 1: 스키마/권한/기본 백엔드 기반 구축 완료 + 멤버 카드/Pre-user 확장 SQL 적용 완료.
- Phase 2: 설문/스킬 입력 → 저장 → 표시 스모크 통과, 관리자 보정/승인 흐름은 운영 콘솔/스모크까지 1차 연계 완료.
- Phase 2 확장 설계: 실제 대상자 비회원 self 입력을 위한 public intake 설계안 추가(`pre_user + public invite token + staging write + admin review`) (`docs/specs/public-intake-survey.md`).
- WG-2: public intake Step 1 additive SQL/RPC 스캐폴드 추가(`public_intake_invites`, `public_intake_submissions`, summary RPC, source 보존형 `map_pre_user_to_account`) 및 DB ensure 자동 적용 목록 반영 (`docs/specs/public-intake-update-2026-04-06.sql`, `scripts/smoke/ensure-pre-user-schema.mjs`).
- WG-2: public intake 마무리 완료. 앱 공개 설문 페이지(`/public/intake/{token}`) + Edge Function submit 연동 + respondent name 저장 + 최근 제출 raw detail 조회를 기존 staging/admin review 흐름 위에 최소 변경으로 고정 (`demo/src/PublicIntakePage.jsx`, `supabase/functions/public-intake/index.ts`, `demo/src/SynergyLabDashboard.jsx`, `docs/specs/public-intake-update-2026-04-06.sql`).
- WG-2: 관리자 스모크/공개 설문 스모크를 respondent name + recent submission detail 검증까지 확장 (`scripts/smoke/admin-console-smoke.mjs`, `scripts/smoke/public-intake-smoke.mjs`).
- Phase 3: 매트릭스/레이더/팀 시뮬레이터 UI와 지표 계산 표시 완료, 팀 시너지 리포트 v1 산출물/경고 규칙 정의 완료(운영 콘솔 렌더링 구현 후속).
- Phase 4: 운영 콘솔 고도화 1차와 QA 게이트(`qa:smoke`) 통합 PASS 상태 확보, Phase B 문서 트랙(Policy/Release/WG-4 Ops) 착수 완료.
- 정책: `display_mode` 서버측 조회 경로 1차(RPC `get_matrix_view` + 모드 정규화 함수) 및 모드별 실산출 집계 1차(`weighted_mix`/`manager_only`) 연결 완료.
- WG-4: Branch Protection은 1인 개발(worktree + 수동 `qa:smoke`) 기준으로 조건부 보류, 협업/배포 전환 시 필수 적용.
- 성능: Vite manual chunk 분할 적용으로 빌드 청크 경고(>500 kB) 해소 완료.
- WG-3: 팀 시너지 리포트 v1 구현 1차(DB/RPC 스펙 + 운영 콘솔 리포트 조회/재계산/JSON 내보내기 UI) 반영 완료. 실환경 SQL 적용/검증 후 운영 고정 예정.
- WG-3: 팀 시너지 리포트 v1 SQL을 Supabase에 적용했고, 확장된 `qa:admin`/`qa:smoke`까지 PASS 확인.
- WG-2: `qa:rls`에 pre-user 권한 경계(일반/등록자/관리자) + `map_pre_user_to_account` 경로를 추가 검증했고 `qa:rls`/`qa:smoke` PASS 확인.
- WG-2: 운영 콘솔에 pre-user 스테이징 패널(조회/생성/계정매핑/매핑이력) 반영, `qa:admin`/`qa:smoke` PASS로 회귀 없음 확인.
- WG-3: 팀 시너지 리포트 운영 고정 v1.1(경고 `metric_key` 정합화 + JSON export 메타 포맷 개선) 반영, `qa:admin`/`qa:smoke` PASS 확인.
- WG-3: 운영 피드백 루프 보강(카테고리/메모 + 누적 로그 조회/내보내기)으로 v1.2 임계값 튜닝 입력 데이터 수집 경로 확보.
- WG-3: v1.2 튜닝 기준(최근 30건, 최소 8건, 카테고리 비율/평균 점수 기반 트리거)을 운영 콘솔/스펙에 고정.
- WG-3: 비파괴 권고안 생성 스크립트로 튜닝 분석 단계와 실제 적용 단계를 분리(안전 변경 파이프라인 구축).
- WG-3: 권고안 JSON을 보수/공격 임계값 후보안으로 변환하는 비파괴 후보 생성 스크립트 및 샘플 산출물 추가.
- WG-3: conservative v1.2 SQL 드래프트를 별도 파일로 작성(미적용)하여 적용 전 리뷰/승인 단계 분리.
- WG-3: `profiles` 기준으로 대시보드(시뮬레이션/조회)와 운영(실제 팀 관리) UX를 분리하고, 운영 팀 불러오기/대시보드 조합 저장 흐름을 1차 연결.
- 운영: `qa:ensure-db`를 통한 DB 스키마 자동 보정(다중 SQL + 적용 로그) 도입, DB URL 미설정 환경은 REST 마커 확인 모드로 안전 동작.
- 운영: `schema_migration_log`를 별도 SQL 스펙으로 분리해 수동/자동 경로 모두에서 동일 정의 사용.

## 체크포인트
- 각 Phase 완료 시 `docs/plans/regression-test-plan.md` 기준 회귀 테스트 수행
- 문서 최신화: `README.md`, `ROADMAP.md`, `CHANGELOG.md`
- 퍼블릭 공개는 MVP 게이트 충족 시에만 수행: `docs/plans/public-release-process.md`
- 멀티에이전트 실행 전 `docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`로 Go/No-Go 판정 및 기록

## Next (2026-03-13 우선순위)
- WG-2/P1: public intake 운영 고정 후속: 배포 환경의 SPA rewrite(`/public/intake/*`) 확인 + Edge Function `--no-verify-jwt` 배포 유지 점검 + 운영 문구 미세조정
- WG-3: 운영 고정 후속(실사용 피드백 수집 및 임계값/문구 미세조정, 필요 시 v1.2)
- WG-2/WG-3 확장(P2): `pre_user` 후보군 직접 팀 시뮬레이션 설계/후속 구현 준비 (`docs/plans/pre-user-team-simulation-plan-2026-03-13.md`)
- WG-4: 협업/배포 전환 시점에 GitHub Branch Protection `QA Gate` required checks 적용 및 검증 기록
- Release: `LICENSE` 라이선스 유형 최종 확정(법무/운영 승인) 및 공개 문구 정제
- 공개: MVP 게이트 충족 전까지 저장소 Private 유지, 충족 시 공개 프로세스 실행
