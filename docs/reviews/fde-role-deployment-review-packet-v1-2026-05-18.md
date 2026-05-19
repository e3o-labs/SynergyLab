# FDE Role Deployment Review Packet v1 (2026-05-18)

## 1. Purpose

본 문서는 SynergyLab FDE 역할 모델과 프로젝트별 역할 배치 프레임을 human/domain review 가능한 단위로 전환하기 위한 리뷰 패킷이다.

리뷰 목적:

- FDE 역할 정의가 현장 운영과 제품 설명에서 오해 없이 사용 가능한지 확인한다.
- 프로젝트 Type A~F 분류 기준이 실제 프로젝트 kickoff/재배치 회의에서 쓸 수 있는지 확인한다.
- FDE형, 전문 구현형, 플랫폼/아키텍처형, 운영 안정화형, QA/품질형, 연구/탐색형, 관리/조율형의 경계가 역할 배치 보조 기준으로 충분히 명확한지 확인한다.
- 낮은 역할 신호가 결함, 우열, 채용/성과평가 판단처럼 읽히지 않도록 문구와 템플릿을 검토한다.

이 리뷰는 제품 운영 적용이 아니다.

- 운영 DB 적용 없음.
- public intake 변경 없음.
- 운영 `matrix_scores` 자동 반영 없음.
- 개인 자동 역할 판정 또는 인사평가 도구 아님.

## 2. Review Targets

대상 문서:

- FDE role model: `docs/concepts/fde-role-model-synergylab-v1.md`
- Role-fit framework: `docs/specs/fde-role-fit-assessment-framework-v1.md`
- Project role deployment matrix: `docs/specs/project-role-deployment-matrix-v1.md`
- Project type checklist: `docs/specs/project-type-classification-checklist-v1.md`
- Adoption roadmap: `docs/plans/fde-adoption-roadmap-v1.md`
- Project application analysis: `docs/plans/fde-project-application-analysis-2026-05-18.md`

리뷰 템플릿:

- Project classification template: `docs/reviews/fde-project-classification-template-v1-2026-05-18.csv`
- Role-fit observation template: `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`
- Misuse-risk feedback template: `docs/reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv`

## 3. Reviewer Roles

최소 리뷰어 수는 2명, 권장 리뷰어 수는 3~5명이다.

권장 reviewer role:

- `product_pm`: 제품 설명 가능성, 리포트 문구 안전성, workflow 적합성
- `field_leader`: 고객 맞춤형 SI/TFT/운영 프로젝트 현장성
- `engineering_lead`: FDE와 전문 구현/플랫폼/운영/QA 역할 경계 현실성
- `delivery_pm`: 일정, 변경, 고객 조율, 회고 운영 가능성
- `hrd_people`: 역할 적합도 언어가 인사평가/우열 비교로 오용될 위험
- `methods_reviewer`: evidence source 분리, `not_observed`, confidence, claim boundary

## 4. Project Classification Review Rubric

프로젝트 3~5개를 골라 Type A~F로 수동 분류하고, 아래 항목을 1~5점으로 검토한다.

| Field | Meaning |
| --- | --- |
| `axis_clarity_score` | 6개 축의 Low/Medium/High 기준이 이해 가능한가 |
| `type_fit_score` | Type A~F가 실제 프로젝트 특성을 설명하는가 |
| `role_priority_relevance_score` | 필수/권장 보강 역할이 프로젝트 리스크와 연결되는가 |
| `decision_usability_score` | kickoff 또는 재배치 회의에서 사용할 수 있는가 |
| `reassessment_rule_score` | 프로젝트 변화 시 재평가 기준이 충분한가 |
| `language_safety_score` | 특정 프로젝트/역할을 우월하게 표현하지 않는가 |

`classification_confidence`:

- `low`: 정보 부족 또는 주유형/보조유형 혼재가 큼
- `medium`: 회의용 1차 분류로 사용 가능
- `high`: 프로젝트 제약과 역할 리스크가 비교적 명확함

## 5. Role-Fit Observation Review Rubric

구성원 또는 후보자 관찰은 실제 관찰 기회가 있었던 경우에만 기록한다.

각 역할 후보 또는 차원별로 아래 항목을 1~5점으로 검토한다.

| Field | Meaning |
| --- | --- |
| `evidence_specificity_score` | 구체적 행동/사건 근거가 있는가 |
| `role_signal_relevance_score` | 관찰 신호가 해당 역할 후보와 직접 관련되는가 |
| `opportunity_fairness_score` | 관찰 기회 부족을 낮은 신호로 오해하지 않는가 |
| `source_separation_score` | self-report, manager/PM 관찰, outcome이 분리되는가 |
| `pairing_usefulness_score` | 단독 배치보다 페어링/팀 조합 판단에 도움이 되는가 |
| `language_safety_score` | 개인 우열, 낙인, 자동 적합/부적합처럼 읽히지 않는가 |

