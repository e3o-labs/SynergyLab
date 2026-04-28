# AX Evidence Peer Review (2026-04-28)

## 1. Review Verdict

현재 AX/AEB 이론 배경은 제품 실험을 시작할 수 있는 L0/L1 후보 수준이다. 다만 검증된 평가/추천 알고리즘으로 주장할 수준은 아니다.

검토 결과:

- Conceptual foundation: acceptable for internal pilot.
- Measurement readiness: incomplete.
- Product claim readiness: advisory only.
- Operational scoring readiness: not ready.

가장 중요한 결론은 다음과 같다.

SynergyLab은 지금 "AX 역할 배치와 팀 구성 의사결정 보조를 위한 데이터 수집/검증 구조"까지는 갖췄다. 하지만 "AX 역량을 정확히 측정한다" 또는 "팀 성과를 예측한다"는 주장은 아직 금지해야 한다.

## 2. Strengths

1. Intended use 제한이 명확하다.

- 개인 자동 선별, 채용/보상/성과평가 자동 판단으로 쓰지 않는다는 원칙이 문서화되어 있다.
- 운영 `matrix_scores`에 검증 전 자동 반영하지 않는 구조가 유지된다.

2. AX capability를 단순 AI tool skill로 환원하지 않는다.

- human-AI complementarity, oversight, governance, team-local calibration 관점이 포함되어 있다.
- `automation_judgment`, `ai_output_evaluation`, `risk_governance_awareness`, `domain_judgment`를 포함한 것은 제품 방향과 잘 맞는다.

3. Staging-first product path가 안전하다.

- public intake의 AX self-observation은 원문 수집용으로만 저장된다.
- 검증 전 scoring과 운영 반영을 분리한 점은 AEB 원칙과 맞다.

4. Evidence level gate가 있다.

- AX-L0~L4, `N >= 30`, source agreement, outcome linkage 같은 단계 조건이 이미 정의되어 있다.

## 3. Major Findings

### F1. Construct boundaries are still too broad

Severity: high

`ai_workflow_fluency`, `context_engineering`, `learning_velocity`, `change_enablement`는 실제 업무에서 서로 겹칠 가능성이 크다. 예를 들어 새 AI 도구를 빠르게 실험하고 팀에 공유하는 행동은 `learning_velocity`, `ai_workflow_fluency`, `change_enablement` 모두로 해석될 수 있다.

Risk:

- capability별 점수가 만들어지면 사용자는 구분된 능력처럼 받아들일 수 있다.
- 실제로는 같은 행동을 여러 축에 중복 계산할 위험이 있다.

Required improvement:

- 각 capability마다 inclusion/exclusion rule을 둔다.
- 행동 anchor에서 "이 capability로 보지 말아야 할 행동"을 명시한다.
- pilot 전까지 단일 AX 총점은 금지한다.

### F2. Self-report evidence is not enough

Severity: high

현재 public intake AX self-observation은 좋은 데이터 수집 경로지만, 자기보고만으로 AX 역량을 판단할 수 없다. 사회적 바람직성, AI 친숙도 과시, 자기 인식 오류가 크다.

Risk:

- 응답자가 "AI를 잘 쓴다"고 말하는 것과 실제 프로젝트에서 안전하게 활용하는 것은 다르다.
- 스타트업/SI/규제 조직처럼 맥락이 다른 곳에서는 자기보고 해석이 더 흔들린다.

Required improvement:

- manager/PM behavior rating scale을 반드시 추가한다.
- self-report 단독 결과는 confidence ceiling `0.60`을 넘기지 않는다.
- self-report와 manager/PM rating의 source agreement를 L2 gate로 둔다.

### F3. Outcome model is not specific enough

Severity: high

현재 project outcome 필요성은 문서화되어 있으나, AX에 특화된 outcome dimension이 아직 부족하다.

필요한 outcome 예:

- AI adoption quality.
- automation success/failure.
- AI output defect detection.
- human oversight effectiveness.
- AI-related rework.
- privacy/security/copyright risk event.
- team adoption friction.

