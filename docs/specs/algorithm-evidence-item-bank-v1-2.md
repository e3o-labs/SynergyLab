# Algorithm Evidence Item Bank v1.2 (AEB Draft, 2026-04-21)

## 1. Purpose

본 문서는 SynergyLab AEB 단계에서 사용할 설문 문항은행 v1.2 초안이다. 목적은 현재 `v1.0 legacy` 9문항의 단일 문항 한계를 보완하고, 이후 content validity review와 파일럿 검증을 위한 후보 문항 풀을 만드는 것이다.

이 문서는 운영 설문 적용안이 아니다.

- 기존 public intake, staging write, admin review 흐름을 변경하지 않는다.
- 운영 `matrix_scores`에 자동 반영하지 않는다.
- 검증 전에는 개인 자동 선별, 채용/평가 자동 판단, 우열 비교로 사용하지 않는다.
- 초기 제품 표현은 "팀 구성 의사결정 보조", "응답 경향", "팀 기준선", "검증 단계"로 제한한다.

## 2. Design Principles

### 2-1. Keep v1.0 as legacy anchors

현재 9문항은 폐기하지 않고 `legacy_anchor`로 보존한다. 이유는 public intake와 기존 preview/staging 데이터의 호환성을 유지해야 하기 때문이다.

### 2-2. Expand each construct to three candidate items

각 construct는 아래 기준으로 3개 후보 문항을 갖는다.

- 1개: 기존 v1.0 legacy anchor
- 2개: v1.2 신규 후보 문항

construct-level 신뢰도를 주장하려면 최소 2개 이상의 accepted item이 필요하다. 내적 일관성 검토와 문항 품질 비교를 하려면 construct 또는 domain 단위로 3개 이상 문항이 더 안전하다.

### 2-3. Use bipolar work-situation anchors

문항은 성격 검사형 문장보다 업무 상황 기반 양방향 anchor를 사용한다.

- 좋은/나쁜 방향을 암시하지 않는다.
- 낮음/높음보다 left-anchor/right-anchor 경향으로 해석한다.
- 양쪽 anchor 모두 실무적으로 유효한 선택지여야 한다.
- `score_direction`은 초기에는 `right_positive`로 통일한다. reverse coding은 리뷰어와 응답자의 혼란을 줄이기 위해 v1.2에서는 도입하지 않는다.

### 2-4. Separate item bank from operating short form

v1.2 문항은행은 검증용 full bank다. 실제 운영 short form은 content review와 파일럿 데이터 이후 별도로 정한다.

- Full bank pilot: 27 items
- Operating short form candidate: construct별 best item 1개 또는 domain별 best item set
- Extended form candidate: construct별 accepted item 2~3개

## 3. Content Validity Review Rubric

각 후보 문항은 최소 2명 이상의 리뷰어가 1~5점으로 평가한다. 리뷰어는 PM/리더/조직 운영자/산업심리 또는 HRD 관점 검토자를 포함하는 것을 권장한다.

| Dimension | Question | Pass expectation |
| --- | --- | --- |
| Construct relevance | 문항이 해당 construct를 직접 반영하는가 | 평균 4.0 이상 |
| Clarity | 응답자가 상황과 선택지를 쉽게 이해하는가 | 평균 4.0 이상 |
| Neutrality | 한쪽 anchor가 더 좋아 보이도록 유도하지 않는가 | 평균 4.0 이상 |
| Role generality | 특정 직무/직급에만 과도하게 치우치지 않는가 | 평균 4.0 이상 |
| Social desirability risk | 사회적으로 바람직한 답을 유도하지 않는가 | 위험 낮음 |
| Team-context relevance | 팀 구성/협업 의사결정에 의미 있는 신호인가 | 평균 4.0 이상 |
| Korean wording clarity | 한국어 표현이 자연스럽고 오해 가능성이 낮은가 | 평균 4.0 이상 |

Acceptance rule:

- 전체 평균 4.0 이상
- critical dimension 중 3점 이하 없음
- high social desirability flag 없음
- 리뷰어 코멘트 반영 후 문항 수정 이력 기록

Critical dimensions:

- Construct relevance
- Neutrality
- Social desirability risk
- Team-context relevance

