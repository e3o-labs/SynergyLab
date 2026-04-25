# Team Contribution Balance Model v1 (AEB Draft, 2026-04-23)

## 1. Purpose

본 문서는 SynergyLab 자체 `team_contribution_balance` 모델 후보를 정의한다. 목적은 Belbin Team Roles의 “팀 역할 균형” 관점은 참고하되, 공식 Belbin 역할명/문항/채점 체계를 복제하지 않고 SynergyLab의 public intake, staging, admin review, AEB validation 흐름에 맞는 자체 모델을 만드는 것이다.

이 문서는 운영 알고리즘 적용안이 아니다.

- Belbin SPI 또는 공식 Belbin assessment를 구현하지 않는다.
- Big Five 점수만으로 팀 역할을 자동 배정하지 않는다.
- 운영 `matrix_scores`에 자동 반영하지 않는다.
- 검증 전 제품 리포트에서는 “응답 경향”과 “팀 구성 의사결정 보조”로만 표현한다.

## 2. Model Position

`team_contribution_balance`는 개인 성격 유형이 아니라 팀 내 기여 신호를 보는 모델이다.

사용 목적:

- 긴급 TFT/구축사업/스타트업 팀 구성 시 역할 공백과 중복 가능성 파악.
- 팀 전체가 실행, 탐색, 품질, 조율, 전문성 중 어디에 치우치는지 파악.
- 팀별 calibration과 프로젝트 outcome 데이터를 수집해 후속 검증.

금지 목적:

- 개인 선별 자동화.
- 채용/보상/성과평가 자동 판단.
- 공식 Belbin Team Role 결과처럼 표시.
- Big Five 또는 텍스트 분석 결과만으로 최종 역할 부여.

## 3. Contribution Keys

| Contribution key | Group | Display name | Description | Primary use case | Possible overuse risk |
| --- | --- | --- | --- | --- | --- |
| `idea_generation` | `thinking` | 아이디어 발산 | 새로운 접근, 대안, 가능성을 넓히는 기여 신호 | 초기 기획, 문제정의, 신규 서비스/제품 방향 탐색 | 실행 제약이나 우선순위 정리가 늦어질 수 있음 |
| `critical_evaluation` | `thinking` | 비판적 검토 | 대안의 현실성, 리스크, 근거를 검토하는 기여 신호 | 의사결정 전 검토, 리스크 높은 프로젝트의 품질 보강 | 아이디어 발산을 조기에 위축시킬 수 있음 |
| `execution_drive` | `execution` | 실행 추진 | 압박 상황에서 방향을 정하고 실행을 밀어붙이는 기여 신호 | 일정 압박, 빠른 의사결정, 장애물 돌파 | 충분한 합의나 검토 없이 속도를 우선할 수 있음 |
| `implementation_structure` | `execution` | 구현 구조화 | 계획, 절차, 역할, 실행 순서를 정리하는 기여 신호 | 구축사업, 반복 운영, 복잡한 업무 분해 | 상황 변화에 대한 조정이 늦어질 수 있음 |
| `quality_completion` | `quality` | 완성도 점검 | 오류, 누락, 마감 품질을 확인하고 마무리하는 기여 신호 | 출시 전 점검, 산출물 품질관리, 고객 전달 전 검수 | 완료 기준이 높아 일정 부담이 커질 수 있음 |
| `coordination` | `coordination` | 조율과 정렬 | 목표, 역할, 이해관계자 기대를 정렬하는 기여 신호 | 다부서 협업, TFT 운영, 의사결정 정렬 | 조율 과정이 길어지면 실행 속도가 늦어질 수 있음 |
| `relationship_support` | `coordination` | 관계 지원 | 갈등을 완화하고 팀 내 발언/협업 안전감을 높이는 기여 신호 | 갈등 상황, 신규 팀 형성, 협업 마찰 완화 | 필요한 직면이나 어려운 결정을 미룰 수 있음 |
| `external_exploration` | `thinking` | 외부 탐색 | 외부 정보, 고객, 시장, 네트워크에서 단서를 가져오는 기여 신호 | 시장 조사, 고객 발견, 외부 파트너 탐색 | 후속 실행이나 정리가 부족할 수 있음 |
| `specialist_depth` | `expertise` | 전문성 깊이 | 특정 영역의 깊은 지식과 전문 판단을 제공하는 기여 신호 | 기술 난제, 전문 검토, 고난도 의사결정 | 전체 맥락보다 전문 영역에 집중할 수 있음 |

## 4. Input Signals

초기에는 단일 source로 contribution score를 산출하지 않는다. 아래 신호를 분리 저장하고, evidence level이 충분할 때 결합한다.

