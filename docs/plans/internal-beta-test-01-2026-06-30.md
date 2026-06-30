# Internal Beta Test 01 Plan (2026-06-30)

## Goal

Run SynergyLab's first internal beta with internal members. The beta is a controlled evidence-collection run, not a public release and not a validated role-recommendation launch.

The primary objective is to verify whether internal members, admins, and reviewers can complete the full workflow without confusing staging/advisory signals for scores, HR evaluation, or automatic role assignment.

## Run Definition

- Run ID: `internal_beta_01_2026_07`
- Mode: internal member beta / evidence collection
- Target participants: 5-10 internal members
- Required operators: 1 admin/operator, 1 manager/PM rater, 2 human/domain reviewers
- Duration: D0-D5 execution window
- Product surface: deployed public intake + admin console + reviewer-only CSV workflows

## Core Flow

1. Admin confirms deployment and QA gate.
2. Admin creates or selects pseudonymous `pre_user` refs such as `p01`-`p10`.
3. Admin issues one public intake invite per participant.
4. Participants submit self-report, skills, and AX self-observation through the public intake page.
5. Admin reviews staging/raw submissions only.
6. Manager/PM records behavior rating and outcome context only where real observation opportunity exists.
7. FDE reviewers complete project classification and misuse-risk worksheets.
8. FDE role-fit observation remains reviewer-only and de-identified.
9. Operator runs the FDE internal MVP reliability gate and records the result.
10. Team decides continue / revise wording / revise collection flow / stop.

## Entry Gates

Before invites:

- `npm --prefix demo run qa:fast` passes.
- Public intake deployed route is reachable.
- Edge Function public token resolve does not require JWT.
- Supabase service env is available for full smoke or a current deployment verification report is attached.
- No raw invite token, real name, private reviewer note, or service key is committed.

Before using FDE advisory in an internal meeting:

- `node scripts/ops/summarize-fde-review-gate.mjs --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md` returns at least `conditional_internal_advisory`.
- If the gate remains `no_go`, the beta may continue only as evidence collection. Do not use role recommendation/advisory output for placement discussion.

## Non-Goals

- No public launch.
- No HR, hiring, compensation, performance-review, or disciplinary use.
- No participant-facing FDE role labels.
- No automatic role assignment.
- No operational `matrix_scores` sync from beta submissions or FDE observations.
- No claim that recommendation accuracy or scientific validity is complete.

## Evidence Artifacts

Committed templates and reports:

- `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`
- `docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`
- `docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`
- `docs/reports/fde-internal-mvp-gate-automation-verification-2026-06-30.md`
- `docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`
- `docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv`
- `docs/reviews/fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv`
- `docs/reviews/fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv`
- `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`

Private working copies:

- Participant roster with real identities.
- Raw invite tokens.
- Personal notes or identifiable behavior details.
- Any service keys or deployment credentials.

## Success Criteria

- At least 5 internal participants complete public intake.
- At least 2 reviewers complete project classification and misuse-risk sheets.
- Manager/PM ratings mark `not_observed=true` when observation opportunity is missing.
- No participant reports that the beta feels like HR evaluation or a validated diagnosis.
- No high/critical unresolved misuse risk remains.
- FDE gate is at least `conditional_internal_advisory` before advisory is used in internal planning.

## No-Go Criteria

Stop or pause the beta if:

- Public intake route or Edge Function token resolve fails.
- `qa:smoke` cannot be run and there is no current deployment verification substitute.
- Participants or raters interpret output as performance evaluation.
- FDE labels are exposed to participants.
- Reviewer-only observations are used for placement, HR, or performance decisions.
- The FDE gate remains `no_go` and the team wants to use advisory output for internal placement discussion.

## D0-D5 Execution Plan

| Day | Owner | Action | Output |
| --- | --- | --- | --- |
| D0 | Operator | Run QA/preflight and confirm participant count | Readiness note |
| D0 | Admin | Prepare private roster and pseudonymous refs | Private roster |
| D1 | Admin | Issue invite links manually | Private token log |
| D1-D2 | Participants | Submit public intake responses | Staging submissions |
| D2-D3 | Manager/PM | Fill observed behavior/outcome rows | Private or reviewer CSV copy |
| D2-D3 | Reviewers | Fill FDE classification and misuse-risk CSVs | Reviewer worksheets |
| D3-D4 | Operator | Run FDE reliability gate | Gate report |
| D4-D5 | Team | Decide continue/revise/stop | Beta completion summary |

## Immediate Next Step

Set `internal_beta_01_2026_07` as the next project goal. The first execution task is D0 readiness: restore/provide Supabase service env for full smoke or attach a current deployment verification substitute, then run public-intake preflight before issuing internal invites.
