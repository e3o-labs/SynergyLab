# Team Contribution Balance Review Packet v1 (2026-04-23)

## 1. Purpose

본 문서는 `team_contribution_balance` 모델 후보를 human/domain review 가능한 단위로 전환하기 위한 리뷰 패킷이다.

리뷰 목적:

- contribution key가 팀 구성 의사결정 보조에 실무적으로 의미 있는지 확인한다.
- AEB item mapping, Big Five 가설, manager/PM 행동평가, project outcome 후보가 과도한 추론 없이 연결되는지 확인한다.
- 행동평가 anchor가 관찰 가능한 행동으로 표현되어 있는지 확인한다.

이 리뷰는 제품 운영 적용이 아니다.

- 운영 DB 적용 없음.
- public intake 변경 없음.
- 운영 `matrix_scores` 자동 반영 없음.
- Belbin 공식 역할/검사/SPI 구현 아님.

## 2. Review Targets

대상 문서:

- Model: `docs/specs/team-contribution-balance-model-v1.md`
- Mapping: `docs/specs/team-contribution-balance-mapping-v1.md`
- Behavior rating scale: `docs/specs/team-contribution-behavior-rating-scale-v1.md`
- External evidence draft: `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`

리뷰 템플릿:

- Mapping review template: `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`
- Behavior rating review template: `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`

## 3. Reviewer Roles

최소 리뷰어 수는 2명, 권장 리뷰어 수는 3~5명이다.

권장 reviewer role:

- `product_pm`: 제품 설명 가능성, 고객 리포트 안전성
- `field_leader`: TFT/구축사업/스타트업 팀 구성 실무성
- `engineering_lead`: 개발/기술 협업 상황의 현실성
- `hrd_people`: 행동평가 오해, 평가/인사 도구화 위험
- `methods_reviewer`: 구성개념, source 분리, evidence claim 제한

## 4. Mapping Review Rubric

각 contribution key mapping을 1~5점으로 평가한다.

| Field | Meaning |
| --- | --- |
| `contribution_clarity_score` | contribution key의 의미가 명확한가 |
| `item_mapping_relevance_score` | AEB item 후보가 해당 contribution을 직접 반영하는가 |
| `big_five_crosswalk_safety_score` | Big Five 가설이 과도한 성격 추정처럼 보이지 않는가 |
| `behavior_rating_observability_score` | manager/PM이 실제 행동으로 관찰 가능한가 |
| `outcome_collectability_score` | project outcome 후보가 실제로 수집 가능한가 |
| `product_language_safety_score` | 낮은 신호가 결함/우열처럼 표현되지 않는가 |

`evidence_risk`:

- `low`: 제한 문구와 source 분리가 충분함
- `medium`: 일부 문구/매핑 수정 필요
- `high`: 자동 판단 또는 과대 주장 위험이 큼

## 5. Behavior Anchor Review Rubric

각 contribution key의 1점/3점/5점 anchor를 평가한다.

| Field | Meaning |
| --- | --- |
| `score_1_anchor_clarity` | 1점 anchor가 관찰 부족 또는 낮은 빈도를 명확히 표현하는가 |
| `score_3_anchor_clarity` | 3점 anchor가 평균적/필요 수준 기여로 표현되는가 |
| `score_5_anchor_clarity` | 5점 anchor가 반복적 강한 기여로 표현되는가 |
| `observability_score` | 평가자가 실제 사건/행동으로 기록할 수 있는가 |
| `bias_risk` | halo, recency, role opportunity, conflict, cultural bias 위험 |
| `not_observed_need` | 관찰 기회 없음 옵션이 필요한가 |

## 6. Decision Rules

`recommended_decision` 후보:

- `accept`: 현재 문구로 human/domain review 통과 후보
- `revise`: 의미는 유효하나 문구/anchor/mapping 수정 필요
- `reject`: contribution key 또는 mapping 자체가 부적절
- `needs_more_review`: 리뷰어 간 판단 차이 또는 추가 방법론 검토 필요

`accept` 조건:

- 모든 numeric score 평균 4.0 이상
- critical field 3점 이하 없음
- `evidence_risk != high`
- 제품 문구가 자동 판단/우열 비교로 읽히지 않음

Critical fields:

- `item_mapping_relevance_score`
- `behavior_rating_observability_score`
- `product_language_safety_score`
- `evidence_risk`

## 7. Review Workflow

1. Review packet freeze.
2. 리뷰어별 mapping template 독립 작성.
3. 리뷰어별 behavior rating template 독립 작성.
4. reviewer-level log 통합.
5. contribution key별 disagreement 확인.
6. `accept`, `revise`, `reject`, `needs_more_review` 결정.
7. revised mapping/model snapshot 작성.

Disagreement rule:

- critical numeric field에서 리뷰어 간 2점 이상 차이가 나면 `needs_more_review`.
- `evidence_risk = high`가 하나라도 있으면 revise/reject 논의.
- `not_observed_need = yes`가 과반이면 rating scale v1.1에서 `not_observed`를 추가한다.

## 8. L1 Exit Criteria

`team_contribution_balance` L1 content review 후보 조건:

- 9개 contribution key 전체에 대해 최소 2명 리뷰 완료.
- contribution key별 mapping decision 기록.
- behavior anchor별 review decision 기록.
- high evidence risk 항목 제거 또는 revision note 작성.
- 낮은 contribution 신호가 결함처럼 표현되지 않도록 reporting wording 확인.
- 운영 `matrix_scores` 자동 반영 금지 유지.

L1을 통과해도 reliability나 field utility가 검증된 것은 아니다. 파일럿 응답, manager/PM rating, project outcome 연결은 후속 L2/L3에서 별도로 검증한다.

## 9. Next Output

리뷰 실행 후 다음 산출물을 만든다.

- `docs/reviews/team-contribution-balance-mapping-review-v1-YYYY-MM-DD.csv`
- `docs/reviews/team-contribution-behavior-rating-review-v1-YYYY-MM-DD.csv`
- `docs/reviews/team-contribution-balance-review-summary-v1-YYYY-MM-DD.md`
- revised model snapshot if needed
