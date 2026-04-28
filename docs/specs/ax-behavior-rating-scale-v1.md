# AX Behavior Rating Scale v1 (AEB Draft, 2026-04-28)

## 1. Purpose

본 문서는 `AX Capability Model` 검증을 위해 manager/PM이 실제 프로젝트에서 관찰한 AX 관련 행동을 구조화해서 기록하는 1~5 행동평가 척도 초안이다.

이 척도는 개인 평가 자동화가 아니다. 목적은 self-report AX observation을 보완하고, team-local calibration과 outcome validation에 필요한 human observation evidence를 수집하는 것이다.

## 2. Use Boundary

허용:

- 프로젝트/TFT 종료 후 관찰된 행동 기록.
- public intake self-observation과 source agreement 분석.
- 팀 기준선 수립을 위한 pilot evidence 수집.
- 리더/PM 검토용 advisory report 후보.

금지:

- 채용/보상/성과평가 자동 판단.
- 단일 점수로 AX 적합/부적합 판단.
- 관찰 기회가 없었던 capability를 낮은 역량으로 해석.
- 운영 `matrix_scores` 자동 반영.

## 3. Rating Principles

- 최근 프로젝트, 스프린트, TFT에서 관찰한 행동만 기록한다.
- 성격, 호감도, 연차, 직급, 잠재력을 평가하지 않는다.
- 낮은 점수는 결함이 아니라 해당 기간의 관찰 행동 신호가 약했다는 뜻이다.
- `not_observed`와 낮은 점수는 구분한다.
- 가능하면 evidence event를 한 문장 이상 기록한다.
- rating score와 confidence를 항상 분리한다.

## 4. Common Rating Fields

권장 필드:

```csv
subject_ref_type,subject_ref_id,team_id,project_id,capability_key,rating_score,not_observed,opportunity_level,evidence_event,rating_context,confidence,review_period_start,review_period_end,rater_id,rater_role,rated_at
```

필드 규칙:

- `subject_ref_type`: `profile`, `pre_user`, `public_intake_submission`.
- `capability_key`: AX capability key 중 하나.
- `rating_score`: 1~5. `not_observed=true`이면 null 허용.
- `not_observed`: 관찰 기회 또는 근거가 없으면 true.
- `opportunity_level`: 0~3. 해당 capability를 발휘할 기회 수준.
- `confidence`: 0~1. 점수 확신도가 아니라 관찰 근거의 충분성.
- `evidence_event`: 실제 사건, 산출물, 의사결정, 리스크 처리 사례.

Opportunity level:

| Value | Meaning |
| --- | --- |
| 0 | 관찰 기회 없음 |
| 1 | 제한적 기회 |
| 2 | 일반적 기회 |
| 3 | 충분한 반복 기회 |

## 5. Common Score Scale

| Score | Meaning |
| --- | --- |
| 1 | 관찰 기회가 있었지만 해당 행동이 거의 나타나지 않음 |
| 2 | 드물게 나타남. 일관성이 낮거나 보조가 필요함 |
| 3 | 필요한 상황에서 기본 수준으로 나타남 |
| 4 | 자주 나타나며 팀 산출물/의사결정에 명확히 기여함 |
| 5 | 반복적으로 강하게 나타나며 팀의 AX 실행 품질을 실질적으로 끌어올림 |

## 6. Behavior Anchors

