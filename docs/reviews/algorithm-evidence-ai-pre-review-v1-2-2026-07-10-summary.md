# Algorithm Evidence AI Pre-Review Summary (v1.2 item bank)

- Generated at: 2026-07-10T04:50:51.775Z
- Protocol: `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md` (prompt_version `aeb-ai-reviewer-protocol-v1`)
- Persona source: `nvidia/Nemotron-Personas-Korea` (CC-BY-4.0, https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea)
- Model: `claude-fable-5`

**Evidence limitation**: 이 결과는 AI synthetic pre-review이며 human content validity evidence를 대체하지 않는다. accepted item 확정, 운영 설문 반영, 개인 평가 목적으로 사용할 수 없다. 분류 상태는 human review 우선순위 안내용이다.

## Reviewer role coverage

| Reviewer role | Review count |
| --- | --- |
| product_pm | 27 |
| field_leader | 27 |
| engineering_lead | 27 |
| hrd_people | 27 |
| external_methods | 27 |

## Candidate classification

- `ai_pre_review_high_risk` (2): rule_flexibility_legacy_01, process_improvement_legacy_01
- `ai_pre_review_needs_human_review` (7): refactor_risk_legacy_01, learning_orientation_legacy_01, refactor_risk_candidate_03, tech_adoption_candidate_03, ambiguity_response_candidate_03, refactor_risk_candidate_02, rule_flexibility_candidate_03
- `ai_pre_review_revise_first` (7): release_risk_legacy_01, change_response_legacy_01, tech_adoption_legacy_01, learning_orientation_candidate_03, ideation_style_legacy_01, ambiguity_response_legacy_01, rule_flexibility_candidate_02
- `ai_pre_review_low_risk` (11): ideation_style_candidate_03, process_improvement_candidate_03, learning_orientation_candidate_02, process_improvement_candidate_02, release_risk_candidate_02, tech_adoption_candidate_02, change_response_candidate_03, ambiguity_response_candidate_02, change_response_candidate_02, ideation_style_candidate_02, release_risk_candidate_03

## Candidate scores (mean of 6 numeric dimensions, ascending)

| Candidate | Overall mean | Construct | Neutrality | Team context | Risk (high/med) | Decisions (a/r/j/n) | Classification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `refactor_risk_legacy_01` | 3.1 | 4 | 2.8 | 3.8 | 0/3 | 0/4/0/1 | needs_human_review |
| `rule_flexibility_legacy_01` | 3.37 | 4 | 2.8 | 4 | 1/4 | 0/4/1/0 | high_risk |
| `release_risk_legacy_01` | 3.5 | 4 | 3.2 | 4 | 0/2 | 0/5/0/0 | revise_first |
| `change_response_legacy_01` | 3.53 | 4 | 3 | 4.2 | 0/5 | 0/5/0/0 | revise_first |
| `tech_adoption_legacy_01` | 3.57 | 4.2 | 3.6 | 4 | 0/1 | 0/5/0/0 | revise_first |
| `learning_orientation_legacy_01` | 3.63 | 4 | 3.6 | 2.8 | 0/2 | 0/4/0/1 | needs_human_review |
| `process_improvement_legacy_01` | 3.7 | 4 | 2.4 | 4 | 2/3 | 0/3/2/0 | high_risk |
| `refactor_risk_candidate_03` | 3.7 | 4 | 4 | 4.2 | 0/0 | 1/4/0/0 | needs_human_review |
| `learning_orientation_candidate_03` | 3.83 | 4 | 4 | 3.8 | 0/0 | 2/3/0/0 | revise_first |
| `ideation_style_legacy_01` | 3.93 | 4 | 4 | 4.2 | 0/0 | 2/3/0/0 | revise_first |
| `ambiguity_response_legacy_01` | 3.97 | 4.4 | 4 | 4 | 0/0 | 3/2/0/0 | revise_first |
| `rule_flexibility_candidate_02` | 3.97 | 4.4 | 4 | 4.4 | 0/0 | 2/3/0/0 | revise_first |
| `tech_adoption_candidate_03` | 4.03 | 4 | 4 | 4 | 0/0 | 3/2/0/0 | needs_human_review |
| `ambiguity_response_candidate_03` | 4.03 | 3.6 | 4 | 4.6 | 0/0 | 3/0/0/2 | needs_human_review |
| `refactor_risk_candidate_02` | 4.07 | 4.4 | 4.2 | 4 | 0/0 | 4/0/0/1 | needs_human_review |
| `ideation_style_candidate_03` | 4.07 | 4.2 | 4 | 4 | 0/0 | 5/0/0/0 | low_risk |
| `process_improvement_candidate_03` | 4.13 | 4 | 4 | 4 | 0/0 | 5/0/0/0 | low_risk |
| `learning_orientation_candidate_02` | 4.13 | 4.4 | 4 | 3.8 | 0/0 | 4/1/0/0 | low_risk |
| `process_improvement_candidate_02` | 4.17 | 4.8 | 4 | 4 | 0/0 | 5/0/0/0 | low_risk |
| `release_risk_candidate_02` | 4.17 | 5 | 4.4 | 4.2 | 0/0 | 4/1/0/0 | low_risk |
| `tech_adoption_candidate_02` | 4.2 | 5 | 4.2 | 4.2 | 0/0 | 4/1/0/0 | low_risk |
| `change_response_candidate_03` | 4.27 | 4.2 | 4 | 4.6 | 0/0 | 5/0/0/0 | low_risk |
| `rule_flexibility_candidate_03` | 4.3 | 4 | 3.8 | 4.8 | 0/0 | 3/2/0/0 | needs_human_review |
| `ambiguity_response_candidate_02` | 4.37 | 5 | 4 | 4.2 | 0/0 | 5/0/0/0 | low_risk |
| `change_response_candidate_02` | 4.4 | 5 | 4.2 | 4.8 | 0/0 | 5/0/0/0 | low_risk |
| `ideation_style_candidate_02` | 4.4 | 4.8 | 4.2 | 4.8 | 0/0 | 5/0/0/0 | low_risk |
| `release_risk_candidate_03` | 4.5 | 5 | 4.2 | 5 | 0/0 | 5/0/0/0 | low_risk |

