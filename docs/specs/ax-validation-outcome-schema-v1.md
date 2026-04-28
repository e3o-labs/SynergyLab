# AX Validation Outcome Schema v1 (AEB Draft, 2026-04-28)

## 1. Purpose

본 문서는 AX capability가 실제 팀 구성/역할 배치 의사결정에 의미가 있는지 검증하기 위한 outcome 데이터 구조를 정의한다.

이 스펙은 운영 기능 적용안이 아니다. 목적은 criterion validity, field utility, team-local calibration을 검토하기 위한 파일럿 데이터 수집 기준을 만드는 것이다.

## 2. Validation Question

핵심 질문:

```text
AX self-observation, manager/PM behavior rating, skill input, team context가
실제 프로젝트/TFT에서 역할 배치 의사결정과 outcome review에 유용한가?
```

주의:

- 개인의 미래 성과를 단독 예측한다고 주장하지 않는다.
- 팀 성공/실패를 개인 AX capability로 직접 인과 주장하지 않는다.
- outcome은 사람, 팀, 프로세스, 고객, 기술 환경의 공동 결과로 본다.

## 3. Data Grains

권장 데이터 grain:

| Object | Grain | Purpose |
| --- | --- | --- |
| `ax_validation_run` | 파일럿 또는 분석 배치 1회 | evidence level, sample size, limitation 기록 |
| `ax_project_context` | 프로젝트/TFT 1개 | 조직/팀/AX 성숙도와 업무 맥락 기록 |
| `ax_role_placement_decision` | 사람-프로젝트-역할 후보 1건 | 추천/배치 의사결정과 이유 기록 |
| `ax_behavior_rating` | 사람-capability-rater-period 1건 | manager/PM 관찰 행동 기록 |
| `ax_project_outcome` | 프로젝트/TFT 종료 outcome 1건 | delivery/quality/adoption/risk 결과 기록 |
| `ax_risk_event` | AI 관련 리스크 사건 1건 | risk/governance validation |
| `ax_recommendation_feedback` | 추천/조합 제안 1건 | 추천 수용/거절/결과 연결 |

## 4. Project Context Fields

필수 context:

```csv
project_id,team_id,project_type,industry_context,ax_maturity_level,ai_usage_policy,data_sensitivity,regulatory_sensitivity,automation_scope,risk_tolerance,delivery_pressure,quality_pressure,team_size,start_date,end_date
```

권장 값:

- `ax_maturity_level`: `none`, `ad_hoc`, `guided`, `managed`, `optimized`.
- `ai_usage_policy`: `unknown`, `restricted`, `allowed_with_review`, `standardized`, `required`.
- `data_sensitivity`: `low`, `medium`, `high`.
- `regulatory_sensitivity`: `low`, `medium`, `high`.
- `automation_scope`: `none`, `individual_task`, `team_workflow`, `customer_facing`, `regulated_operation`.
- `risk_tolerance`: `low`, `medium`, `high`.

## 5. Role Placement Decision Fields

역할 배치/추천이 있었다면 아래를 기록한다.

```csv
decision_id,project_id,subject_ref_type,subject_ref_id,role_candidate,decision_type,decision_basis,accepted,decision_maker_role,decided_at
```

권장 `decision_type`:

- `human_selected`
- `system_suggested_human_approved`
- `system_suggested_rejected`
- `baseline_without_system`

권장 `role_candidate`:

- `ai_exploration`
- `ai_workflow_design`
- `automation_builder`
- `ai_output_reviewer`
- `risk_governance_reviewer`
- `domain_validator`
- `change_enablement`
- `coordination`

## 6. Outcome Dimensions

단일 성공 점수로 만들지 않는다. 최소 6개 dimension을 분리한다.