## 4. Candidate Item Bank

공통 메타데이터:

- `scale_min = 1`
- `scale_max = 5`
- `score_direction = right_positive`
- `item_status = draft`
- `source_version = v1.2-aeb-draft`

### 4-1. Technology Domain

| Candidate key | Construct key | Source | Prompt text | Left anchor | Right anchor | Interpretation boundary |
| --- | --- | --- | --- | --- | --- | --- |
| `tech_adoption_legacy_01` | `tech_adoption` | `v1.0 legacy_anchor` | 프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은? | 검증된 레퍼런스 우선 | 가치가 크면 신기능 우선 | 기술 선택의 안정성/탐색성 선호를 본다. 기술 역량 점수가 아니다. |
| `tech_adoption_candidate_02` | `tech_adoption` | `v1.2 candidate` | 팀에 익숙하지 않은 기술 선택지가 있을 때 먼저 보는 기준은? | 운영 사례와 유지보수성을 먼저 확인 | 기대 효과와 실험 가능성을 먼저 확인 | 새 기술 판단 시 검증 근거와 실험 가능성 중 어느 쪽을 먼저 보는지 확인한다. |
| `tech_adoption_candidate_03` | `tech_adoption` | `v1.2 candidate` | 기술 선택 시간이 제한될 때 선호하는 방식은? | 안정적으로 검증된 선택지를 빠르게 확정 | 작은 실험으로 새 선택지의 가능성을 확인 | 시간 압박 상황의 안정 선택/탐색 선택 경향을 본다. |
| `process_improvement_legacy_01` | `process_improvement` | `v1.0 legacy_anchor` | 반복 업무를 처리할 때 선호하는 방식은? | 정해진 절차를 유지 | 자동화로 개선 | 업무 개선 방식 선호를 본다. 자동화 역량을 직접 측정하지 않는다. |
| `process_improvement_candidate_02` | `process_improvement` | `v1.2 candidate` | 반복되는 수작업을 발견했을 때 먼저 하는 일은? | 현재 절차를 문서화해 일관성을 높임 | 자동화 가능성을 검토해 절차를 줄임 | 일관성 확보와 자동화 개선 중 초기 접근 선호를 본다. |
| `process_improvement_candidate_03` | `process_improvement` | `v1.2 candidate` | 업무 절차가 익숙해졌을 때 개선 접근은? | 변동을 줄여 안정적으로 운영 | 개선 실험으로 효율을 탐색 | 안정 운영과 개선 실험의 균형 선호를 본다. |
| `learning_orientation_legacy_01` | `learning_orientation` | `v1.0 legacy_anchor` | 업무 외 학습 주제를 고를 때 기준은? | 현재 업무 심화 | 새 분야 탐색 | 학습 방향 선호를 본다. 개인 생활 방식 평가는 아니다. |
| `learning_orientation_candidate_02` | `learning_orientation` | `v1.2 candidate` | 다음 학습 시간을 정할 때 우선순위는? | 당장 맡은 역할의 완성도를 높임 | 앞으로 필요할 가능성이 있는 영역을 넓힘 | 현재 역할 심화와 미래 가능성 탐색의 우선순위를 본다. |
| `learning_orientation_candidate_03` | `learning_orientation` | `v1.2 candidate` | 모르는 기술 주제가 생겼을 때 접근은? | 현재 과업에 필요한 만큼 깊게 학습 | 주변 개념까지 넓게 탐색 | 과업 중심 심화와 인접 영역 탐색의 학습 경향을 본다. |

### 4-2. Risk Execution Domain

