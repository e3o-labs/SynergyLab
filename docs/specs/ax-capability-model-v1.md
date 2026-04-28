# AX Capability Model v1 (AEB Draft, 2026-04-26)

## 1. Purpose

본 문서는 SynergyLab의 AX/AI-native 조직 확장 모델을 정의한다. 목적은 사람을 고정 성향으로 분류하는 것이 아니라, AI가 업무 환경에 들어온 조직에서 구성원이 어떤 방식으로 기여할 수 있는지 검토하는 것이다.

이 문서는 운영 알고리즘 적용안이 아니다.

- public intake, staging, admin review 아키텍처는 유지하고 AX self-observation payload만 staging 원문으로 추가한다.
- 운영 `matrix_scores`에 자동 반영하지 않는다.
- 개인 자동 선별, 채용/보상/성과평가 자동 판단에 사용하지 않는다.
- 검증 전에는 "AX 역할 배치 의사결정 보조"와 "응답/관찰 경향"으로만 표현한다.

## 2. Model Position

`AX Capability Model`은 AEB 위에 올라가는 별도 capability layer다.

관계:

- AEB: 측정/검증/근거 수준 관리.
- Team contribution balance: 팀 내 기여 신호.
- AX Capability Model: AI-native 업무 환경에서 필요한 행동 역량 신호.
- Team-local calibration: 조직별 AX 성숙도와 업무 방식에 맞춘 기준선.

## 3. Capability Keys

| Capability key | Display name | Definition | Observable signal | Overuse risk |
| --- | --- | --- | --- | --- |
| `ai_workflow_fluency` | AI 업무 흐름 통합 | AI 도구를 단발성 사용이 아니라 업무 흐름 안에 자연스럽게 배치하는 역량 | 반복 업무에서 AI 사용 지점을 찾고 산출물 흐름에 연결함 | 도구 사용 자체를 성과로 착각할 수 있음 |
| `automation_judgment` | 자동화 판단 | 자동화할 일과 사람이 판단해야 할 일을 구분하는 역량 | 반복성, 리스크, 예외 가능성을 기준으로 자동화 범위를 정함 | 과도한 자동화로 책임/품질 공백이 생길 수 있음 |
| `context_engineering` | 맥락 구조화 | AI가 좋은 결과를 내도록 목표, 제약, 자료, 기준을 구조화하는 역량 | AI에게 필요한 배경자료와 판단 기준을 명확히 제공함 | prompt 기술만을 과대평가할 수 있음 |
| `human_ai_collaboration` | 인간-AI 협업 | AI 결과를 사람의 협업 과정과 의사결정에 연결하는 역량 | AI 초안을 팀 논의, 검토, 실행 계획으로 전환함 | AI 결과를 협업 우회 수단으로 사용할 수 있음 |
| `ai_output_evaluation` | AI 결과 검토 | AI 산출물의 오류, 누락, 편향, 품질을 검토하는 역량 | 근거 확인, 비교 검토, 사실성/일관성 점검을 수행함 | 검토가 과도해 속도 이점이 사라질 수 있음 |
| `risk_governance_awareness` | AI 리스크/거버넌스 인식 | 보안, 개인정보, 저작권, 편향, 책임 문제를 인식하는 역량 | 민감정보/고객자료/외부전송/결과 책임을 점검함 | 리스크 회피가 과도해 실험이 막힐 수 있음 |
| `learning_velocity` | 학습 속도 | 새 AI 도구와 업무 방식을 빠르게 학습하고 적용하는 역량 | 새 도구를 작은 실험으로 확인하고 팀에 공유함 | 검증되지 않은 도구를 성급히 도입할 수 있음 |
| `domain_judgment` | 도메인 판단 | AI 결과를 업무/산업/고객 맥락으로 판단하는 역량 | AI 제안을 도메인 기준, 고객 상황, 운영 제약으로 검토함 | 기존 경험에 묶여 새로운 가능성을 낮게 볼 수 있음 |
| `change_enablement` | AX 변화 실행 | AI 도입으로 바뀌는 업무 방식을 주변 사람과 함께 실행하는 역량 | 프로세스 변경, 교육, 역할 조정, 저항 완화를 지원함 | 변화 추진이 과도하면 팀 피로가 커질 수 있음 |

## 4. Theoretical Basis

| Reference area | AX model usage | Claim boundary |
| --- | --- | --- |
| Human-AI symbiosis | AI와 사람의 상호보완적 의사결정 역량 정의 | AI 활용 빈도를 역량으로 단순 환산하지 않음 |
| Human-AI interaction | AI output 이해, 검토, 수정, 통제 가능성 반영 | UI guideline을 개인 역량 검사로 주장하지 않음 |
| NIST AI RMF | govern/map/measure/manage 관점에서 리스크 인식 포함 | 조직 인증이나 compliance 평가로 주장하지 않음 |
| ISO/IEC 42001 | AI management system 관점에서 책임 있는 운영 역량 반영 | ISO 인증 대체 평가가 아님 |
| Future skills research | AI/big data와 human skills의 결합 필요성 반영 | 특정 직무별 미래 성과를 예측한다고 주장하지 않음 |
| Team-local calibration | 조직별 AX 성숙도에 따라 해석 차등화 | 모든 조직에 동일한 AX 인재상 적용 금지 |