## High-attention items for human review

### `refactor_risk_legacy_01` (needs_human_review)
- ai_product_pm_kr: 대상 직군을 개발로 한정하지 않는다면 '오래된 업무 구조를 개선해야 한다면?' / 좌: '부분 보완으로 안정 유지' 우: '구조 개선을 적극 추진'으로 교체 검토.
- ai_field_leader_si: '오래된 시스템/산출물을 개선해야 한다면'으로 일반화하고, 우측 anchor에서 '리스크 감수' 표현을 빼고 '구조적 개선 시도'로 중립화할 것.
- ai_engineering_lead: stem을 '레거시(오래된) 시스템을 다뤄야 한다면'으로 완화하고, 우측을 '구조적 재정비 시도'처럼 가치중립 표현으로 바꾸세요.
- ai_hrd_people_ops: '오래된 업무 방식(구조)을 개선해야 한다면?'으로 일반화하고, 오른쪽 anchor를 '근본 구조 개선 시도'처럼 가치 중립적으로 재기술하세요.
- ai_methods_reviewer: 오른쪽 anchor를 '구조를 근본적으로 개선'처럼 리스크 낙인 없이 표현하고, 용어를 '오래된 업무 구조/방식'으로 일반화할 것.

### `rule_flexibility_legacy_01` (high_risk)
- ai_product_pm_kr: '팀 규칙과 실제 상황이 어긋날 때 나의 우선 대응은?'으로 상황을 완성하고, 좌: '정해진 절차를 지켜 일관성 확보' 우: '상황에 맞게 조정해 목적 달성'으로 재구성.
- ai_field_leader_si: '팀 규칙과 실제 상황이 어긋나는 순간이 생겼을 때'처럼 구체적 상황을 제시하는 문장으로 재작성할 것.
- ai_engineering_lead: candidate_02/03처럼 규칙과 상황이 충돌하는 구체적 장면을 stem에 넣어 완결된 문장으로 재작성하세요.
- ai_hrd_people_ops: candidate_03처럼 구체적 상황(일정 압박 등)을 주고 양쪽 anchor에 각각의 실무 가치(혼선 방지 vs 속도 확보)를 명시한 버전으로 대체하세요.
- ai_methods_reviewer: 프롬프트를 '팀 규칙을 적용할 때 나의 기본 태도는?'처럼 완결형으로 고치고, '규정 준수'를 '정해진 방식을 일관되게 따름'으로 중립화할 것.

### `learning_orientation_legacy_01` (needs_human_review)
- ai_product_pm_kr: '업무와 관련해 새로 학습할 주제를 고를 때 기준은?'으로 바꿔 팀 업무 맥락 안으로 한정.
- ai_field_leader_si: '업무 외'를 빼고 '학습 주제를 고를 때'처럼 업무 맥락 안의 학습 선택으로 한정하는 방안 검토.
- ai_engineering_lead: 상황을 '업무 관련 학습/성장 시간'으로 바꿔 팀 맥락 안으로 가져오세요. 예: '업무에 쓸 학습 시간이 생겼을 때 주제 선택 기준은?'
- ai_hrd_people_ops: '업무 외'를 빼고 '새로 배울 주제를 고를 때 기준은?'처럼 업무 시간 내 학습까지 포괄하는 표현으로 수정하세요.
- ai_methods_reviewer: '업무 외'를 '업무와 관련해 스스로 학습 주제를 고를 때'로 바꿔 개인 생활 침해 인상을 제거할 것.

