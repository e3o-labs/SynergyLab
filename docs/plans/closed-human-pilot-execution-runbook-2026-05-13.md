# Closed Human Pilot Execution Runbook (2026-05-13)

## Pilot ID

`closed_human_pilot_2026_05`

## Current Deployment Gate

- Vercel app: `https://synergylab-demo.vercel.app`
- Public intake page base: `https://synergylab-demo.vercel.app/public/intake`
- Supabase project: `wyvjoxxuwykdxrkcbkgg`
- Deployment preflight: PASS on 2026-05-13
- Public intake smoke: PASS on 2026-05-13
- Latest deployment verification: PASS on 2026-05-14 (`docs/reports/survey-deployment-verification-2026-05-14.md`)

This run remains a closed evidence-collection pilot. It is not algorithm validation, scientific validation, HR scoring, hiring support, compensation input, or automatic role selection.

FDE linkage decision:

- FDE role-fit observation may be collected during this pilot only as a reviewer-only stream.
- Participant-facing intake, briefing, and output must not expose FDE role labels, FDE scores, or role-fit decisions.
- Use `docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md` for the collection boundary.

## Operator Checklist

Before issuing each invite:

- Assign a pseudonymous `participant_ref` such as `p01`.
- Confirm the participant understands the pilot is voluntary and advisory.
- Confirm outputs are staging/admin-review inputs only and do not update operational `matrix_scores`.
- Do not write raw invite tokens into committed files.
- Record only pseudonymous references in shared CSV templates.
- If a manager/PM rating is expected, confirm the rater had real observation opportunity.

## Participant Briefing

Use this briefing before sending the public intake link:

```text
You are invited to a closed SynergyLab pilot.

This is an advisory product test, not a performance evaluation. Your responses will be used to check whether the intake flow, wording, and evidence collection process are understandable. The pilot does not produce a validated personality diagnosis, hiring score, compensation input, or final role-fit decision.

The intake asks about work preferences, skills, and AI/AX work patterns. Submitted data is stored as staging/admin-review input. It is not automatically applied to operational scores.

Please answer based on your current work experience. If a question does not fit your context, answer as best as you can and note any wording confusion in the feedback step.
```

## Invite Execution

1. Confirm deployment gate:

   ```bash
   PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake npm --prefix demo run qa:public-intake-preflight
   ```

2. In the admin flow, create or select the target pre-user for `participant_ref`.
3. Issue a public intake invite.
4. Copy the generated app-page invite link.
5. Send only the app-page invite link, not the Edge Function URL, through an external approved channel.
6. Do not assume automatic email/SMS/Kakao/Slack delivery; it is not implemented in this repo.
7. Update `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv` in a private working copy. Do not commit raw tokens or personal notes.
8. After submission, record completion flags for self-report, skills, and AX self-observation.

## Rater Instructions

Use manager/PM ratings only when the rater observed relevant work behavior.

- Mark `not_observed=true` when there was no realistic opportunity to observe the capability.
- Treat `confidence` as evidence sufficiency, not person quality.
- Record concrete behavior events, not general impressions.
- Do not use ratings for HR, compensation, hiring, or disciplinary decisions.

If FDE role-fit observation is collected, keep it in a separate reviewer-only working copy based on `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`. Do not show FDE role labels or role-fit observations to participants.

## Wording Feedback Prompts

Ask participants, raters, and admins:

- Did any wording sound like a final score, diagnosis, or validated fit?
- Did any wording imply HR, hiring, compensation, or performance evaluation use?
- Did the staging/admin-review boundary feel clear?
- Which sentence or label should be changed before a wider pilot?

High-severity feedback includes any interpretation of the output as a validated fit, personality diagnosis, or formal HR score.

## Completion Summary Template

Use this summary shape after the run:

```text
Pilot ID:
Participants invited:
Self-report submissions completed:
Skill inputs completed:
AX self-observations completed:
Manager/PM rating rows received:
Manager/PM not-observed rate:
Outcome contexts recorded:
Wording feedback rows received:
High-severity misuse-risk findings:
Operational score auto-sync observed: No
FDE role-fit observation stream used:
FDE observation rows received:
FDE not-observed rate:
Participant-facing FDE labels exposed: No
Decision: continue / revise wording / revise collection flow / stop
```

## No-Go During Execution

Stop or pause the pilot if:

- A direct public intake link fails in the deployed environment.
- The Edge Function requires JWT for public token access.
- A participant believes the pilot is a performance evaluation.
- A participant or rater plans to use outputs for hiring, compensation, or formal assessment.
- Preview/staging language is interpreted as validated role fit.
- FDE role-fit observations are exposed as participant-facing results or used as automatic role decisions.