## 5. Input Signals

초기에는 AX capability를 단일 점수로 산출하지 않는다.

| Source | Use | Evidence status |
| --- | --- | --- |
| Self-report AX item bank | 개인의 AI 업무 상황 응답 경향 | draft/pilot only |
| Skill input | AI tool, automation, data, security, domain skill evidence | staging/admin review |
| Manager/PM behavior rating | 실제 프로젝트에서 관찰된 AX 행동 | human calibration input |
| Project outcome | AI 활용 프로젝트 결과, 재작업, 품질, 리스크 event | validation input |
| AI synthetic review | 문항/리포트 문구 pre-review | human evidence 대체 불가 |
| External trait observations | Big Five/self-report/text-inferred 등 보조 신호 | optional/experimental |

## 6. Scoring Policy

초기 scoring policy:

- capability별 raw score는 보관하지 않고 source별 observation을 먼저 축적한다.
- self-report만 있는 경우 confidence ceiling은 0.60으로 제한한다.
- manager/PM behavior rating이 있으면 confidence 후보를 높일 수 있지만 rater bias를 함께 기록한다.
- project outcome과 반복 관찰이 연결되기 전에는 operational candidate로 표시하지 않는다.
- 낮은 capability signal은 결함이 아니라 팀 보완 또는 역할 배치 검토 신호다.

## 7. Team-Local Calibration

AX capability 해석에는 조직 맥락이 필수다.

Calibration context 후보:

- 조직 AX maturity level.
- AI 도구 사용 허용 범위.
- 데이터/보안/규제 민감도.
- 업무 자동화 가능성.
- 프로젝트 속도/품질 우선순위.
- 고객/산업 도메인 복잡도.

예시:

- 스타트업 탐색팀은 `learning_velocity`, `external_exploration`, `context_engineering` 신호가 중요할 수 있다.
- SI 구축팀은 `implementation_structure`, `risk_governance_awareness`, `ai_output_evaluation` 신호가 중요할 수 있다.
- 규제 산업 조직은 `automation_judgment`, `domain_judgment`, `risk_governance_awareness` 신호가 더 중요할 수 있다.

## 8. Product Reporting

권장 표현:

```text
현재 수집된 응답/관찰 근거에서는 AI 결과 검토와 도메인 판단 연결 신호가 상대적으로 강합니다.
자동화 기회 발굴과 workflow 재설계 신호는 추가 관찰이 필요합니다.
이 팀에서는 AI 도구 탐색 역할보다 결과 검증/품질 보강 역할 후보로 검토할 수 있습니다.
```

금지 표현:

```text
이 사람은 AI-native 조직에 맞는 사람입니다.
이 사람은 AX 조직에 맞지 않습니다.
이 사람은 AI 시대에 도태될 위험이 큽니다.
```

## 9. Product Gate

제품 연결 전 조건:

1. capability key별 문항 또는 관찰 신호가 최소 2개 이상 존재한다.
2. AX item/behavior anchor에 대해 content review를 통과한다.
3. pilot 응답 `N >= 30` 이상에서 분포와 응답 품질을 확인한다.
4. manager/PM rating과 project outcome을 일부 연결한다.
5. organization AX maturity context를 함께 기록한다.
6. source, confidence, evidence level을 리포트에 항상 표시한다.
7. 운영 `matrix_scores`에 자동 sync하지 않는다.

## 10. Next Work

1. AX item bank v1.3 후보 문항 작성.
2. AX behavior rating scale과 outcome schema를 reviewer template/CSV collection format으로 전환.
3. AI synthetic reviewer로 AX 문항/리포트 문구 pre-review 실행.
4. human/domain reviewer에게 AX capability model, behavior rating, outcome schema review 요청.
5. pilot 전 source agreement와 outcome linkage 분석 계획을 확정.

## 11. References

- NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework
- NIST AI RMF Playbook: https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook
- ISO/IEC 42001:2023 AI management systems: https://www.iso.org/standard/81230.html
- WEF Future of Jobs Report 2025: https://www.weforum.org/publications/the-future-of-jobs-report-2025/
- Jarrahi, M. H. (2018), Human-AI symbiosis in organizational decision making: https://doi.org/10.1016/j.bushor.2018.03.007
- Amershi et al. (2019), Guidelines for Human-AI Interaction: https://doi.org/10.1145/3290605.3300233
