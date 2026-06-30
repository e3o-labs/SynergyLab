# Ops Scripts

## WG-3 feedback analysis

Generate a non-destructive tuning recommendation report from exported team-synergy feedback logs.

```bash
node scripts/ops/analyze-team-synergy-feedback-log.mjs \
  --input docs/specs/team-synergy-feedback-log-sample-2026-03-02.json \
  --output docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json
```

Notes:
- This script does not apply any threshold changes.
- It only creates a recommendation JSON report.
- Apply decisions must still go through manual review and QA gate (`qa:smoke`).

## WG-3 v1.2 candidate proposal

Generate conservative/aggressive threshold candidates from recommendation report.

```bash
node scripts/ops/generate-team-synergy-v12-candidates.mjs \
  --input docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json \
  --output docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-02.json
```

Notes:
- This script also does not apply SQL changes.
- Output includes SQL target preview strings to speed up manual review.

## FDE internal MVP reliability gate

Summarize reviewer CSVs and closed-pilot role-fit observations into a non-destructive Go/No-Go report for internal member MVP use.

```bash
node scripts/ops/summarize-fde-review-gate.mjs \
  --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md
```

Regression test:

```bash
npm --prefix demo run test:fde-gate
```

Notes:
- This gate is separate from `qa:fast`/`qa:smoke` while reviewer data is still being collected.
- The CLI regression test is included in `qa:fast` because it uses synthetic temporary fixtures, not live reviewer data.
- Use `--fail-on-no-go` only when wiring the gate into CI or a release checklist.
- Passing this gate means internal advisory readiness only, not public validation, HR use, automatic role assignment, or operational `matrix_scores` synchronization.
