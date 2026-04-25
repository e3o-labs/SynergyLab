# Team Contribution Balance Mapping v1 (AEB Draft, 2026-04-23)

## 1. Purpose

본 문서는 `team_contribution_balance` 모델의 contribution key를 SynergyLab v1.2 item bank, Big Five 가설, manager/PM 행동평가, project outcome과 연결하는 초기 mapping 초안이다.

이 문서는 운영 점수 산식이 아니다.

- contribution key는 팀 구성 의사결정 보조 신호다.
- Big Five crosswalk는 가설이며 자동 산식으로 사용하지 않는다.
- manager/PM rating은 human calibration input이며 개인 평가 자동화가 아니다.
- 운영 `matrix_scores`에 자동 반영하지 않는다.

## 2. Mapping Principles

1. 하나의 contribution key는 단일 문항이나 단일 Big Five trait로 확정하지 않는다.
2. 최소 2개 이상의 item/observation source가 있어야 contribution signal 후보로 본다.
3. self-report, manager/PM rating, project outcome은 분리 저장하고 confidence로 구분한다.
4. text-inferred Big Five는 experimental signal로만 둔다.
5. 파일럿 전 threshold와 role coverage 기준은 고정하지 않는다.

## 3. Contribution Mapping

| Contribution key | Primary AEB item candidates | Secondary AEB item candidates | Big Five hypothesis | Manager/PM behavior rating candidates | Project outcome candidates |
| --- | --- | --- | --- | --- | --- |
| `idea_generation` | `ideation_style_candidate_02`, `ideation_style_candidate_03` | `learning_orientation_candidate_03`, `tech_adoption_candidate_02` | Openness positive | 새로운 대안 제시, 문제 재정의, 초기 아이디어 확장 | 기획안 대안 수, 신규 접근 채택 여부, 초기 문제정의 품질 |
| `critical_evaluation` | `release_risk_candidate_02`, `release_risk_candidate_03` | `refactor_risk_candidate_02`, `ideation_style_legacy_01` | Conscientiousness mixed, Emotional Stability mixed | 리스크 사전 발견, 근거 기반 반대, 의사결정 전 검토 | 결함 사전 차단, 재작업 감소, 리스크 로그 품질 |
| `execution_drive` | `change_response_candidate_03`, `ambiguity_response_candidate_02` | `release_risk_candidate_03`, `rule_flexibility_candidate_03` | Extraversion mixed, Emotional Stability mixed | 장애물 발생 시 실행 지속, 빠른 우선순위 조정, 일정 압박 대응 | 일정 준수, blocker 해소 속도, 의사결정 지연 감소 |
| `implementation_structure` | `process_improvement_candidate_02`, `process_improvement_candidate_03` | `rule_flexibility_candidate_02`, `learning_orientation_candidate_02` | Conscientiousness positive | 업무 분해, 절차화, 반복 운영 안정화 | 작업 누락 감소, handoff 품질, 운영 재현성 |
| `quality_completion` | `release_risk_legacy_01`, `release_risk_candidate_02` | `process_improvement_legacy_01`, `refactor_risk_candidate_03` | Conscientiousness positive | 마감 전 검수, 오류 탐지, 완료 기준 유지 | 결함률, 고객 수정 요청, QA 통과율 |
| `coordination` | `rule_flexibility_candidate_02`, `change_response_candidate_02` | `ambiguity_response_candidate_03`, `rule_flexibility_legacy_01` | Extraversion mixed, Agreeableness mixed | 이해관계자 정렬, 역할 명확화, 일정/범위 재합의 | 의사결정 리드타임, 커뮤니케이션 누락, escalation 수 |
| `relationship_support` | `ideation_style_candidate_02`, `rule_flexibility_candidate_03` | `change_response_legacy_01`, `ambiguity_response_candidate_03` | Agreeableness positive | 갈등 완화, 발언 기회 보장, 팀 분위기 회복 | 갈등 escalation 감소, 회고 만족도, 팀 지속 의향 |
| `external_exploration` | `tech_adoption_candidate_02`, `learning_orientation_candidate_02` | `tech_adoption_candidate_03`, `ideation_style_candidate_03` | Openness positive, Extraversion mixed | 외부 사례 탐색, 고객/시장 정보 수집, 네트워크 활용 | 고객 인터뷰 수, 외부 사례 반영, 파트너/시장 단서 |
| `specialist_depth` | `learning_orientation_legacy_01`, `learning_orientation_candidate_03` | skill depth evidence, `refactor_risk_candidate_02` | Openness mixed, Conscientiousness mixed | 전문 이슈 해결, 기술 검토, 깊이 있는 리뷰 | 기술 리스크 해결, 전문 검토 품질, 난제 처리 기록 |