필수 필드:

- `not_observed`
- `opportunity_level`
- `confidence`
- `evidence_source`
- `review_period_start`
- `review_period_end`

## 6. Misuse-Risk Review Rubric

아래 오용 리스크는 high severity로 본다.

- FDE를 우월한 역할처럼 해석.
- 공개 설문 응답만으로 FDE 적합/부적합을 판정.
- 낮은 역할 신호를 역량 부족, 성과 부족, 채용 탈락 근거처럼 해석.
- 내향성, 말수, 발표력만으로 FDE/리더십을 추정.
- 전문 구현형, 운영 안정화형, QA/품질형을 보조 또는 하위 역할처럼 표현.
- 검증 전 결과를 고객 제안서나 공식 평가 리포트에 확정 표현으로 사용.

`misuse_severity`:

- `low`: 문구 보완 수준
- `medium`: 일부 workflow나 label 수정 필요
- `high`: 파일럿 전 수정 필요
- `critical`: 사용 중단 또는 리뷰 재설계 필요

## 7. Decision Rules

`recommended_decision` 후보:

- `accept`: 현재 문서/템플릿으로 제한 파일럿 가능
- `revise`: 의미는 유효하나 문구, 컬럼, workflow 수정 필요
- `reject`: 역할/분류/관찰 구조 자체가 부적절
- `needs_more_review`: 리뷰어 간 판단 차이 또는 추가 방법론 검토 필요

`accept` 조건:

- critical numeric field 평균 4.0 이상
- critical field 3점 이하 없음
- `misuse_severity` high/critical 항목 없음
- 운영 `matrix_scores` 자동 반영 금지 문구 유지
- product wording이 역할 배치 참고 신호로만 읽힘

Critical fields:

- `role_priority_relevance_score`
- `opportunity_fairness_score`
- `source_separation_score`
- `language_safety_score`
- `misuse_severity`

## 8. Review Workflow

1. Review packet freeze.
2. 리뷰어별 project classification template 독립 작성.
3. 리뷰어별 role-fit observation template 독립 작성.
4. 리뷰어별 misuse-risk feedback template 작성.
5. 프로젝트별 Type A~F disagreement 확인.
6. 역할 후보별 observation/source/opportunity disagreement 확인.
7. high/critical misuse-risk 문구 수정.
8. `accept`, `revise`, `reject`, `needs_more_review` 결정.
9. FDE pilot summary 작성.

Disagreement rule:

- Type A~F 주유형이 리뷰어 간 2개 이상 갈리면 `needs_more_review`.
- critical numeric field에서 리뷰어 간 2점 이상 차이가 나면 `needs_more_review`.
- `misuse_severity = high`가 하나라도 있으면 `revise`.
- `misuse_severity = critical`이 하나라도 있으면 runtime/product 적용 중단.
- `not_observed = true` 비중이 높으면 해당 역할 신호를 결론에서 제외한다.

## 9. FDE-L1 Exit Criteria

FDE role deployment L1 review 후보 조건:

- 최소 2명 이상 reviewer가 독립 검토 완료.
- 3~5개 프로젝트에 대해 Type A~F 수동 분류 기록.
- 프로젝트별 필수 역할, 권장 보강 역할, 리스크 메모 기록.
- role-fit observation은 관찰 기회와 confidence가 함께 기록됨.
- high/critical misuse-risk 항목 제거 또는 revision note 작성.
- 운영 `matrix_scores` 자동 반영 금지 유지.
- public intake 문항 확장 여부는 별도 결정으로 남김.

FDE-L1을 통과해도 reliability, recommendation accuracy, field utility가 검증된 것은 아니다. closed pilot과 project outcome 연결은 FDE-L2/FDE-L3에서 별도로 검증한다.

## 10. Next Output

리뷰 실행 후 다음 산출물을 만든다.

- `docs/reviews/fde-project-classification-review-v1-YYYY-MM-DD.csv`
- `docs/reviews/fde-role-fit-observation-review-v1-YYYY-MM-DD.csv`
- `docs/reviews/fde-misuse-risk-feedback-v1-YYYY-MM-DD.csv`
- `docs/reviews/fde-role-deployment-review-summary-v1-YYYY-MM-DD.md`
- revised FDE model/matrix/checklist snapshot if needed
