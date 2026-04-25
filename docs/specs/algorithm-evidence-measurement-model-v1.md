# Algorithm Evidence Measurement Model v1 (AEB Draft, 2026-04-21)

## 1. Purpose

본 문서는 SynergyLab AEB 단계의 측정/점수화/팀 보정 알고리즘 기준을 정의한다. 이 문서는 제품 기능 구현보다 앞선 기준선이며, 검증 전 결과는 **팀 구성 의사결정 보조**와 **응답 경향 해석**에만 사용한다.

운영 원칙:

- 기존 9문항은 `v1.0 legacy`로 유지한다.
- public intake와 staging write 흐름은 변경하지 않는다.
- 검증되지 않은 AEB 점수/보정값은 운영 `matrix_scores`에 자동 반영하지 않는다.
- 개인 평가/채용/보상 자동 판단 용도로 사용하지 않는다.

## 2. Construct Map

현재 9문항은 구성개념별 단일 문항이다. 따라서 v1.1에서는 **construct-level 해석은 설명용**, **domain-level 해석은 제한적 분석용**으로 둔다. 구성개념별 신뢰도를 주장하려면 후속 v1.2에서 construct당 2~3개 문항으로 확장해야 한다.

| Order | Domain | Construct key | Prompt text | Left anchor | Right anchor | Interpretation boundary |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `technology` | `tech_adoption` | 프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은? | 검증된 레퍼런스 우선 | 가치가 크면 신기능 우선 | 기술 선택의 안정성/탐색성 선호를 본다. 기술 역량 점수가 아니다. |
| 2 | `technology` | `process_improvement` | 반복 업무를 처리할 때 선호하는 방식은? | 정해진 절차를 유지 | 자동화로 개선 | 업무 개선 방식 선호를 본다. 자동화 역량을 직접 측정하지 않는다. |
| 3 | `technology` | `learning_orientation` | 업무 외 학습 주제를 고를 때 기준은? | 현재 업무 심화 | 새 분야 탐색 | 학습 방향 선호를 본다. 개인 생활 방식 평가는 아니다. |
| 4 | `risk_execution` | `release_risk` | 마감 직전 사소한 버그가 발견되었다면? | 수정 후 출시 | 핵심 기능 우선 출시 | 출시 의사결정의 안정/속도 균형을 본다. 품질 태도 우열이 아니다. |
| 5 | `risk_execution` | `refactor_risk` | 레거시 코드를 개선해야 한다면? | 현상 유지/보완 | 리스크 감수 리팩토링 | 구조 개선 리스크 감수 성향을 본다. 정답 방향은 상황에 따라 달라진다. |
| 6 | `risk_execution` | `ambiguity_response` | 요구사항이 모호할 때 선호하는 접근은? | 요건 확정 후 진행 | 빠른 프로토타입 제작 | 불확실성 대응 방식을 본다. 계획형/탐색형 모두 유효하다. |
| 7 | `collaboration` | `rule_flexibility` | 팀의 프로세스나 규칙이 있을 때? | 규정 준수 | 상황에 맞춰 유연 적용 | 규칙 운용 방식 선호를 본다. 조직 성숙도와 함께 해석해야 한다. |
| 8 | `collaboration` | `change_response` | 요구사항이 급변할 때 반응은? | 일정 재협의 | 변화 수용 | 변경 대응 방식 선호를 본다. 무조건 수용/거절의 우열이 아니다. |
| 9 | `collaboration` | `ideation_style` | 회의 중 새로운 아이디어가 나오면? | 가능성/리스크 검토 우선 | 아이디어 확장 우선 | 아이디어 처리 방식을 본다. 창의성 자체를 직접 측정하지 않는다. |

Domain definition:

- `technology`: 기술 선택, 업무 개선, 학습 방향의 안정/탐색 선호.
- `risk_execution`: 일정, 품질, 불확실성 상황에서의 안정/속도 균형.
- `collaboration`: 규칙, 변경, 아이디어 상황에서의 조율/확장 선호.