Required improvement:

- AX validation outcome schema를 별도로 둔다.
- 프로젝트 성공을 단일 점수로 만들지 말고 delivery, quality, adoption, risk, learning dimension을 분리한다.
- 추천/역할 배치가 있었는지와 outcome을 연결한다.

### F4. Role opportunity bias is under-controlled

Severity: medium-high

어떤 사람이 `risk_governance_awareness` 행동을 보이지 않았다고 해서 역량이 낮은 것은 아니다. 그 역할에서 보안/리스크 판단 기회가 없었을 수 있다.

Risk:

- 특정 역할을 맡지 않은 사람에게 낮은 점수를 줄 수 있다.
- junior, 비개발자, 외주/협력사 인력이 불리해질 수 있다.

Required improvement:

- rating에는 `opportunity_level`과 `not_observed`를 둔다.
- 낮은 점수와 관찰 기회 없음은 분리한다.
- confidence는 score보다 observation opportunity에 더 민감하게 반영한다.

### F5. Team-local calibration is promising but not yet operational

Severity: medium-high

team-local calibration은 SynergyLab의 차별점이 될 수 있다. 하지만 현재는 "좋은 아이디어"에 가깝고, 조직별 기준선을 만들 실제 필드가 부족하다.

Required improvement:

- organization AX maturity context를 수집한다.
- 팀별 AI usage policy, risk tolerance, data sensitivity, automation scope를 기록한다.
- 표본 `N < 5`는 보정 금지, `N 5~9`는 참고, `N 10~29`는 제한 보정, `N >= 30`은 운영 후보 규칙을 유지한다.

### F6. Product wording is mostly safe, but sales wording risk remains

Severity: medium

문서의 금지 표현은 적절하다. 그러나 SaaS 제품화 과정에서 "AI-native 인재를 찾아준다", "AX 적합도" 같은 표현이 다시 들어올 가능성이 높다.

Required improvement:

- 고객용 리포트 문구 검수 checklist를 둔다.
- "fit", "diagnosis", "high/low performer" 같은 표현을 금지어로 관리한다.
- 초기 제품은 "candidate signals", "role placement discussion aid", "team baseline comparison"으로 제한한다.

## 4. Required Next Artifacts

다음 산출물이 없으면 검증 단계로 갈 수 없다.

1. AX behavior rating scale v1.
2. AX validation outcome schema v1.
3. AX item bank v1.3.
4. AX content/domain review packet.
5. Pilot analysis plan.

## 5. Minimum Pilot Design

초기 pilot은 복잡한 ML이 아니라 설명 가능한 검증 구조로 간다.

- Minimum individual responses: `N >= 30`.
- Minimum teams: 5 teams.
- Minimum project/outcome records: 10 records for early review, 20+ for field utility candidate.
- Minimum raters: manager/PM 1명 이상, 가능하면 2명.
- Required comparison: self-report vs manager/PM rating.
- Required outcome linkage: role placement decision or recommendation feedback at project start, outcome at project end.

## 6. Product Claim Boundary

Allowed:

```text
현재 수집된 응답/관찰 근거에서는 AI 결과 검토와 도메인 판단 연결 신호가 상대적으로 강합니다.
이 팀 기준에서는 자동화 기회 발굴보다 결과 검증/품질 보강 역할 후보로 검토할 수 있습니다.
```

Not allowed:

```text
이 사람은 AX 조직에 적합합니다.
이 사람은 AI-native 인재입니다.
이 사람은 AI 시대에 뒤처질 위험이 큽니다.
이 점수는 개인의 AX 역량을 과학적으로 판정합니다.
```

## 7. Recommendation

다음 단계는 이론 문서 보강보다 검증 데이터 구조 확정이다.

Priority:

1. AX behavior rating scale v1 작성.
2. AX validation outcome schema v1 작성.
3. public intake self-observation과 manager/PM rating의 source agreement 계산 설계.
4. L1 human/domain review 실행.
5. 그 후 AX item bank v1.3을 public intake에 확장할지 결정.