| Candidate key | Construct key | Source | Prompt text | Left anchor | Right anchor | Interpretation boundary |
| --- | --- | --- | --- | --- | --- | --- |
| `release_risk_legacy_01` | `release_risk` | `v1.0 legacy_anchor` | 마감 직전 사소한 버그가 발견되었다면? | 수정 후 출시 | 핵심 기능 우선 출시 | 출시 의사결정의 안정/속도 균형을 본다. 품질 태도 우열이 아니다. |
| `release_risk_candidate_02` | `release_risk` | `v1.2 candidate` | 출시 직전 작은 불확실성이 남았을 때 선호하는 결정은? | 확인 범위를 넓혀 안정성을 확보 | 영향 범위를 제한하고 배포 후 관찰 | 불확실성 처리에서 확인 강화와 제한 배포 선호를 본다. |
| `release_risk_candidate_03` | `release_risk` | `v1.2 candidate` | 일정 압박과 품질 확인이 충돌할 때 우선순위는? | 확인 절차를 완료하고 일정 조정 | 핵심 위험만 통제하고 일정 유지 | 일정/품질 trade-off 상황의 의사결정 경향을 본다. |
| `refactor_risk_legacy_01` | `refactor_risk` | `v1.0 legacy_anchor` | 레거시 코드를 개선해야 한다면? | 현상 유지/보완 | 리스크 감수 리팩토링 | 구조 개선 리스크 감수 성향을 본다. 정답 방향은 상황에 따라 달라진다. |
| `refactor_risk_candidate_02` | `refactor_risk` | `v1.2 candidate` | 오래된 구조를 다룰 때 선호하는 접근은? | 작은 보완으로 변화 범위를 제한 | 구조 개선 기회를 함께 검토 | 레거시 대응에서 변화 범위 제한과 구조 개선 탐색 경향을 본다. |
| `refactor_risk_candidate_03` | `refactor_risk` | `v1.2 candidate` | 기술 부채가 보이지만 일정이 빠듯할 때 선택은? | 현재 구조 안에서 안정적으로 해결 | 제한된 범위의 구조 개선을 병행 | 일정 제약 속 기술 부채 대응 경향을 본다. |
| `ambiguity_response_legacy_01` | `ambiguity_response` | `v1.0 legacy_anchor` | 요구사항이 모호할 때 선호하는 접근은? | 요건 확정 후 진행 | 빠른 프로토타입 제작 | 불확실성 대응 방식을 본다. 계획형/탐색형 모두 유효하다. |
| `ambiguity_response_candidate_02` | `ambiguity_response` | `v1.2 candidate` | 목표는 분명하지만 세부 방식이 불확실할 때는? | 질문을 정리해 합의 후 착수 | 작게 만들어보며 합의점을 찾음 | 합의 우선 접근과 실험 우선 접근의 선호를 본다. |
| `ambiguity_response_candidate_03` | `ambiguity_response` | `v1.2 candidate` | 이해관계자 의견이 엇갈릴 때 접근은? | 기준을 명확히 정한 뒤 실행 | 시안/프로토타입으로 논의를 구체화 | 기준 정렬과 구체물 기반 정렬 중 어느 방식이 편한지 본다. |

### 4-3. Collaboration Domain

| Candidate key | Construct key | Source | Prompt text | Left anchor | Right anchor | Interpretation boundary |
| --- | --- | --- | --- | --- | --- | --- |
| `rule_flexibility_legacy_01` | `rule_flexibility` | `v1.0 legacy_anchor` | 팀의 프로세스나 규칙이 있을 때? | 규정 준수 | 상황에 맞춰 유연 적용 | 규칙 운용 방식 선호를 본다. 조직 성숙도와 함께 해석해야 한다. |
| `rule_flexibility_candidate_02` | `rule_flexibility` | `v1.2 candidate` | 팀 규칙이 현재 상황과 맞지 않을 때는? | 예외를 줄이고 규칙 조정을 공식화 | 상황에 맞게 적용한 뒤 학습을 반영 | 규칙 변경의 공식화와 현장 적용 후 학습 경향을 본다. |
| `rule_flexibility_candidate_03` | `rule_flexibility` | `v1.2 candidate` | 정해진 협업 방식이 있지만 일정이 급할 때는? | 기존 방식을 유지해 혼선을 줄임 | 필요한 부분만 조정해 속도를 확보 | 협업 규칙 유지와 상황별 조정 선호를 본다. |
| `change_response_legacy_01` | `change_response` | `v1.0 legacy_anchor` | 요구사항이 급변할 때 반응은? | 일정 재협의 | 변화 수용 | 변경 대응 방식 선호를 본다. 무조건 수용/거절의 우열이 아니다. |
| `change_response_candidate_02` | `change_response` | `v1.2 candidate` | 진행 중 요구가 바뀌면 먼저 하는 일은? | 영향도를 계산하고 일정/범위를 재합의 | 변경을 반영할 빠른 경로를 찾음 | 변경 대응에서 재합의와 빠른 반영 경향을 본다. |
| `change_response_candidate_03` | `change_response` | `v1.2 candidate` | 갑작스러운 우선순위 변경이 생기면? | 기존 계획과 충돌을 먼저 정리 | 새 우선순위에 맞춰 실행 순서를 빠르게 바꿈 | 계획 정합성 확보와 실행 순서 전환 경향을 본다. |
| `ideation_style_legacy_01` | `ideation_style` | `v1.0 legacy_anchor` | 회의 중 새로운 아이디어가 나오면? | 가능성/리스크 검토 우선 | 아이디어 확장 우선 | 아이디어 처리 방식을 본다. 창의성 자체를 직접 측정하지 않는다. |
| `ideation_style_candidate_02` | `ideation_style` | `v1.2 candidate` | 초기 아이디어 회의에서 맡기 쉬운 역할은? | 현실 조건과 제약을 정리 | 가능한 방향을 넓히고 연결 | 아이디어 회의에서 수렴/확산 기여 경향을 본다. |
| `ideation_style_candidate_03` | `ideation_style` | `v1.2 candidate` | 새로운 제안이 나왔지만 근거가 부족할 때는? | 필요한 검토 기준을 먼저 세움 | 가능성을 살릴 실험 방법을 찾음 | 검토 기준 설정과 가능성 실험 설계 경향을 본다. |

