# Algorithm Evidence Item Review Log v1 (AEB Draft, 2026-04-23)

## 1. Purpose

본 문서는 AEB v1.2 item bank의 content validity review 결과를 기록하기 위한 로그 스펙이다. 운영 DB 적용 전에는 Markdown table, CSV, spreadsheet 중 하나로 관리할 수 있다.

이 스펙은 데이터 수집 형식을 정의할 뿐이며 public intake, staging write, admin review, `matrix_scores`를 변경하지 않는다.

실행 템플릿:

- Reviewer-level template: `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`
- Candidate-summary template: `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`

## 2. Review Log Grain

기본 grain은 `candidate_key + reviewer_id` 1행이다.

즉, 하나의 문항을 3명이 검토하면 3개 row가 생성된다. 이후 통합 담당자가 candidate 단위 summary를 별도로 만든다.

## 3. Reviewer-Level Columns

| Column | Type | Required | Rule |
| --- | --- | --- | --- |
| `candidate_key` | text | yes | item bank의 candidate key와 일치 |
| `reviewer_id` | text | yes | 개인 식별 대신 내부 reviewer code 사용 가능 |
| `reviewer_role` | text | yes | `product_pm`, `field_leader`, `engineering_lead`, `hrd_people`, `external_methods`, `other` |
| `reviewed_at` | timestamp | yes | ISO 8601 권장 |
| `construct_relevance_score` | integer | yes | 1~5 |
| `clarity_score` | integer | yes | 1~5 |
| `neutrality_score` | integer | yes | 1~5 |
| `role_generality_score` | integer | yes | 1~5 |
| `social_desirability_risk` | text | yes | `low`, `medium`, `high` |
| `team_context_relevance_score` | integer | yes | 1~5 |
| `korean_wording_clarity_score` | integer | yes | 1~5 |
| `review_comment` | text | no | 근거 중심 코멘트 |
| `recommended_decision` | text | yes | `accept`, `revise`, `reject`, `needs_more_review` |
| `revision_suggestion` | text | no | revise 또는 needs_more_review 시 권장 |

## 4. Candidate Summary Columns

통합 summary grain은 `candidate_key` 1행이다.

| Column | Type | Required | Rule |
| --- | --- | --- | --- |
| `candidate_key` | text | yes | item bank key |
| `reviewer_count` | integer | yes | 최소 2 |
| `avg_construct_relevance_score` | numeric | yes | reviewer average |
| `avg_clarity_score` | numeric | yes | reviewer average |
| `avg_neutrality_score` | numeric | yes | reviewer average |
| `avg_role_generality_score` | numeric | yes | reviewer average |
| `max_social_desirability_risk` | text | yes | `low`, `medium`, `high` 중 최대 위험 |
| `avg_team_context_relevance_score` | numeric | yes | reviewer average |
| `avg_korean_wording_clarity_score` | numeric | yes | reviewer average |
| `critical_flag_count` | integer | yes | critical rule 위반 수 |
| `disagreement_flag` | boolean | yes | critical field 점수차 2 이상 |
| `decision` | text | yes | `accept`, `revise`, `reject`, `needs_more_review` |
| `decision_reason` | text | yes | 결정 근거 |
| `revision_note` | text | no | 수정 방향 또는 새 candidate 필요 여부 |
| `resolved_by` | text | no | 통합 담당자 |
| `resolved_at` | timestamp | no | ISO 8601 권장 |

## 5. Derived Rules

### 5-1. Average score

```text
avg_numeric_score =
  average(
    construct_relevance_score,
    clarity_score,
    neutrality_score,
    role_generality_score,
    team_context_relevance_score,
    korean_wording_clarity_score
  )
```

### 5-2. Critical flag

```text
critical_flag_count =
  count(construct_relevance_score <= 3)
  + count(neutrality_score <= 3)
  + count(team_context_relevance_score <= 3)
  + count(social_desirability_risk = 'high')
```

### 5-3. Disagreement flag

```text
disagreement_flag =
  true if max(score) - min(score) >= 2
  for any critical numeric field
```

Critical numeric fields:

- `construct_relevance_score`
- `neutrality_score`
- `team_context_relevance_score`

## 6. Decision Derivation

The final `decision` is human-reviewed, but the suggested decision can be derived as follows.

```text
accept if
  reviewer_count >= 2
  and avg_numeric_score >= 4.0
  and critical_flag_count = 0
  and max_social_desirability_risk = 'low'
  and disagreement_flag = false

revise if
  reviewer_count >= 2
  and avg_numeric_score >= 3.0
  and max_social_desirability_risk != 'high'
  and decision is not accept

reject if
  max_social_desirability_risk = 'high'
  or avg_construct_relevance_score < 3.0
  or avg_team_context_relevance_score < 3.0

needs_more_review if
  reviewer_count < 2
  or disagreement_flag = true
  or rules conflict
```

## 7. CSV Header

Reviewer-level CSV header:

```csv
candidate_key,reviewer_id,reviewer_role,reviewed_at,construct_relevance_score,clarity_score,neutrality_score,role_generality_score,social_desirability_risk,team_context_relevance_score,korean_wording_clarity_score,review_comment,recommended_decision,revision_suggestion
```

Candidate summary CSV header:

```csv
candidate_key,reviewer_count,avg_construct_relevance_score,avg_clarity_score,avg_neutrality_score,avg_role_generality_score,max_social_desirability_risk,avg_team_context_relevance_score,avg_korean_wording_clarity_score,critical_flag_count,disagreement_flag,decision,decision_reason,revision_note,resolved_by,resolved_at
```

## 8. Product Safety Notes

- Review log는 알고리즘 검증 자료이지 고객용 결과 리포트가 아니다.
- 리뷰 통과는 content validity 통과일 뿐, reliability나 outcome validity를 의미하지 않는다.
- accepted item도 public intake 운영 설문에 바로 연결하지 않는다.
- 파일럿 전까지 점수화 결과는 staging/advisory 해석 범위에만 둔다.
