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