## 3. Scoring v1.1

### 3-1. Item directional score

각 문항 응답값 `r`은 1~5 정수다. `score_direction = right_positive`인 기존 문항 기준:

```text
item_direction_score = ((r - 1) / 4) * 100
```

해석:

- `0~40`: left-anchor 경향
- `41~60`: balanced 경향
- `61~100`: right-anchor 경향

표현 원칙:

- `0` 또는 `100`을 좋고 나쁨으로 해석하지 않는다.
- `left/right`는 방향이며 우열이 아니다.
- 보고서에서는 "낮음/높음"보다 "안정 지향/탐색 지향/균형" 또는 문항별 anchor label을 사용한다.

### 3-2. Item intensity score

방향의 강도는 중앙값 3에서 얼마나 멀리 떨어졌는지로 본다.

```text
item_intensity = (abs(r - 3) / 2) * 100
```

해석:

- `0`: 중립 또는 상황 의존
- `50`: 약한 방향성
- `100`: 강한 방향성

강한 방향성은 장점/단점이 아니라 팀 조합 시 고려할 신호다.

### 3-3. Domain score

Domain score는 같은 domain에 속한 문항의 weighted average다.

```text
domain_direction_score =
  sum(item_direction_score_i * weight_i) / sum(weight_i)

domain_intensity_score =
  sum(item_intensity_i * weight_i) / sum(weight_i)
```

현재 v1.0 legacy는 각 domain이 3문항이므로 domain-level 경향은 제한적으로 사용할 수 있다. 단, 각 construct는 단일 문항이므로 construct-level 신뢰도는 주장하지 않는다.

### 3-4. Overall trait score

기존 Y축 호환을 위해 overall score는 유지한다.

```text
overall_trait_score =
  sum(item_direction_score_i * weight_i) / sum(weight_i)
```

제한:

- overall score는 matrix 표시와 legacy 호환용이다.
- 팀 구성 리포트에서는 overall score보다 domain/construct 방향 요약을 우선한다.
- public intake 완료 화면에서는 numerical overall score를 대상자에게 직접 노출하지 않는 것을 기본값으로 한다.

## 4. Response Quality And Confidence

Confidence는 점수의 "정확도"가 아니라 **해석 가능성**을 표시한다.

### 4-1. Response quality

```text
completion_factor =
  answered_required_items / required_items

straight_line_penalty =
  0.75 if all responses are identical
  1.00 otherwise

extreme_response_penalty =
  0.85 if more than 70% of responses are 1 or 5
  1.00 otherwise

response_quality =
  completion_factor * straight_line_penalty * extreme_response_penalty
```

현재 public intake는 모든 문항 필수이므로 `completion_factor = 1`이어야 한다.

### 4-2. Source agreement

self, manager, peer가 함께 존재할 때만 source agreement를 계산한다.

```text
source_gap = abs(self_score - manager_or_peer_score)
source_agreement_factor =
  1.00 if source_gap <= 10
  0.75 if source_gap <= 20
  0.50 if source_gap <= 35
  0.25 otherwise
```

source가 self만 있으면 `source_agreement_factor = 0.60`을 기본값으로 둔다. 이는 self 입력이 무효라는 뜻이 아니라, 검증 근거가 제한적이라는 뜻이다.

### 4-3. Sample size factor

Team calibration에서 표본 수는 아래 factor를 쓴다.

```text
sample_size_factor =
  0.00 if N < 5
  0.25 if 5 <= N <= 9
  0.60 if 10 <= N <= 29
  0.85 if 30 <= N <= 99
  1.00 if N >= 100
```

### 4-4. Overall confidence

```text
confidence =
  response_quality
  * source_agreement_factor
  * sample_size_factor
```

표시:

- `0.00~0.39`: 근거 부족
- `0.40~0.69`: 참고 가능
- `0.70~0.84`: 검토 가능
- `0.85~1.00`: 운영 후보