| Dimension | Field | 1 | 3 | 5 |
| --- | --- | --- | --- | --- |
| Delivery | `delivery_score` | 일정/범위 관리 실패 | 주요 목표는 달성 | 일정/범위/우선순위 관리가 양호 |
| Quality | `quality_score` | 결함/누락이 반복 | 수용 가능한 품질 | 오류 예방과 완성도가 높음 |
| Rework | `rework_score` | AI/자동화 관련 재작업 큼 | 일반 수준 | 재작업 감소 또는 빠른 복구 |
| AI adoption | `ai_adoption_score` | AI 사용이 산출물로 연결되지 않음 | 일부 업무에 유효 | 팀 workflow에 안정적으로 정착 |
| Human oversight | `human_oversight_score` | AI 결과 검토/책임 연결 약함 | 기본 검토 수행 | 검증/승인/책임 기준이 명확 |
| Risk control | `risk_control_score` | 리스크 사건 또는 통제 공백 큼 | 기본 리스크 관리 | 리스크 사전 발견/완화 양호 |
| Team adoption | `team_adoption_score` | 팀 저항/혼선 큼 | 일부 정착 | 역할/절차 변화가 안정적으로 정착 |
| Learning | `learning_transfer_score` | 학습 산출물 없음 | 일부 공유 | 재사용 가능한 기준/템플릿/교훈 생성 |

## 7. Risk Event Fields

AI 관련 risk event는 별도 grain으로 남긴다.

```csv
event_id,project_id,event_type,severity,detected_by_role,detected_before_release,mitigation_action,repeat_prevention,occurred_at
```

권장 `event_type`:

- `hallucination`
- `privacy_exposure`
- `security_risk`
- `copyright_risk`
- `bias_or_fairness`
- `automation_failure`
- `customer_impact`
- `quality_regression`
- `governance_gap`

`severity`:

- `low`
- `medium`
- `high`
- `critical`

## 8. Analysis Plan

초기 분석은 설명 가능한 통계만 사용한다.

Required analyses:

1. Capability별 self-report 분포.
2. Capability별 manager/PM rating 분포.
3. Self-report vs manager/PM source agreement.
4. Capability rating과 outcome dimension의 rank correlation.
5. Role placement decision accepted/rejected 비율.
6. Risk event와 `risk_governance_awareness`, `ai_output_evaluation`, `automation_judgment` rating의 관계.
7. Team-local context별 차이.

금지:

- 초기 pilot에서 ML 기반 개인 예측 모델 학습.
- 작은 표본에서 capability ranking 자동화.
- 단일 AX 총점 생성.

## 9. Evidence Gates

| Gate | Minimum data | Allowed use |
| --- | --- | --- |
| AX-L0 | 스펙/문구/claim boundary | 내부 검토 |
| AX-L1 | human/domain review 2명 이상 | 파일럿 설계 |
| AX-L2 | 개인 `N >= 30`, 팀 5개, outcome 10개 | low-confidence preview |
| AX-L3 | 개인 `N >= 100`, project/TFT outcome 20개 이상 | operational candidate |
| AX-L4 | 반복 파일럿, 한계/오용 방지 정책, 고객 사례 | evidence report |

## 10. Quality Controls

- Outcome rater와 behavior rater가 같으면 bias risk를 기록한다.
- Project difficulty/context를 반드시 같이 기록한다.
- 실패한 프로젝트도 누락하지 않는다.
- 추천을 따르지 않은 케이스도 기록한다.
- 좋은 outcome을 개인 capability의 직접 효과로 단정하지 않는다.

## 11. Product Reporting Rule

Allowed:

```text
파일럿 데이터에서는 AI 결과 검토 행동평가가 높은 팀에서 quality/rework outcome이 상대적으로 양호한 경향이 관찰되었습니다.
표본 수가 제한적이므로 역할 배치 의사결정의 참고 신호로만 사용합니다.
```

Not allowed:

```text
이 capability 점수가 높으면 프로젝트 성공 확률이 높습니다.
이 사람은 AX 프로젝트에 적합합니다.
이 팀은 AI-native 전환에 실패할 가능성이 높습니다.
```

## 12. Next Work

1. Non-applied SQL draft 작성.
2. CSV collection template 작성.
3. Pilot team/project selection 기준 정의.
4. Manager/PM rating workflow 결정.
5. public intake self-observation과 outcome linkage key 설계.