| Source | Use | Evidence level |
| --- | --- | --- |
| SynergyLab v1.2 item bank | 업무 상황별 응답 경향 | AEB L1/L2 이후 |
| Big Five self-report | optional external trait evidence | 별도 동의/출처 필요 |
| text-inferred Big Five | experimental signal only | 운영 사용 금지 |
| manager/PM behavior rating | 팀별 calibration input | human review 필요 |
| project outcome | criterion/field utility evidence | AEB L3 이후 |
| AI synthetic review | 문항/리포트 pre-review | human evidence 대체 불가 |

## 5. Hypothesis Crosswalk

아래 crosswalk는 가설이다. 제품 알고리즘으로 확정하지 않는다.

| Contribution key | SynergyLab construct candidates | Big Five hypothesis | Human/outcome evidence needed |
| --- | --- | --- | --- |
| `idea_generation` | `ideation_style`, `learning_orientation` | Openness positive signal | 아이디어 회의 기여, 초기 기획 산출물 |
| `critical_evaluation` | `release_risk`, `refactor_risk` | Conscientiousness/Emotional Stability mixed | 리스크 탐지, 사전 검토 품질 |
| `execution_drive` | `change_response`, `ambiguity_response` | Extraversion/Emotional Stability mixed | 일정 압박 상황 실행 기록 |
| `implementation_structure` | `process_improvement`, `rule_flexibility` | Conscientiousness positive signal | 계획 준수, 업무 분해, 반복 운영 안정성 |
| `quality_completion` | `release_risk`, `process_improvement` | Conscientiousness positive signal | 결함/재작업/검수 품질 |
| `coordination` | `rule_flexibility`, `change_response` | Extraversion/Agreeableness mixed | 이해관계자 정렬, 회의/결정 로그 |
| `relationship_support` | `rule_flexibility`, `ideation_style` | Agreeableness positive signal | 갈등 완화, 팀 발언 안전감 피드백 |
| `external_exploration` | `tech_adoption`, `learning_orientation` | Openness/Extraversion mixed | 외부 정보 수집, 고객/시장 탐색 |
| `specialist_depth` | skill depth, `learning_orientation` | Openness/Conscientiousness mixed | 전문 문제 해결, 리뷰 품질 |

## 6. Team Balance Metrics

초기 team-level 지표는 설명 가능한 통계만 사용한다.

```text
coverage_ratio =
  count(contribution_key where team_score >= threshold) / total_contribution_keys

dominance_ratio =
  max(contribution_score) / sum(contribution_score)

gap_count =
  count(contribution_key where team_score < low_threshold)

redundancy_count =
  count(contribution_key where many members exceed high_threshold)
```

주의:

- threshold는 파일럿 전 고정하지 않는다.
- 낮은 contribution score는 결함이 아니라 팀 보완 신호다.
- 팀 목적에 따라 필요한 contribution key가 달라진다.

## 7. Reporting Language

권장:

```text
현재 수집된 응답 경향 기준으로 이 팀은 실행 구조화와 완성도 점검 신호가 상대적으로 강합니다.
반면 외부 탐색과 아이디어 발산 신호는 낮게 나타나므로,
초기 기획 단계에서는 외부 정보 수집 또는 발산 역할을 보완하는 운영 전략을 검토할 수 있습니다.
```

금지:

```text
이 팀은 창의성이 낮습니다.
이 사람을 특정 역할에서 자동 제외해야 합니다.
이 팀은 심리학적으로 검증된 결과상 혁신이 어렵습니다.
```

## 8. Product Gate

제품 연결 전 조건:

1. contribution key별 문항 또는 관찰 신호가 최소 2개 이상 존재한다.
2. human/domain review에서 construct relevance를 통과한다.
3. 파일럿 응답 `N >= 30` 이상에서 분포와 극단 응답을 확인한다.
4. 프로젝트/TFT outcome과 최소한의 사후 평가를 연결한다.
5. source, confidence, evidence level을 리포트에 항상 표시한다.
6. 운영 `matrix_scores`에 자동 sync하지 않는다.

## 9. Next Work

1. `external_trait_observations` SQL draft 리뷰: `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`.
2. contribution key별 item bank mapping 리뷰: `docs/specs/team-contribution-balance-mapping-v1.md`.
3. manager/PM behavior rating scale 리뷰: `docs/specs/team-contribution-behavior-rating-scale-v1.md`.
4. AI synthetic reviewer로 reporting language stress test 실행.
5. 파일럿 후 threshold 후보를 별도 문서로 정의.
