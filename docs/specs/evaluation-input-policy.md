# 평가 입력/표시 정책 (v1.0)

본 문서는 `self`/`manager` 입력 공존 환경에서 계산·표시·권한 규칙을 고정하기 위한 운영 기준이다.

기준일: 2026-02-27  
연계 문서: `docs/specs/access-control.md`, `docs/specs/phase-2-input-spec.md`, `docs/specs/api-contract-v0.md`

---

## 1) 목표
- 본인 입력(`self`)과 관리자 입력(`manager`)을 분리 저장한다.
- 조회 시점에 정책 기반 표시값을 계산해 일관된 의사결정을 지원한다.
- 비관리자에게 관리자 입력 원본이 과도하게 노출되지 않도록 기본 보호값을 유지한다.

## 2) 용어
- `self score`: `source=self` 데이터만으로 계산한 X/Y 점수
- `manager score`: `source=manager` 데이터만으로 계산한 X/Y 점수
- `weighted score`: self/manager 가중 합산 점수
- `operational score`: 현재 시스템의 기준 점수(`matrix_scores`)
- `display mode`: 화면/리포트에 노출할 점수 선택 규칙

## 3) 정책 기본값
| 구분 | 기본값 | 비고 |
|---|---|---|
| peer 화면(일반 사용자 간) | `self_only` | 기본 보호 정책 |
| user 본인 상세 | `self_only` | 관리자 입력 원본 비기본 |
| manager 운영 화면 | `weighted_mix` | 기본 가중치 적용 |
| admin 운영 화면 | `weighted_mix` | 필요 시 `manager_only` 허용 |
| 기본 가중치 | self 60 / manager 40 | 양쪽 점수가 모두 있을 때 |

## 4) 데이터 소스 및 선택 규칙
1. 성향 입력: `trait_responses.source in ('self','manager')`
2. 스킬 입력: `skill_assessments.source in ('self','manager')`
3. 동일 소스 다건 입력은 최신 레코드 우선(`responded_at`/`updated_at` 기준)
4. 둘 중 한 소스만 존재하면 해당 소스를 100%로 사용
5. 둘 다 없으면 점수 미계산 상태로 표시한다.

## 5) 계산 규칙
1. 정규화는 기존 규칙을 따른다.
   - Y: 1~5 응답 합산을 0~100으로 변환
   - X: proficiency 평균(1~10)을 0~100으로 변환
2. `weighted_mix` 공식:
   - `x = round(self_x * 0.6 + manager_x * 0.4, 2)`
   - `y = round(self_y * 0.6 + manager_y * 0.4, 2)`
3. manager 보정 RPC(`apply_matrix_override`)는 운영 점수 강제 수정 경로로 유지한다.
4. v1에서는 표시 계산이 운영 점수 원본을 자동 덮어쓰지 않는다(조회 시 계산 우선).
5. v1.1에서는 `get_matrix_view`에서 최신 source 기반 모드별 계산을 수행하고, source 부재 시 운영 점수 fallback을 유지한다.

## 6) 표시 모드 정의
- `self_only`: self score만 노출
- `weighted_mix`: self/manager 가중 합산 노출
- `manager_only`: manager score만 노출(관리자 전용)

### 표시 권한
- `user`
  - 본인: `self_only` 기본
  - 타인: `self_only`만
- `manager`
  - 관리 범위 사용자: `self_only`, `weighted_mix`, `manager_only`
- `admin`
  - 전체 사용자: 모든 모드

## 7) 정책 저장/변경 관리
v1 운영 규칙:
1. 기본 정책은 문서 고정값으로 시작한다.
2. 정책 변경은 `admin` 승인 + 변경 이력 기록 후 적용한다.
3. 변경 이력은 `admin_audit_log`에 `target_type='evaluation_policy'`로 기록한다.

v1.1 확장(후속 구현):
- `evaluation_display_policies` 테이블 추가
  - scope(`global|team`)
  - display_mode defaults
  - weight_self, weight_manager
  - enabled_at, updated_by

## 7-1) 운영 점수 동기화 전략 (v1.1)
1. 조회 정책(`get_matrix_view`)과 운영 점수(`matrix_scores`)는 기본적으로 분리 운영한다.
2. 운영 리포트/외부 연동에 운영 점수가 필요할 때 관리자 RPC로 명시 동기화한다.
   - RPC: `sync_matrix_scores_from_display(target_mode, target_user_id?)`
   - 기본 모드: `weighted_mix`
3. 동기화 실행 주체는 `manager/admin`으로 제한한다.
4. 동기화 결과(`computed_by`)는 `sync:{mode}` 형식으로 남긴다.
5. fallback 제거 상태(v1.2):
   - 클라이언트 조회 경로는 RPC 단일 경로로 전환 완료
   - 운영 전제: 모든 환경에 `display-mode-update` + `display-mode-aggregation-update` + `matrix-score-sync-update` 적용

## 8) API/RLS 반영 지침
1. 기존 입력 API는 `source` 필드를 유지한다.
2. 조회 API에 `display_mode` 파라미터를 추가하되 역할 기반 허용값을 강제한다.
3. 비관리자 요청에서 비허용 모드 지정 시 v1은 `self_only`로 정규화하고, v1.1에서 `403` 승격 여부를 결정한다.
4. 정책 변경 API는 `admin` 전용으로 제한한다.
5. 운영 점수 변경은 기존 RPC 경로만 허용한다.

## 9) UI/UX 지침
1. 사용자 화면 기본값은 `self_only` 고정
2. 관리자 화면에는 모드 토글(`self_only/weighted_mix/manager_only`) 제공
3. `weighted_mix` 사용 시 가중치와 기준 시점을 명시한다.
4. 관리자 입력이 없는 경우 "manager input unavailable" 상태 표시

## 10) QA 체크리스트
1. 비관리자가 manager 점수 원본에 접근할 수 없는지 확인
2. 가중치 계산이 소수점 2자리로 일관 처리되는지 확인
3. 단일 소스만 있을 때 fallback(100%) 동작 확인
4. 정책 변경 이벤트가 감사 로그에 남는지 확인
5. `qa:smoke` + 권한 회귀 테스트에서 기존 경로가 깨지지 않는지 확인

## 11) 변경 이력
- v1.0 (2026-02-27): 템플릿(v0)에서 운영 기준 문서로 확정
- v1.1 (2026-02-27): `get_matrix_view` 모드별 실집계(`weighted_mix`/`manager_only`) 1차 구현 및 fallback 규칙 명시
- v1.2 (2026-02-27): 클라이언트 조회를 RPC 단일 경로로 전환(legacy fallback 제거)