## 5. Pilot Form Strategy

### 5-1. Full bank pilot

Full bank pilot은 27개 문항을 모두 사용한다.

목적:

- 문항별 응답 분포 확인
- anchor 편향 확인
- straight-line/extreme response risk 확인
- construct별 후보 문항 간 관계 확인
- 응답 시간과 피로도 확인

최소 파일럿 기준:

- 개인 응답 `N >= 30`: L2 early reliability 후보
- 팀 단위 5개 이상: 팀별 분산과 기준선 비교 시작
- 개인 응답 `N >= 100` 및 프로젝트/TFT 20개 이상: L3 field utility 후보

### 5-2. Short form selection

운영 short form 후보는 아래 기준을 모두 검토해 선택한다.

- content validity review pass
- 응답 분포가 한쪽으로 과도하게 쏠리지 않음
- 같은 construct 후보 문항과 방향성이 일관됨
- social desirability flag가 낮음
- 팀 구성 의사결정에서 리더/PM이 해석 가능하다고 평가함
- public intake UX에서 이해 가능한 문장 길이

## 6. Review Log Schema Draft

문항 검토 로그는 운영 DB 적용 전에는 문서 또는 스프레드시트로 관리한다. 상세 로그 스펙은 `docs/specs/algorithm-evidence-item-review-log-v1.md`를 따른다. 이후 필요 시 별도 SQL draft로 승격한다.

권장 컬럼:

```text
candidate_key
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
decision
revision_note
```

`decision` 후보:

- `accept`
- `revise`
- `reject`
- `needs_more_review`

## 7. Product Gate

v1.2 문항은행이 제품에 연결되려면 아래 조건을 통과해야 한다.

1. 기존 public intake smoke와 admin console smoke가 깨지지 않는다.
2. `trait_questions.prompt_text` 메타데이터가 v1.0 legacy 문항과 호환된다.
3. v1.2 후보는 운영 short form으로 바로 연결하지 않고 content validity review를 먼저 통과한다.
4. pilot form 사용 시 대상자에게 "검증 단계의 응답 경향 수집"임을 명시한다.
5. 어떤 결과도 운영 `matrix_scores`에 자동 반영하지 않는다.

## 8. Next Work

1. `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`의 사전 리스크를 리뷰어에게 공유한다.
2. `docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md` 기준으로 최소 2명 이상 독립 리뷰를 실행한다.
3. `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`와 `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`로 reviewer-level log와 candidate summary를 작성한다.
4. accepted/revised/rejected 문항 이력을 남긴다.
5. v1.2 full bank pilot 수집 포맷을 정의한다.
6. pilot 결과 이후 운영 short form 후보를 별도로 선정한다.
