# Ops Scripts

## Local stack

- `bootstrap-local.mjs` (`npm --prefix demo run local:bootstrap`): local admin/manager/user accounts with fresh passwords, plus `demo/.env` and `scripts/smoke/.env` for the local stack.
- `seed-local-demo.mjs` (`npm --prefix demo run local:seed-demo [-- --remove]`): a fictional sample team for a local stack: 10 people marked "(샘플)" on `@sample.synergylab.local`, self and manager survey answers and skill ratings, two teams ("[샘플] 균형 팀", "[샘플] 쏠림 팀") and their synergy reports. Rerunning resets it, `--remove` deletes it. It refuses non-local URLs. Sample accounts get random passwords that are never printed.
- `set-app-role.mjs`: promote a user (first admin of a new install).
- `sync-local-migrations.mjs`: generate `supabase/migrations/` from `docs/specs/*.sql` (`--check` in `qa:fast`).

`docs/specs/demo-target-seed-2026-03-13.sql` is the older showcase seed for the hosted pilot (fixed password, applied by hand). For local installs use `local:seed-demo` instead.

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

## WG-3 tuning window comparison (loop closing)

Compare a pre-change and post-change tuning recommendation report to judge whether an applied threshold/wording change actually improved feedback signals.

```bash
node scripts/ops/compare-team-synergy-tuning-windows.mjs \
  --before docs/reports/team-synergy-tuning-recommendation-before.json \
  --after docs/reports/team-synergy-tuning-recommendation-after.json \
  --output docs/reports/team-synergy-tuning-window-comparison.json
```

Verdicts: `improved` / `regressed` / `unchanged` / `insufficient_data`.

Options: `--min-samples <number>` (default 8), `--improvement-delta <ratio>` (default 0.05).

Notes:
- Both inputs must be reports from `analyze-team-synergy-feedback-log.mjs` (`wg3_tuning_recommendation_v1`).
- `regressed` verdict recommends reviewing a rollback of the last change; the script itself never applies or reverts thresholds.
- This closes the WG-3 loop: analyze -> candidates -> manual apply -> **compare windows** -> keep or roll back.

Regression test (included in `qa:fast`):

```bash
npm --prefix demo run test:tuning-compare
```

## WG-3 threshold sensitivity simulation (synthetic)

Generate deterministic synthetic team compositions and compare warning trigger rates across threshold profiles. Engineering reference only — not human data, not accuracy/validity evidence.

```bash
node scripts/ops/simulate-team-synergy-thresholds.mjs \
  --teams 1000 --seed 20260710 \
  --output docs/reports/team-synergy-threshold-simulation-sample-2026-07-10.json
```

Options: `--teams <n>` (default 500), `--seed <n>` (default 20260710, reproducible), `--profiles <json>` (custom threshold profiles; defaults compare baseline_v1_1 / conservative_delta3 / aggressive_delta5 aligned with the v1.2 candidate generator deltas).

Notes:
- Uses `computeTeamSynergy` from `demo/src/lib/teamSynergyMetrics.js` with threshold injection, so the simulated formula is the exact client formula.
- This script never applies thresholds; it only writes a labeled report JSON.

## AEB AI synthetic pre-review aggregation

Validate and aggregate AI synthetic reviewer outputs (protocol: `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`) into JSONL/CSV/summary. AI pre-review triages items for human review priority; it never replaces human content validity evidence.

```bash
node scripts/ops/aggregate-ai-prereview.mjs \
  --input <reviewer-output.json> --input <reviewer-output.json> ... \
  --items <item-bank-items.json> \
  --output-prefix docs/reviews/algorithm-evidence-ai-pre-review-v1-2-YYYY-MM-DD
```

Validation (protocol section 9): every candidate needs >= 5 synthetic reviews, numeric scores 1-5, risk enum, `evidence_limitation` present, model/prompt version recorded. Classification states (section 10): `ai_pre_review_high_risk` / `ai_pre_review_needs_human_review` / `ai_pre_review_revise_first` / `ai_pre_review_low_risk`.

Latest run (2026-07-10, 5-persona panel, Nemotron-Personas-Korea, claude-fable-5): `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md` with persona provenance in `docs/reviews/algorithm-evidence-ai-pre-review-personas-2026-07-10.json`.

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
