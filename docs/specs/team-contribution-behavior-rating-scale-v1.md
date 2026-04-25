# Team Contribution Behavior Rating Scale v1 (AEB Draft, 2026-04-23)

## 1. Purpose

본 문서는 `team_contribution_balance` 모델 검증을 위해 manager/PM이 관찰 가능한 행동을 1~5점으로 기록하는 행동평가 척도 초안이다.

이 척도는 개인 평가 자동화가 아니다. 목적은 팀 구성 의사결정 보조 모델의 calibration evidence를 수집하는 것이다.

## 2. Rating Principles

- 평가자는 최근 프로젝트/TFT/스프린트에서 관찰한 행동만 기록한다.
- 성격, 태도, 잠재력, 호감도를 평가하지 않는다.
- 낮은 점수는 결함이 아니라 해당 기간에 관찰 근거가 약했다는 뜻이다.
- 가능한 경우 사건 로그 또는 예시를 함께 남긴다.
- 개인 인사평가/보상/채용 판단에 사용하지 않는다.

## 3. Rating Scale

공통 1~5 척도:

| Score | Meaning |
| --- | --- |
| 1 | 관찰되지 않음 또는 해당 기여가 거의 나타나지 않음 |
| 2 | 드물게 관찰됨. 상황 의존적이며 일관성이 낮음 |
| 3 | 필요한 수준에서 관찰됨. 평균적/상황 의존적 기여 |
| 4 | 자주 관찰됨. 팀에 명확한 도움을 줌 |
| 5 | 반복적으로 강하게 관찰됨. 팀 운영에 핵심 기여 |

보조 필드:

```text
rating_context
evidence_event
confidence
review_period_start
review_period_end
rater_role
```

## 4. Behavior Anchors

| Contribution key | Score 1 anchor | Score 3 anchor | Score 5 anchor |
| --- | --- | --- | --- |
| `idea_generation` | 새 대안이나 접근 제안이 거의 관찰되지 않음 | 필요한 경우 대안을 제시함 | 반복적으로 문제를 재정의하고 실행 가능한 새 방향을 제안함 |
| `critical_evaluation` | 리스크/근거 검토가 거의 관찰되지 않음 | 주요 결정 전에 기본 리스크를 확인함 | 중요한 누락/리스크를 사전에 발견하고 팀 의사결정을 개선함 |
| `execution_drive` | 장애물이나 일정 압박 상황에서 실행 주도 근거가 약함 | 맡은 범위에서 필요한 실행을 유지함 | 압박 상황에서도 우선순위를 정하고 실행 흐름을 지속적으로 회복시킴 |
| `implementation_structure` | 업무 분해/절차화/정리 기여가 거의 관찰되지 않음 | 필요한 수준에서 업무를 정리하고 진행함 | 복잡한 일을 구조화해 팀의 반복 실행과 handoff 품질을 높임 |
| `quality_completion` | 오류/누락/완료 품질 점검 근거가 약함 | 마감 전 필요한 확인을 수행함 | 반복적으로 중요한 오류나 누락을 발견하고 산출물 완성도를 높임 |
| `coordination` | 역할/일정/이해관계자 정렬 기여가 거의 관찰되지 않음 | 필요한 조율과 공유를 수행함 | 복잡한 이해관계자를 정렬하고 의사결정 지연을 줄임 |
| `relationship_support` | 갈등 완화나 발언 기회 보장 기여가 거의 관찰되지 않음 | 협업 과정에서 필요한 배려와 조율을 보임 | 갈등 상황에서 팀 발언과 협업 흐름을 안정적으로 회복시킴 |
| `external_exploration` | 외부 사례/고객/시장 단서 탐색이 거의 관찰되지 않음 | 필요한 경우 외부 정보를 찾아 공유함 | 반복적으로 외부 단서를 가져와 팀의 선택지를 넓힘 |
| `specialist_depth` | 전문 지식 기반 기여가 거의 관찰되지 않음 | 맡은 영역에서 필요한 전문 검토를 수행함 | 고난도 이슈에서 깊이 있는 전문 판단으로 팀의 문제 해결을 견인함 |

## 5. Rating Log Schema

운영 적용 전에는 CSV 또는 spreadsheet로 관리한다.

권장 컬럼:

```csv
subject_ref_type,subject_ref_id,team_id,project_id,contribution_key,rating_score,rating_context,evidence_event,confidence,review_period_start,review_period_end,rater_id,rater_role,rated_at
```

필드 규칙:

- `subject_ref_type`: `profile`, `pre_user`, `public_intake_submission`
- `contribution_key`: `team_contribution_balance` contribution key 중 하나
- `rating_score`: 1~5
- `confidence`: 0~1
- `evidence_event`: 가능하면 관찰된 사건/근거를 기록

## 6. Bias Controls

필수 주의:

- halo effect: 전반적 호감이 모든 점수를 높이지 않도록 한다.
- recency bias: 최근 사건 하나로 전체 기간을 대표하지 않는다.
- role opportunity bias: 역할상 관찰 기회가 없었던 contribution을 낮은 역량처럼 해석하지 않는다.
- conflict bias: 갈등 경험이 contribution 전체 평가를 왜곡하지 않게 한다.
- cultural bias: 직급/연차/발언 방식 차이를 기여 부족으로 단정하지 않는다.

권장 처리:

- 관찰 기회가 없으면 낮은 점수 대신 `not_observed` 옵션을 후속 버전에 추가 검토한다.
- rating score와 confidence를 함께 기록한다.
- 가능하면 2명 이상의 rater를 둔다.

## 7. Product Gate

이 rating scale이 제품 기능으로 연결되려면 아래가 필요하다.

1. human/domain review에서 행동 anchor가 이해 가능하다는 확인.
2. 최소 5개 팀 이상에서 pilot rating 수집.
3. rater 간 점수 차이와 comment 품질 검토.
4. public intake self-report와 manager/PM rating의 source agreement 분석.
5. project outcome과의 관계 검토.

## 8. Next Work

1. Review packet 기준으로 behavior anchor 검토를 실행한다: `docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`.
2. Behavior rating review template을 리뷰어별로 복제해 사용한다: `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`.
3. `not_observed` 처리 방식을 v1.1에서 추가할지 결정.
4. contribution key별 실제 사건 로그 예시를 수집.
5. pilot rating CSV template 작성.
6. team calibration profile과 연결할 confidence rule 정의.
