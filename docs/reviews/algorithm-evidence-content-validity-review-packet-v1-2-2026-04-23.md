# AEB Content Validity Review Packet v1.2 (2026-04-23)

## 1. Purpose

본 문서는 `Algorithm Evidence Item Bank v1.2` 후보 문항을 실제 리뷰 가능한 단위로 전환하기 위한 content validity review packet이다.

리뷰 목적은 문항을 제품 알고리즘으로 확정하는 것이 아니라, 각 문항이 의도한 구성개념을 중립적이고 실무적으로 측정할 수 있는지 검토하는 것이다.

적용 범위:

- 대상 문서: `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- 대상 문항: 27개 후보 문항
- 사전 점검: `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`
- 리뷰 로그 템플릿: `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`
- 통합 요약 템플릿: `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`
- 적용 단계: AEB L1 content validity
- 운영 DB 적용: 없음
- public intake 변경: 없음
- 운영 `matrix_scores` 자동 반영: 없음

## 2. Reviewer Roles

최소 리뷰어 수는 2명, 권장 리뷰어 수는 3~5명이다.

권장 구성:

- Product/PM reviewer: 제품 목적, 문항 이해도, 고객 설명 가능성 검토
- Field leader reviewer: 실제 팀 구성/TFT/구축사업 맥락에서 의미 있는 신호인지 검토
- Engineering lead reviewer: 개발/구축 실무 상황의 현실성 검토
- HRD/People reviewer: 평가 문항으로 오해될 위험, 사회적 바람직성 편향 검토
- External methods reviewer: 측정/검증 방법론 관점에서 구성개념과 해석 한계 검토

AEB L1 통과 전까지 external methods reviewer는 필수는 아니지만, SaaS evidence package로 확장하기 전에는 최소 1회 포함해야 한다.

## 3. Review Instructions

리뷰어는 각 문항을 독립적으로 평가한다. 먼저 다른 리뷰어의 점수를 보지 않고 1차 점수를 입력한다.

평가 시 전제:

- 문항은 개인을 선별하기 위한 도구가 아니다.
- 양쪽 anchor는 모두 실무적으로 유효해야 한다.
- 점수 방향은 좋고 나쁨이 아니라 응답 경향의 방향이다.
- 고객에게 설명 가능한 문장이어야 한다.
- 특정 직급, 직무, 조직문화에 과도하게 묶이면 감점한다.

리뷰어가 반드시 확인할 질문:

1. 이 문항은 해당 `construct_key`를 직접 반영하는가?
2. 응답자가 실제 업무 상황을 떠올릴 수 있는가?
3. 한쪽 anchor가 더 성숙하거나 좋아 보이도록 유도하지 않는가?
4. 특정 직무나 경력 수준에만 해당하지 않는가?
5. "좋은 사람처럼 보이는 답"을 유도하지 않는가?
6. 팀 구성 의사결정 보조에 실제로 해석 가능한 신호인가?
7. 문항/anchor 한국어가 짧고 명확한가?

## 4. Scoring Rubric

각 차원은 1~5점으로 평가한다.

| Score | Meaning |
| --- | --- |
| 1 | 사용할 수 없음. 구성개념과 맞지 않거나 강한 편향이 있음 |
| 2 | 큰 수정 필요. 의미는 있으나 현재 문장으로는 오해 위험이 큼 |
| 3 | 조건부 사용 가능. 수정 또는 추가 검토 필요 |
| 4 | 사용 가능. 작은 문구 조정만 필요 |
| 5 | 강하게 적합. 구성개념, 중립성, 실무 맥락이 명확함 |

평가 차원:

| Field | Type | Description |
| --- | --- | --- |
| `construct_relevance_score` | 1~5 | 문항이 해당 구성개념을 직접 반영하는가 |
| `clarity_score` | 1~5 | 문항과 양쪽 anchor를 쉽게 이해할 수 있는가 |
| `neutrality_score` | 1~5 | 어느 한쪽이 더 좋아 보이도록 유도하지 않는가 |
| `role_generality_score` | 1~5 | 특정 직무/직급에 과도하게 치우치지 않는가 |
| `social_desirability_risk` | low/medium/high | 사회적으로 바람직한 답을 고르게 만들 위험 |
| `team_context_relevance_score` | 1~5 | 팀 구성/협업 판단에 의미 있는 신호인가 |
| `korean_wording_clarity_score` | 1~5 | 한국어 표현이 자연스럽고 짧은가 |

Critical fields:

- `construct_relevance_score`
- `neutrality_score`
- `social_desirability_risk`
- `team_context_relevance_score`

## 5. Decision Rules

문항별 결정값은 `accept`, `revise`, `reject`, `needs_more_review` 중 하나다.

`accept` 조건:

- 숫자 점수 평균이 4.0 이상
- critical numeric field 중 3점 이하 없음
- `social_desirability_risk = low`
- 리뷰어 코멘트에 unresolved blocker 없음

`revise` 조건:

- 문항 의도는 유효하나 문구, anchor, 역할 일반성 중 하나 이상 수정 필요
- 숫자 점수 평균이 3.0 이상 4.0 미만
- `social_desirability_risk = medium`이지만 수정 가능

`reject` 조건:

- 구성개념과 맞지 않음
- 한쪽 anchor가 명백히 우월하게 보임
- `social_desirability_risk = high`
- 특정 직무/직급에 과도하게 의존
- 팀 구성 의사결정 보조에 해석 가치가 낮음

`needs_more_review` 조건:

- 리뷰어 간 판단이 크게 엇갈림
- 실무 맥락은 유효하지만 측정 관점 판단이 부족함
- 외부 방법론 리뷰가 필요한 문항

## 6. Review Workflow

1. Review packet freeze
2. Reviewer independent scoring
3. Review log consolidation
4. Disagreement review
5. Item revision
6. Final decision
7. Accepted item bank snapshot 생성

Freeze rule:

- 리뷰 시작 후에는 candidate key를 바꾸지 않는다.
- 문항이 수정되면 같은 key를 덮어쓰지 않고 revision note에 남긴다.
- 큰 의미 변경이 있으면 새 candidate key를 만든다.

Disagreement rule:

- critical field에서 리뷰어 간 점수 차이가 2점 이상이면 `needs_more_review`로 둔다.
- `social_desirability_risk`가 한 명이라도 `high`면 즉시 논의한다.
- 제품 관점과 측정 관점이 충돌하면 측정 관점의 제한 문구를 우선한다.

## 7. Reviewer Output

리뷰어는 문항별로 아래 정보를 남긴다.

```text
candidate_key
reviewer_id
reviewer_role
reviewed_at
construct_relevance_score
clarity_score
neutrality_score
role_generality_score
social_desirability_risk
team_context_relevance_score
korean_wording_clarity_score
review_comment
recommended_decision
revision_suggestion
```

통합 담당자는 아래 정보를 추가한다.

```text
decision
decision_reason
revision_note
resolved_by
resolved_at
```

## 8. L1 Exit Criteria

AEB L1 content validity 단계는 아래 조건을 만족해야 다음 단계로 넘어갈 수 있다.

- 27개 문항 전체에 대해 최소 2명 리뷰 완료
- construct별 최소 2개 이상 `accept` 또는 `revise` 후보 확보
- 각 domain별 rejected item 비율 검토
- high social desirability risk 문항 제거 또는 전면 수정
- accepted item bank snapshot 문서화
- 제품 표현 제한 유지 확인

L1을 통과해도 제품 알고리즘 검증이 끝난 것은 아니다. L2 early reliability에서 응답 분포, 문항 간 관계, straight-line/extreme response, source agreement를 별도로 확인해야 한다.