### `process_improvement_legacy_01` (high_risk)
- ai_product_pm_kr: 좌: '검증된 절차를 일관되게 유지해 오류를 줄임' / 우: '자동화 도입을 검토해 반복을 줄임'처럼 양쪽 모두에 실익을 명시.
- ai_field_leader_si: 좌측 anchor를 '검증된 절차대로 실수 없이 처리' 등으로 실익이 보이게 보강해 균형을 맞출 것.
- ai_engineering_lead: 좌측 anchor에 유지의 가치를 명시(예: '검증된 절차를 유지해 품질 일관성 확보')하거나 candidate_02/03으로 대체하세요.
- ai_hrd_people_ops: candidate_02처럼 왼쪽 anchor에 '일관성 확보'라는 실무적 가치를 명시해 양쪽 모두 유효한 선택으로 재작성하세요.
- ai_methods_reviewer: 오른쪽 anchor를 '자동화 방안을 우선 검토'처럼 가치 판단 없는 표현으로 조정하고, 왼쪽도 '검증된 절차를 일관되게 수행' 등으로 실무 가치를 드러낼 것.

### `refactor_risk_candidate_03` (needs_human_review)
- ai_product_pm_kr: '누적된 구조적 비효율이 보이지만 일정이 빠듯할 때 선택은?'으로 용어를 풀어쓰기.
- ai_field_leader_si: '기술 부채'를 '미뤄둔 개선거리(기술 부채)'처럼 풀어 쓰거나 괄호 병기 권장.
- ai_hrd_people_ops: '기술 부채가 보이지만'을 '나중에 손봐야 할 미뤄둔 문제가 보이지만'처럼 쉬운 말로 풀어 쓰세요.
- ai_methods_reviewer: 오른쪽 anchor의 '제한된 범위' 완충 표현을 줄여 대비를 키우거나, 일정 제약 조건을 제거해 순수한 구조 개선 성향 문항으로 되돌릴 것.

### `tech_adoption_candidate_03` (needs_human_review)
- ai_hrd_people_ops: '기술 선택 시간이 제한될 때'를 '도입 여부를 빠르게 결정해야 할 때'로 바꾸면 직군 일반성이 개선됩니다.
- ai_methods_reviewer: 시간 제약 조건을 제거하거나, 유지한다면 release_risk 계열 문항과의 변별 근거를 문서화할 것.

### `ambiguity_response_candidate_03` (needs_human_review)
- ai_engineering_lead: ambiguity_response로 유지하려면 '의견이 엇갈려 방향이 불확실할 때'처럼 불확실성 자체를 stem의 초점으로 옮기는 방안을 검토하세요.
- ai_methods_reviewer: 구성개념 정의에 '사회적 모호성(의견 불일치)'이 포함되는지 명확히 하고, 포함되지 않는다면 '정보가 부족할 때' 등 비대인적 모호성 상황으로 교체 검토.

### `refactor_risk_candidate_02` (needs_human_review)
- ai_hrd_people_ops: 기술 직군 전용이면 '오래된 시스템 구조'로, 공용이면 '오래된 업무 구조나 방식'으로 대상 범위를 명시해 해석 분기를 줄이는 방안을 검토하세요.

### `rule_flexibility_candidate_03` (needs_human_review)
- ai_engineering_lead: 좌측 anchor에 유지의 이점을 강화(예: '기존 방식을 유지해 팀 전체의 혼선과 재작업을 방지')해 압박 상황에서도 균형이 성립하게 하세요.
- ai_methods_reviewer: 일정 압박 조건을 제거하고 '협업 방식이 상황과 어긋날 때'처럼 시간 요인 없는 상황으로 교체할 것.

## Repeated revision themes

- `refactor_risk_legacy_01`: 5명이 수정 제안
- `rule_flexibility_legacy_01`: 5명이 수정 제안
- `release_risk_legacy_01`: 5명이 수정 제안
- `change_response_legacy_01`: 5명이 수정 제안
- `tech_adoption_legacy_01`: 5명이 수정 제안
- `learning_orientation_legacy_01`: 5명이 수정 제안
- `process_improvement_legacy_01`: 5명이 수정 제안
- `refactor_risk_candidate_03`: 4명이 수정 제안
- `learning_orientation_candidate_03`: 3명이 수정 제안
- `ideation_style_legacy_01`: 3명이 수정 제안
- `ambiguity_response_legacy_01`: 2명이 수정 제안
- `rule_flexibility_candidate_02`: 3명이 수정 제안
- `tech_adoption_candidate_03`: 2명이 수정 제안
- `ambiguity_response_candidate_03`: 2명이 수정 제안
- `rule_flexibility_candidate_03`: 2명이 수정 제안

## Next steps

1. high-attention item을 human review packet(`docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`)에 우선 항목으로 반영
2. human reviewer 2인의 독립 채점은 전 문항 대상 유지 (AI 분류는 우선순위 참고로만 사용)
3. AI 결과만으로 accepted item bank를 만들지 않는다

