# Closed Human Pilot Preparation (2026-05-03)

## Purpose

This document converts the synthetic agent public-intake PASS into a closed human pilot package.

The closed human pilot is the first evidence collection step with real participants. It is still not algorithm validation. Its purpose is to check whether SynergyLab can collect separate evidence streams without overclaiming:

- self-report public intake
- manager/PM behavior rating
- project/TFT outcome notes
- wording and misuse-risk feedback

FDE role-fit observation may be added only as a separated reviewer-only stream. It must not change public intake questions, participant-facing output, operational `matrix_scores`, or role placement decisions.

## Evidence Boundary

Allowed claims after preparation:

- "The synthetic flow test has been converted into a closed human pilot collection plan."
- "Self-report, observed behavior, outcome notes, and wording feedback will be collected as separate evidence streams."
- "The pilot is ready for 5-10 invited participants, subject to deployment and consent checks."

Not allowed:

- "The algorithm is accurate."
- "The model is scientifically validated."
- "Self-report preview scores prove role fit."
- "Manager/PM ratings can be used for HR, compensation, hiring, or automatic selection."

## Pilot Scope

Recommended minimum scope:

| Item | Target |
| --- | --- |
| Participants | 5-10 people |
| Raters | At least 1 manager/PM per observed project or participant |
| Projects/TFTs | 1-2 small contexts, if available |
| Duration | One intake window plus a short post-project/outcome review window |
| Data handling | Staging/advisory evidence only; no operational `matrix_scores` auto-sync |

Participant selection should prefer people who can provide realistic work preference and AX self-observation responses. Avoid participants whose responses could be interpreted as formal performance review.

## Required Collection Streams

### 1. Self-Report Public Intake

Use the existing public intake route and Edge Function.

Required records:

- participant reference, not a raw personal identifier in shared templates
- public invite issue status
- submission ID or admin-visible submission reference
- respondent name capture confirmation
- survey response completion
- skill input completion
- AX self-observation completion

Rules:

- Do not store raw invite tokens in committed files.
- Do not treat preview scores as operational scores.
- Do not manually sync pilot submissions into `matrix_scores`.

Template:

- `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv`

### 2. Manager/PM Behavior Rating

Use the existing AX behavior rating scale where AX capability evidence is available.

Required records:

- `subject_ref_type` and `subject_ref_id`
- `project_id`, if the observation came from a project/TFT
- `capability_key`
- `rating_score` or `not_observed=true`
- opportunity level
- concrete evidence event
- confidence as evidence sufficiency, not person quality

Rules:

- A low score means weak observed signal in the period, not a permanent trait.
- `not_observed` must be used when the participant had no realistic opportunity.
- Rating must not be used for compensation, hiring, or disciplinary decisions.

Template:

- `docs/reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv`

### 3. Project/TFT Outcome Notes

Outcome notes are collected at project/TFT grain, not as a personal success score.

Required records:

- project context
- role placement or recommendation decision, if any
- delivery, quality, rework, AI adoption, human oversight, risk control, team adoption, and learning transfer dimensions
- limitations and contextual constraints

Rules:

- Do not infer direct causality from one participant's AX signal to project outcome.
- Record rejected recommendations and difficult projects as well as successful cases.
- Keep outcome rater bias visible when the same person also provided behavior ratings.

Template:

- `docs/reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv`

### 4. Wording and Misuse-Risk Feedback

Collect feedback on whether users understand preview/staging language correctly.

Required touchpoints:

- participant invitation or briefing text
- public intake question wording
- submit footer
- admin summary/detail labels
- team synergy report wording, if shown
- any pilot debrief text

Rules:

- Any interpretation as "validated fit", "personality diagnosis", or "HR score" is a high-severity wording issue.
- Feedback should recommend wording changes, but product copy changes still need separate review before release.

Template:

- `docs/reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv`

### 5. Reviewer-Only FDE Role-Fit Observation

This optional stream is allowed only under the linkage decision:

- `docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`

Template:

- `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`

Rules:

- Keep FDE observation separate from participant-facing outputs.
- Do not add FDE questions to public intake.
- Use pseudonymous participant references only.
- Mark `not_observed=true` when there was no realistic opportunity.
- Treat `confidence` as evidence sufficiency, not person quality.
- Do not use FDE observations for HR, hiring, compensation, performance review, or automatic role assignment.

## Preflight Checklist

Before inviting participants:

- Deployed app opens `/public/intake/{token}` directly through the SPA rewrite.
- Supabase Edge Function `public-intake` is deployed with `--no-verify-jwt`.
- Admin test account can issue and review public intake invites.
- Public intake page still says submissions are staging/admin-review inputs and not operational score updates.
- Pilot briefing states the activity is voluntary, advisory, and not performance evaluation.
- Participant references are pseudonymous in working files.
- Raw tokens, secrets, and personally identifying notes are not committed.

Recommended command:

```bash
npm --prefix demo run qa:public-intake-preflight
```

This command issues a temporary invite, checks the deployed SPA page route with and without trailing slash, checks CORS, and confirms the Edge Function resolves the invite without auth. It requires `PUBLIC_INTAKE_PAGE_BASE_URL` or `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`.

## Execution Steps

1. Create a pilot ID, for example `closed_human_pilot_2026_05`.
2. Select 5-10 participants and assign `participant_ref` values such as `p01`.
3. Issue public intake invites from the manager/admin flow.
4. Record invite/submission status in the participant log.
5. After relevant work observation, collect manager/PM behavior ratings.
6. Record project/TFT outcome notes if a project context exists.
7. Collect wording and misuse-risk feedback from participants, raters, and admins.
8. Summarize completion, confusion, not-observed rates, and claim-boundary risks.

## Exit Criteria

The preparation package is ready when:

- all four templates exist and keep evidence streams separate
- pilot claim boundary is documented
- preflight checks are explicit
- participant log avoids raw tokens
- manager/PM rating template includes `not_observed`, opportunity, confidence, and evidence event
- outcome template separates project context from individual self-report
- wording feedback template captures misuse-risk severity
- optional FDE role-fit observation remains reviewer-only and separated from participant-facing outputs

The human pilot run itself can be considered complete only when:

- at least 5 self-report submissions are completed
- every completed submission has a participant log row
- manager/PM ratings are collected or explicitly marked unavailable/not observed
- at least one outcome context is recorded when a project/TFT context exists
- wording feedback is reviewed before any public release copy is reused
- no pilot path auto-syncs to operational `matrix_scores`

## No-Go Conditions

Do not start the human pilot if:

- direct public intake links do not open in the deployed environment
- the Edge Function requires JWT for public token submission
- participants are not told the pilot is advisory and not performance evaluation
- preview/staging language is presented as final scoring
- the team intends to use pilot outputs for hiring, compensation, or formal performance decisions

## Analysis Plan

Initial analysis should remain descriptive:

- intake completion count and failure points
- item wording confusion count
- AX self-observation completion rate
- manager/PM `not_observed` rate by capability
- qualitative self-report vs observed behavior disagreement cases
- outcome note availability and limitations
- wording feedback severity distribution

Avoid:

- ML model fitting
- individual ranking
- single "AX score"
- statistical validity claims from 5-10 participants
- public marketing claims beyond readiness for a larger pilot
