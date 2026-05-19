# FDE Closed Human Pilot Linkage Decision (2026-05-18)

## 1. Decision

Closed human pilot 결과 수집과 FDE role-fit 관찰은 `분리 수집 조건부 결합`으로 진행한다.

결정 요약:

- 결합한다: closed human pilot의 실제 관찰 기회를 FDE role deployment 검토에 활용한다.
- 분리한다: 참가자용 설문/결과/브리핑에는 FDE 역할 적합도 라벨을 노출하지 않는다.
- 제한한다: FDE 관찰은 reviewer-only worksheet에만 기록한다.
- 금지한다: 운영 `matrix_scores`, public intake scoring, 자동 역할 판정, HR/채용/보상/성과평가에 연결하지 않는다.

## 2. Scope

대상 pilot:

- Pilot ID: `closed_human_pilot_2026_05`
- FDE project ref: `CHP-2026-05`
- FDE review ID: `fde_review_2026_05`

대상 문서:

- Closed human pilot runbook: `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`
- Closed human pilot prep: `docs/plans/closed-human-pilot-prep-2026-05-03.md`
- FDE role-fit observation template: `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`
- FDE classification summary: `docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`

## 3. Rationale

결합하는 이유:

- closed human pilot은 실제 self-report, manager/PM observation, project/TFT outcome note, wording feedback을 분리 수집하는 첫 human evidence step이다.
- FDE role-fit은 self-report만으로 볼 수 없고 실제 프로젝트/운영/조율 관찰이 필요하다.
- pilot 기간에 `not_observed`, `opportunity_level`, `confidence`를 함께 수집하면 FDE role deployment review의 초기 근거를 만들 수 있다.

분리해야 하는 이유:

- 참가자가 FDE 관찰을 보게 되면 "나의 역할 적합도 평가" 또는 "성과평가"로 오해할 수 있다.
- FDE는 우월 역할이 아니며, closed human pilot은 algorithm validation이나 HR scoring이 아니다.
- FDE role-fit은 프로젝트 맥락과 관찰 기회가 있어야 해석 가능하므로 public intake 결과와 직접 결합하면 과대 해석 위험이 크다.

## 4. Collection Rule

### 4.1 Participant-Facing Stream

변경 없음.

포함:

- public intake self-report
- skill input
- AX self-observation
- wording/misuse-risk feedback

금지:

- FDE role label 노출
- FDE 적합/부적합 표현
- 프로젝트 역할 추천 표시
- participant-facing FDE 점수 또는 역할 후보 표시
- public intake 문항 추가

### 4.2 Reviewer-Only FDE Stream

별도 working copy에서 아래 템플릿을 사용한다.

- `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`

권장 working copy 이름:

```text
fde-role-fit-observation-review-v1-closed-human-pilot-YYYY-MM-DD.csv
```

필수 기록:

- `review_id = fde_review_2026_05`
- `project_ref = CHP-2026-05`
- `subject_ref_type = pre_user` 또는 `public_intake_submission`
- `subject_ref_id = p01` 같은 pseudonymous participant ref
- `role_candidate`
- `evidence_source`
- `observed_signal`
- `not_observed`
- `opportunity_level`
- `confidence`
- `review_period_start`
- `review_period_end`

역할 후보:

- `fde`
- `specialist_implementation`
- `platform_architecture`
- `operations_stabilization`
- `qa_quality`
- `research_exploration`
- `management_coordination`

## 5. Interpretation Rule

허용되는 해석:

```text
이번 pilot 관찰에서는 p03의 고객 요구 재정의와 조율 행동이 일부 관찰되었습니다.
관찰 기회와 표본이 제한적이므로 FDE 단독 배치 근거가 아니라 FDE role deployment review의 참고 신호로만 사용합니다.
```

금지되는 해석:

```text
p03은 FDE형 인재입니다.
p04는 FDE에 부적합합니다.
이 결과를 기준으로 역할을 확정합니다.
FDE 점수가 높으므로 프로젝트 성공 가능성이 높습니다.
```

## 6. Reviewer Instruction

FDE reviewer는 아래 원칙을 따른다.

- 관찰된 행동만 기록한다.
- 일반 인상, 호감도, 말수, 발표력으로 FDE 신호를 추정하지 않는다.
- 관찰 기회가 없으면 `not_observed=true`로 기록한다.
- `confidence`는 사람의 역량이 아니라 근거 충분성을 뜻한다.
- 낮은 신호는 결함이 아니라 해당 기간/맥락에서의 약한 관찰 신호로 해석한다.
- 전문 구현형, 운영 안정화형, QA/품질형 신호를 낮은 역할로 표현하지 않는다.
- 개인 feedback에는 사용하지 않고 FDE review summary의 aggregate 또는 de-identified evidence로만 쓴다.

## 7. Data Handling

공유/커밋 가능:

- 빈 템플릿
- de-identified summary
- aggregate count
- misuse-risk decision

커밋 금지:

- raw invite token
- participant personal identifier
- identifiable manager/PM comments
- 개인별 확정 역할 판정
- HR 또는 성과평가로 읽힐 수 있는 raw note

## 8. Completion Summary Addendum

closed human pilot completion summary에 아래 항목을 추가한다.

```text
FDE role-fit observation stream used: Yes / No
FDE observer count:
FDE observation rows received:
FDE not-observed rate:
FDE high/critical misuse-risk findings:
Participant-facing FDE labels exposed: No
Operational score auto-sync observed: No
Decision: keep separated / revise linkage / stop FDE linkage
```

## 9. No-Go Conditions

FDE linkage를 중단하거나 보류한다.

- 참가자가 FDE 관찰을 본인 평가로 이해한다.
- rater가 결과를 HR, 채용, 보상, 성과평가에 쓰려 한다.
- FDE 역할 후보가 participant-facing 결과에 노출된다.
- `not_observed` 없이 낮은 신호를 결론처럼 기록한다.
- FDE를 우월 역할로 표현하는 high/critical misuse-risk가 나온다.
- pilot 운영자가 FDE 관찰을 운영 `matrix_scores` 또는 팀 배치 자동화에 연결하려 한다.

## 10. Next Actions

1. closed human pilot 실행 시 FDE role-fit observation working copy를 별도로 만든다.
2. rater에게 FDE 관찰은 reviewer-only이고 participant-facing 결과가 아님을 안내한다.
3. pilot 종료 후 FDE observation count, not-observed rate, misuse-risk findings만 먼저 요약한다.
4. admin-console advisory는 2026-05-19 기준 preview-only runtime v0까지만 허용한다. 결과 저장, participant-facing 노출, public intake 확장, 운영 `matrix_scores` 연결은 FDE-L1/FDE-2 회고 전까지 계속 보류한다.

2026-05-19 working copy:

- `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`
