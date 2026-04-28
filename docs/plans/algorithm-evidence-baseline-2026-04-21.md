# Algorithm Evidence Baseline (AEB) Phase Plan (2026-04-21)

## 1. Purpose

Algorithm Evidence Baseline(AEB)은 SynergyLab의 설문, 점수화, 팀 기준선, 검증 절차를 제품의 과학적 베이스라인으로 분리 관리하는 단계다. 이 단계의 목적은 사용자의 경험적 아이디어를 바로 운영 알고리즘으로 확정하는 것이 아니라, 보편적인 측정 개념과 실무 검증 절차로 정리해 SaaS 제품의 신뢰 기반을 만드는 것이다.

AEB는 기능 출시 단계가 아니다. AEB 산출물은 public intake, staging, admin review 흐름 위에 올라가는 **미적용 설계/검증 기준**이며, 검증되지 않은 알고리즘은 운영 `matrix_scores`에 자동 반영하지 않는다.

## 2. Product Position

SynergyLab의 알고리즘 표현은 아래 범위로 제한한다.

- 팀 구성 의사결정 보조
- 업무 상황 기반 응답 경향
- 팀 기준선과 팀-local calibration
- human-in-the-loop 검토
- evidence level 기반 검증 단계

아래 표현은 검증 전 제품 설명에서 사용하지 않는다.

- 과학적으로 검증된 개인 평가도구
- 개인 자동 선별
- 개인 순위화 또는 우열 비교
- 채용/보상/성과평가 자동 판단

## 3. AEB Four Models

### 3-1. Theory Model

목표는 근거 이론을 명확히 하되, 주장 범위를 제한하는 것이다.

| Reference | AEB Usage | Claim Boundary |
| --- | --- | --- |
| Big Five / IPIP | 업무 선호 문항 설계의 배경 차원 참고 | 현재 설문을 Big Five 검사로 주장하지 않는다 |
| HEXACO | 팀 행동과 협업 리스크 관련 배경 참고 | HEXACO 점수를 산출한다고 주장하지 않는다 |
| Team composition research | 개인 속성의 평균, 분산, 다양성이 팀 결과와 연결될 수 있음을 모델링 | 모든 팀에 같은 최적 성향이 있다고 주장하지 않는다 |
| Psychological safety | 팀 성과에서 안전한 발언 환경의 중요성을 해석 배경으로 사용 | 성향 분산을 심리적 안전감으로 직접 측정하지 않는다 |
| Testing standards | validity evidence, reliability, fairness, intended use 제한 기준으로 사용 | 검증 전 평가도구로 판매하지 않는다 |

핵심 원칙:

- 이론 이름은 권위 부여가 아니라 해석 한계 설정에 사용한다.
- 문항, 구성개념, 점수, 결과 해석의 대응표를 항상 남긴다.
- 이론적 배경과 실증 검증은 별도 산출물로 관리한다.

## 4. Measurement Model

현재 9문항 Guardian-Explorer 축은 `v1.0 legacy`로 보존한다. AEB에서는 기존 점수를 폐기하지 않고, 문항 메타데이터와 하위 구성개념을 추가해 해석 가능성을 높인다.

최소 메타데이터:

- `prompt_text`: 응답자가 보는 실제 상황 질문
- `construct_key`: 측정하려는 구성개념
- `score_direction`: 점수 방향
- `weight`: 문항 가중치
- `interpretation_note`: 결과 해석 제한/주의 문구

초기 구성개념 후보:

- `tech_adoption`
- `process_improvement`
- `learning_orientation`
- `release_risk`
- `refactor_risk`
- `ambiguity_response`
- `rule_flexibility`
- `change_response`
- `ideation_style`

점수 원칙:

- 총 Y 점수는 유지하되, 구성개념별 응답 경향을 병행 산출한다.
- 높은 점수/낮은 점수 대신 방향과 맥락을 표시한다.
- confidence는 표본 수, 응답 품질, source agreement를 기반으로 별도 표시한다.

상세 측정 기준:

