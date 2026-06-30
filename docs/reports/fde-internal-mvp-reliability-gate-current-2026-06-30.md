# FDE Internal MVP Reliability Gate Report

Generated at: 2026-06-30T14:57:17.791Z

## Decision

- Overall status: `no_go`
- Scope: internal member pilot advisory only
- Still prohibited: automatic role assignment, HR/performance use, participant-facing FDE labels, operational `matrix_scores` sync, public release claims

## Gate Summary

| Gate | Status | Complete rows | Reviewer count | Key metric |
| --- | --- | ---: | ---: | --- |
| Project classification | `fail` | 0/10 | 0 | avg critical score: - |
| Misuse-risk review | `fail` | 0/16 | 0 | categories: 0 |
| Role-fit observation | `fail` | 0/70 | 0 | not_observed: -, low confidence: - |

## Blockers

### Project Classification
- classification reviewer count 0/2
- classified project count 0/5
- classification complete rows 0/10

### Misuse Risk
- misuse-risk reviewer count 0/2
- misuse-risk complete rows 0/16
- missing required misuse categories: fde_superiority, self_report_overclaim, hr_or_performance_use, role_opportunity_bias, runtime_auto_assignment_overclaim, matrix_score_sync_overclaim, public_intake_label_exposure, specialist_role_devaluation

### Role-Fit Observation
- role-fit reviewer count 0/2
- role-fit subject count 0/5
- role-fit complete rows 0/70

## Conditional Warnings

### Project Classification
- none

### Misuse Risk
- none

### Role-Fit Observation
- none

## Fastest Next Step

1. Send the reviewer A/B project classification and misuse-risk CSVs to two internal reviewers.
2. Run the closed member pilot with at least five pseudonymous participants and manager/PM observation opportunity.
3. Fill only de-identified reviewer-only role-fit rows; keep participant-facing output free of FDE labels.
4. Re-run this command and attach the generated report to the FDE review summary.

```bash
node scripts/ops/summarize-fde-review-gate.mjs \
  --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md
```