confidence가 낮으면 보정값을 계산하더라도 제품 의사결정에는 사용하지 않는다.

## 5. Team Calibration v1

Team-local calibration은 팀별 기준선과 편차를 계산하는 보수적 통계 모델이다. 초기에는 ML을 사용하지 않는다.

### 5-1. Baseline statistics

각 domain/construct에 대해 아래 값을 저장한다.

```text
median_score
iqr_score = p75 - p25
mean_score
stddev_score
left_anchor_ratio
balanced_ratio
right_anchor_ratio
```

기준선은 평균보다 median/IQR을 우선 사용한다. 작은 표본에서 평균은 특정 응답자의 영향을 크게 받기 때문이다.

### 5-2. Team deviation

```text
safe_iqr = max(iqr_score, 10)
team_deviation = (member_score - team_median_score) / safe_iqr
```

해석:

- `-1.0 ~ 1.0`: 팀 기준선 안쪽
- `< -1.0`: 팀보다 left-anchor 방향
- `> 1.0`: 팀보다 right-anchor 방향

편차는 부정 신호가 아니다. 팀에 따라 보완 신호일 수도, 마찰 신호일 수도 있다.

### 5-3. Correction policy

초기 보정은 점수를 직접 바꾸는 것이 아니라 report layer에서 비교 기준으로 사용한다.

```text
team_adjusted_view =
  raw_score - team_median_score + 50
```

제한:

- `team_adjusted_view`는 운영 `matrix_scores`에 저장하지 않는다.
- 원본 `raw_score`를 항상 함께 표시한다.
- `sample_size_factor < 0.60`이면 team-adjusted view를 숨기고 "근거 부족"으로 표시한다.

## 6. Validation Gates

### L0. Explainability

요구 사항:

- 계산식 문서화
- intended use와 prohibited use 문서화
- public intake staging 분리 유지

허용:

- 데모
- 내부 파일럿
- advisory report

금지:

- 검증된 평가도구 주장
- 개인 자동 선별
- 운영 점수 자동 보정

### L1. Content validity

요구 사항:

- construct definition 확정
- 문항별 interpretation boundary 확정
- 전문가/현업 리뷰 로그
- 문항 수정 이력

허용:

- 파일럿 고객 대상 제한 사용
- 리더 검토용 team report

### L2. Early reliability

요구 사항:

- 개인 응답 `N >= 30`
- 팀 단위 5개 이상
- 문항 분포, 극단 응답, straight-line 응답 분석
- domain-level test-retest 또는 source agreement 검토

주의:

- 현재 v1.0은 construct당 단일 문항이므로 construct-level reliability를 주장하지 않는다.

### L3. Field utility

요구 사항:

- 개인 응답 `N >= 100`
- 프로젝트/TFT 20개 이상
- recommendation acceptance와 outcome 연결
- false positive/false negative review

허용:

- team-local calibration 운영 후보
- 고객용 evidence report 초안

### L4. SaaS evidence package

요구 사항:

- 이론 백서
- 측정/검증 보고서
- 파일럿 케이스 스터디
- 데이터 처리/오용 방지 정책
- 한계와 적용 범위 문서

## 7. Next Algorithm Work

1. v1.0 9문항에 `prompt_text`, `domain_key`, `construct_key`, `interpretation_note`를 backfill하는 SQL draft를 유지한다.
2. construct별 단일 문항 한계를 보완하기 위해 v1.2 item bank 초안을 리뷰한다: `docs/specs/algorithm-evidence-item-bank-v1-2.md`.
3. `psychological_safety_proxy`는 AEB 문서에서 `trait_variance_risk` 또는 `trait_cohesion_proxy`로 명칭 변경 후보를 검토한다.
4. 파일럿 분석용 export format을 정의한다.
5. 코드 구현은 AEB L1 검토가 끝난 뒤 public intake 표시 개선부터 시작한다.