- Measurement model spec: `docs/specs/algorithm-evidence-measurement-model-v1.md`
- Item bank v1.2 draft: `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- v1.0 9문항은 construct별 단일 문항이므로 construct-level reliability를 주장하지 않는다.
- v1.1에서는 domain-level 경향과 문항별 방향 요약을 우선 사용한다.
- v1.2는 운영 적용 전 content validity review와 파일럿 검증을 통과해야 한다.

## 5. Team Calibration Model

Team Calibration Model은 기존 팀원 설문, 리더/PM 정성 평가, 프로젝트 outcome을 묶어 팀별 기준선을 만드는 모델이다. 이는 범용 성향 점수만으로 조직별 업무 방식과 팀 문화를 설명하기 어렵다는 문제를 다룬다.

데이터 흐름:

1. 기존 팀원 또는 후보자가 public intake 또는 로그인 self 입력으로 설문/스킬을 제출한다.
2. 운영자는 staging/admin review에서 입력 품질을 확인한다.
3. 리더/PM은 역할 수행 정합성, 협업 마찰, 요구 변경 대응, 리스크 감지, 실행 안정성, 탐색 기여를 1~5 행동 기준 척도로 평가한다.
4. 프로젝트/TFT outcome을 일정, 품질, 재작업, 갈등/에스컬레이션, 만족도 등으로 기록한다.
5. 팀별 calibration profile은 기준선, 보정 계수, confidence, 적용 제한을 산출한다.

표본 수 게이트:

| Calibration sample count | Behavior |
| --- | --- |
| `N < 5` | 팀 기준선 생성 금지, global 기준만 표시 |
| `N 5~9` | 참고용 기준선만 생성, 낮은 confidence 표시 |
| `N 10~29` | 제한적 team-local calibration 후보 |
| `N >= 30` | 운영 적용 후보, 단 outcome 품질 검토 필요 |

운영 원칙:

- 보정 전/후 점수를 모두 보관한다.
- 표본이 부족하면 "근거 부족"으로 표시한다.
- calibration은 개인 평가가 아니라 팀 조합 해석에만 사용한다.
- calibration 결과는 별도 검증 전까지 `matrix_scores`에 자동 반영하지 않는다.

## 6. Validation Model

정확도는 하나의 값이 아니라 다음 네 가지로 분리한다.

| Accuracy Type | Meaning | Evidence |
| --- | --- | --- |
| Measurement accuracy | 설문이 의도한 업무 선호를 일관되게 측정하는가 | 문항 분포, 문항-총점 상관, 내적 일관성 |
| Interpretation accuracy | 사용자가 결과를 올바르게 이해하는가 | 리포트 이해도 테스트, 오해 피드백 |
| Recommendation accuracy | 팀 구성 제안이 실무자 판단과 정합적인가 | 추천 수용률, 리더 사후 평가 |
| Outcome accuracy | 팀 구성 제안이 실제 프로젝트 결과와 연결되는가 | 일정, 품질, 재작업, 갈등/에스컬레이션, 만족도 |

Evidence level:

| Level | Name | Minimum Evidence |
| --- | --- | --- |
| `L0` | MVP explainability | 계산식/목적/제한 문서화 |
| `L1` | Content validity | 구성개념 정의, 전문가 리뷰, 문항 수정 이력 |
| `L2` | Early reliability | 개인 응답 `N >= 30`, 팀 5개 이상, 분포/문항 품질 검토 |
| `L3` | Field utility | 개인 응답 `N >= 100`, 프로젝트/TFT 20개 이상, outcome 연계 |
| `L4` | SaaS evidence package | 백서, 파일럿 케이스, 운영 가이드, 한계 문서 |

## 7. Interfaces And Draft Specs

AEB의 첫 구현 산출물은 미적용 SQL draft다.

- SQL draft: `docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`
- 적용 상태: non-applied draft
- 자동 DB ensure 적용 대상: 아님
- public intake/staging/admin review 아키텍처 변경: 없음. 단, AX self-observation은 검증 데이터 수집을 위해 staging-only payload로 추가됨.
- 운영 `matrix_scores` 자동 반영: 금지

Draft interface groups:

- Survey metadata: `trait_questions.prompt_text`, `construct_key`, `score_direction`, `weight`, `interpretation_note`
- Calibration: `team_calibration_profiles`, `team_calibration_samples`, `team_qualitative_ratings`
- Validation: `team_project_outcomes`, `team_recommendation_feedback`, `survey_validation_runs`
- Measurement algorithm: `docs/specs/algorithm-evidence-measurement-model-v1.md`
- Item bank: `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- Content validity review packet: `docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`
- Item review log: `docs/specs/algorithm-evidence-item-review-log-v1.md`
- AI synthetic reviewer protocol: `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`
- Big Five/Belbin fit review: `docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`
- External trait observations draft: `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`
- Team contribution balance model: `docs/specs/team-contribution-balance-model-v1.md`
- Team contribution balance mapping: `docs/specs/team-contribution-balance-mapping-v1.md`
- Team contribution behavior rating scale: `docs/specs/team-contribution-behavior-rating-scale-v1.md`
- Team contribution balance review packet: `docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`
- AX organization fit review: `docs/reviews/ax-organization-fit-review-2026-04-26.md`
- AX theory background review: `docs/reviews/ax-capability-theory-background-review-2026-04-26.md`
- AX capability model: `docs/specs/ax-capability-model-v1.md`
- AX capability/team contribution crosswalk: `docs/specs/ax-capability-team-contribution-crosswalk-v1.md`
- AX evidence peer review: `docs/reviews/ax-evidence-peer-review-2026-04-28.md`
- AX behavior rating scale: `docs/specs/ax-behavior-rating-scale-v1.md`
- AX validation outcome schema: `docs/specs/ax-validation-outcome-schema-v1.md`
- AX validation SQL draft: `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`

## 8. Product Gate

AEB 산출물이 제품에 연결되려면 아래 조건을 통과해야 한다.

1. 문항 메타데이터와 public intake 표시가 기존 제출 흐름을 깨지 않는다.
2. calibration 스펙은 표본 부족 시 보정하지 않는 규칙을 포함한다.
3. 검증 전 제한 문구가 README/ROADMAP/task/제품 UI에 반영된다.
4. public intake smoke와 admin console smoke가 기존 경로 기준으로 통과한다.
5. calibration 관련 기능은 별도 smoke가 생기기 전까지 운영 경로에 연결하지 않는다.

## 9. References

- AERA/APA/NCME Standards for Educational and Psychological Testing: https://www.aera.net/Publications/Books/Standards-for-Educational-Psychological-Testing-2014-Edition
- Bell, 2007, team composition meta-analysis: https://doi.org/10.1037/0021-9010.92.3.595
- Mathieu et al., 2014, team composition models review: https://doi.org/10.1177/0149206313503014
- Edmondson, 1999, psychological safety: https://doi.org/10.2307/2666999
- Google re:Work Project Aristotle: https://rework.withgoogle.com/en/guides/understanding-team-effectiveness
- IPIP Big Five background: https://ipip.ori.org/Finding_Scales_to_Measure_Particular_Constructs.htm
- HEXACO review: https://doi.org/10.1177/1088868306294907