| Capability key | Score 1 anchor | Score 3 anchor | Score 5 anchor | Do not count as |
| --- | --- | --- | --- | --- |
| `ai_workflow_fluency` | AI 도구를 단발성으로만 쓰거나 업무 흐름에 연결하지 못함 | 개인 작업 일부에 AI를 사용하고 산출물 흐름에 기본 연결함 | 반복 업무 흐름에서 AI 사용 지점, 사람 검토 지점, handoff를 구조화해 팀 작업 속도를 높임 | AI 도구 이름을 많이 아는 것 |
| `automation_judgment` | 자동화 가능/불가능, 예외, 검토 필요성을 구분하지 못함 | 반복 업무에서 자동화 후보와 사람이 판단할 지점을 기본 구분함 | 자동화 범위, 예외 처리, 실패 시 복구, 사람 승인 기준을 명확히 설계함 | 무조건 자동화하거나 스크립트를 많이 만드는 것 |
| `context_engineering` | AI에게 목표/제약/자료를 불명확하게 전달해 재작업이 반복됨 | 목표, 자료, 출력 형식을 기본적으로 정리해 요청함 | 복잡한 문제에서 맥락, 기준, 예시, 금지 조건을 구조화해 재사용 가능한 작업 프레임을 만듦 | 단순 prompt 문구를 길게 쓰는 것 |
| `human_ai_collaboration` | AI 결과를 개인 작업 안에만 두거나 팀 협업과 연결하지 못함 | AI 결과를 팀 논의나 실행 작업에 필요한 수준으로 공유함 | AI 초안을 팀 합의, 역할 분담, 의사결정, 실행 계획으로 전환함 | AI 결과를 근거 없이 권위처럼 제시하는 것 |
| `ai_output_evaluation` | AI 결과를 그대로 수용하거나 오류/누락 검토가 약함 | 주요 결과에서 기본 사실성, 일관성, 누락 여부를 확인함 | 중요한 오류, 환각, 편향, 누락을 사전에 발견하고 검증 절차를 팀에 남김 | 단순 문장 교정이나 취향 피드백 |
| `risk_governance_awareness` | 민감정보, 저작권, 보안, 책임 소재를 고려하지 않음 | AI 사용 전 기본적인 데이터/보안/책임 위험을 확인함 | 위험 유형별 사용 금지/허용 기준, 승인 절차, 기록 기준을 제안하고 준수함 | 리스크를 이유로 모든 AI 사용을 막는 것 |
| `learning_velocity` | 새 AI 도구/방식 학습이 거의 없거나 실험을 업무에 연결하지 못함 | 필요한 도구를 학습하고 작은 실험으로 업무 적용 가능성을 확인함 | 새 도구/방식을 빠르게 검증하고 팀에 적용 가능한 학습 산출물로 전환함 | 새 도구를 많이 설치해보는 것 |
| `domain_judgment` | AI 결과를 도메인/고객/운영 맥락으로 검토하지 못함 | AI 제안을 업무 기준과 고객 맥락으로 기본 검토함 | AI 결과를 산업/고객/운영 제약과 연결해 중요한 잘못된 방향을 바로잡음 | 기존 방식만 고수하는 것 |
| `change_enablement` | AI 도입으로 바뀌는 역할/절차를 팀에 정착시키지 못함 | 변화된 절차를 공유하고 필요한 협업 조정을 수행함 | 팀 저항, 역할 변화, 교육, 운영 기준을 조율해 AX 방식이 지속되게 만듦 | 변화 압박만 강하게 하는 것 |

## 7. Confidence Rule

초기 confidence 후보:

```text
base_confidence =
  0.00 if not_observed = true
  0.30 if opportunity_level = 1
  0.55 if opportunity_level = 2
  0.75 if opportunity_level = 3

evidence_bonus =
  +0.10 if evidence_event is concrete
  +0.10 if artifact link or project outcome exists
  +0.05 if second rater agreement exists

confidence = min(base_confidence + evidence_bonus, 0.90)
```

주의:

- confidence는 사람의 우수성 확률이 아니다.
- confidence는 해당 rating을 해석할 근거가 충분한지의 표시다.
- self-report만 있는 경우 capability confidence ceiling은 `0.60`을 유지한다.

## 8. Source Agreement

manager/PM rating과 self-observation을 연결할 때는 capability별로 비교한다.

초기 규칙:

- self value와 manager rating 차이 `0~1`: agreement high.
- 차이 `2`: agreement medium.
- 차이 `3~4`: agreement low.
- manager `not_observed=true`: agreement 계산 제외.

해석:

- disagreement는 거짓말 또는 오류가 아니다.
- self-report는 의도/자기인식, manager rating은 관찰 행동을 나타낸다.
- disagreement가 반복되면 문항/anchor를 재검토한다.

## 9. Bias Controls

필수 통제:

- Role opportunity bias: 기회가 없으면 낮은 점수가 아니라 `not_observed`.
- Halo effect: 전반적 호감이 모든 capability 점수를 높이지 않도록 evidence event 필수화.
- Recency bias: 최근 사건 하나만으로 전체 기간을 대표하지 않음.
- Seniority bias: 직급/연차가 낮아 의사결정 기회가 적은 경우 opportunity를 분리.
- Tool familiarity bias: 특정 AI 도구 사용량을 AX capability로 직접 환산하지 않음.
- Risk culture bias: 보수적 조직에서 실험이 적은 것을 개인 역량 부족으로 단정하지 않음.

## 10. Product Gate

이 척도는 아래 조건 전까지 제품 scoring으로 연결하지 않는다.

1. human/domain review에서 각 anchor가 이해 가능하고 관찰 가능하다는 확인.
2. 최소 5개 팀에서 pilot rating 수집.
3. capability별 `not_observed` 비율 검토.
4. self-report와 manager/PM rating의 source agreement 검토.
5. project outcome과 일부 연결.
6. rater bias와 disagreement case review 완료.
7. 운영 `matrix_scores` 자동 반영 금지 유지.

## 11. Next Work

1. AX behavior rating reviewer template 작성.
2. AX validation outcome schema와 연결.
3. public intake AX self-observation과 capability key 정합성 점검.
4. 파일럿에서 manager/PM rating 수집 UI 또는 CSV workflow 결정.