## 4. Evidence Weighting Policy

초기에는 weighted score를 운영 산식으로 고정하지 않는다. 대신 source별 confidence를 분리한다.

권장 source priority for interpretation:

1. Human/domain rating with behavior evidence.
2. Repeated project outcome evidence.
3. SynergyLab self-report item pattern.
4. Optional Big Five self-report.
5. Text-inferred Big Five or AI synthetic signal.

초기 confidence guide:

| Source | Default confidence ceiling | Notes |
| --- | --- | --- |
| Self-report item only | 0.60 | 응답 경향 신호 |
| Manager/PM rating only | 0.70 | rater bias 가능성 |
| Self-report + manager agreement | 0.80 | source agreement 확인 필요 |
| Project outcome linked | 0.85 | outcome 품질 검토 필요 |
| Multi-project evidence | 0.90 | L3 이후 후보 |
| Text-inferred Big Five | 0.35 | experimental |
| AI synthetic review | 0.30 | 문항/리포트 pre-review만 |

## 5. Minimum Evidence Gate

| Gate | Requirement | Allowed output |
| --- | --- | --- |
| `TCB-L0` | contribution key 정의와 mapping 문서화 | 내부 검토 |
| `TCB-L1` | item/behavior mapping human review | advisory wording 후보 |
| `TCB-L2` | pilot response `N >= 30`, manager rating 일부 수집 | low-confidence team balance preview |
| `TCB-L3` | 프로젝트/TFT outcome 20개 이상 연결 | operational candidate |
| `TCB-L4` | 반복 고객/팀 검증, 오용 방지 정책 | SaaS evidence package 후보 |

## 6. Reporting Rule

리포트는 contribution key를 “역할 배정”으로 표시하지 않는다.

권장:

```text
이 팀은 현재 응답 경향 기준으로 구현 구조화와 완성도 점검 신호가 상대적으로 강합니다.
초기 탐색 단계에서는 외부 탐색 또는 아이디어 발산 신호를 보완하는 운영 전략을 검토할 수 있습니다.
```

금지:

```text
이 사람은 실행 담당자입니다.
이 팀은 창의성이 부족합니다.
이 후보는 특정 역할에 맞지 않습니다.
```

## 7. Review Checklist

리뷰어는 각 mapping에 대해 아래를 확인한다.

- contribution key가 팀 구성 의사결정에 실무적으로 의미 있는가?
- AEB item 후보가 해당 contribution을 직접 반영하는가?
- Big Five crosswalk가 과도한 성격 추정으로 보이지 않는가?
- manager/PM rating이 관찰 가능한 행동으로 표현되어 있는가?
- project outcome 후보가 실제 수집 가능한가?
- 낮은 신호가 결함처럼 표현되지 않는가?

## 8. Next Work

1. Review packet 기준으로 mapping table 검토를 실행한다: `docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`.
2. Mapping review template을 리뷰어별로 복제해 사용한다: `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`.
3. AI synthetic reviewer로 mapping 문구 stress test.
4. 파일럿 수집용 export schema 작성.
