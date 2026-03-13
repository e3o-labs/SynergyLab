# Pre-user Team Simulation Expansion Plan (2026-03-13)

## 목적
- 관리자가 `pre_user` 단계에서 성향/스킬 정보를 직접 입력한 뒤,
- 실제 회원가입/계정 매핑 전에도 후보군 단위 팀 빌딩 시뮬레이션을 수행할 수 있게 확장한다.

## 현재 제약
- 실제 팀 저장은 `teams` / `team_members.user_id -> profiles.id` 기준이다.
- 팀 시너지 RPC(`get_team_synergy_report`, `recompute_team_synergy_report`)도 `profiles` + `matrix_scores` 기준이다.
- 따라서 현재 `pre_user`는 staging 용도이며, 직접 팀 시뮬레이션 대상이 아니다.

## 설계 원칙
- 기존 `profiles` 기반 운영 팀 흐름은 유지한다.
- `pre_user` 후보군 시뮬레이션은 별도 확장으로 추가한다.
- 현재 운영 팀/리포트 로직을 깨지 않도록 `draft/simulation` 경로와 `saved/operations` 경로를 분리한다.

## 범위
1. `pre_user` 후보군 점수화
- `pre_trait_responses`, `pre_skill_assessments`에서 후보용 X/Y 요약값을 만들 수 있어야 한다.
- 필요 시 `pre_matrix_scores` 또는 후보용 RPC/view를 추가한다.

2. 후보군 팀 시뮬레이션
- 실제 `teams/team_members`에 쓰지 않고도 후보군 조합별 시너지 결과를 산출할 수 있어야 한다.
- 입력은 `pre_user_id[]` 또는 후보 카드 배열 기반으로 받는다.

3. 운영 UI 연계
- 운영자는 `pre_user` 목록에서 후보를 선택하고 시뮬레이션한다.
- 시뮬레이션 결과는 저장 전까지 운영 팀과 분리한다.
- 필요 시 “운영 팀으로 승격” 또는 “계정 매핑 후 실제 팀 생성” 흐름을 제공한다.

## 제안 단계
### Step 1. 후보군 점수 산출 계층 추가
- `pre_user`용 X/Y 산출 규칙 정의
- 후보군 점수 조회 RPC 또는 view 추가
- 기존 `matrix_scores` 로직과 규칙 차이가 생기면 문서화

### Step 2. Draft 팀 시뮬레이션 RPC 추가
- 예: `get_candidate_team_synergy_report(pre_user_ids uuid[])`
- 출력 포맷은 기존 `get_team_synergy_report`와 최대한 맞춘다.
- 운영 팀 저장 없이 경고/인사이트/분면 분포를 반환한다.

### Step 3. 운영 대시보드 후보군 UI 추가
- `pre_user` 후보 선택
- 후보 조합 시뮬레이션
- 결과 그래프/리포트 표시
- 실제 운영 팀 저장과 구분되는 문구/상태 표시

### Step 4. 승격 흐름 정의
- 후보군 시뮬레이션 결과에서 실제 팀으로 전환할 때,
  - 계정 매핑 완료 후 `profiles` 기반 운영 팀으로 복사하거나
  - 후보 조합을 템플릿으로 저장하는 방식 중 하나를 선택

## 리스크
- `pre_user`와 `profiles`의 점수 규칙이 달라지면 결과 해석이 흔들릴 수 있다.
- 후보군 시뮬레이션과 실제 운영 팀 리포트가 분리되지 않으면 UX 혼선이 커진다.
- 기존 WG-2/WG-3 QA 경로를 다시 넓혀야 하므로 회귀 범위가 커진다.

## 우선순위 판단
- 현재 우선순위: `P2`
- 이유:
  - 현재 시연/검증은 `profiles` 기반으로 이미 가능하다.
  - 기능 확장 가치가 크지만, 현재 운영 경로의 안정화보다 우선하지 않는다.
  - 스키마/RPC/UI/QA를 모두 건드리는 확장 작업이라 독립 트랙으로 다루는 것이 안전하다.

## 선행 조건
- 현재 `profiles` 기반 대시보드/운영 팀 흐름 안정화 완료
- 운영 팀 리포트 v1/v1.2 방향 고정
- `pre_user` 입력 데이터 품질 기준(필수/선택 항목) 합의

## 완료 기준
- 회원가입 전 `pre_user` 후보군만으로 팀 시뮬레이션 가능
- 실제 운영 팀과 후보군 시뮬레이션이 UI/데이터상 명확히 분리
- QA에서 `profiles` 경로와 `pre_user` 경로 모두 회귀 없이 통과
