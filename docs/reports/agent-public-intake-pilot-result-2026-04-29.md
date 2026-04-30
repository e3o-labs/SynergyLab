# Agent Public Intake Pilot Result (2026-04-29)

## Result

- Command: `npm --prefix demo run qa:agent-pilot`
- Result: PASS
- Run ID: `agent_public_intake_pilot_1777442473806`
- Persona count: 8
- Cleanup mode: generated pre-users/submissions removed after verification
- Evidence boundary: flow and wording stress test only; not algorithm accuracy or scientific validity evidence

## Covered Flow

- Manager test account can issue public intake invites.
- Public invite links return survey questions with respondent-facing `prompt_text`.
- Built-in personas can submit respondent name, survey answers, skills, and AX self-observations through the deployed Edge Function.
- Admin summary reflects submitted invite state and latest internal preview.
- Admin detail returns raw survey responses, skill inputs, and AX self-observations.

## Preview Range

These preview scores are internal staging checks only.

| Metric | Min | Max |
| --- | ---: | ---: |
| X preview | 75 | 80.56 |
| Y preview | 16.67 | 88.89 |

## Wording Stress Review

Findings:

- Public intake page already says submitted data is stored in staging and is not automatically reflected in operational scores.
- Submit footer mentioned `preview 점수` directly; this could make respondents over-focus on a score.
- Admin summary/detail labels used `self preview` and `preview 점수`; these could be mistaken for operational `matrix_scores`.
- Team synergy default summary used `적합합니다`; this reads stronger than the current evidence level supports.

Applied wording changes:

- Public intake submit footer now says admins review raw submission plus internal preview.
- Admin public-intake summary/detail now labels preview as staging/internal review and explicitly says operational score auto-sync does not occur.
- Team synergy default summary now says the team is a configuration to review, not a confirmed fit.

## Next Gate

Proceed to closed human pilot preparation with 5-10 participants. Keep self-report public intake, manager/PM behavior rating, project outcome notes, and wording/misuse-risk comments as separate evidence streams.
