import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildComparison } from './compare-team-synergy-tuning-windows.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.join(__dirname, 'compare-team-synergy-tuning-windows.mjs');

function buildReport({ recentEntries, counts, avgScoreTotal, recommendationIds }) {
  const total = Object.values(counts).reduce((acc, value) => acc + value, 0) || 1;
  const ratios = {};
  for (const [key, value] of Object.entries(counts)) {
    ratios[key] = Number((value / total).toFixed(4));
  }
  return {
    report_version: 'wg3_tuning_recommendation_v1',
    generated_at: '2026-07-01T00:00:00.000Z',
    source: { recent_entries: recentEntries },
    summary: {
      avg_score_total: avgScoreTotal,
      counts,
      ratios,
    },
    recommendations: recommendationIds.map((id) => ({ id, level: 'medium', message: id })),
  };
}

const BEFORE_NOISY = buildReport({
  recentEntries: 12,
  counts: {
    threshold_adjustment: 5,
    message_clarity: 2,
    false_positive: 3,
    false_negative: 0,
    good_signal: 2,
  },
  avgScoreTotal: 62,
  recommendationIds: ['R_THRESHOLD_REVIEW', 'R_RELAX_FALSE_POSITIVE'],
});

const AFTER_CLEAN = buildReport({
  recentEntries: 12,
  counts: {
    threshold_adjustment: 1,
    message_clarity: 1,
    false_positive: 0,
    false_negative: 0,
    good_signal: 10,
  },
  avgScoreTotal: 64,
  recommendationIds: ['R_KEEP_BASELINE'],
});

test('improved verdict when problem ratios drop and good_signal rises', () => {
  const result = buildComparison(BEFORE_NOISY, AFTER_CLEAN);
  assert.equal(result.report_version, 'wg3_tuning_window_comparison_v1');
  assert.equal(result.verdict, 'improved');
  assert.ok(result.deltas.problem_ratio_delta < 0);
  assert.deepEqual(result.recommendations.resolved.sort(), [
    'R_RELAX_FALSE_POSITIVE',
    'R_THRESHOLD_REVIEW',
  ]);
  assert.deepEqual(result.recommendations.new, []);
  assert.ok(result.next_steps.some((step) => step.includes('유지')));
});

test('regressed verdict flags rollback next step', () => {
  const result = buildComparison(AFTER_CLEAN, BEFORE_NOISY);
  assert.equal(result.verdict, 'regressed');
  assert.ok(result.deltas.problem_ratio_delta > 0);
  assert.deepEqual(result.recommendations.new.sort(), [
    'R_RELAX_FALSE_POSITIVE',
    'R_THRESHOLD_REVIEW',
  ]);
  assert.ok(result.next_steps.some((step) => step.includes('롤백')));
});

test('insufficient_data verdict when either window is under min samples', () => {
  const small = buildReport({
    recentEntries: 3,
    counts: {
      threshold_adjustment: 1,
      message_clarity: 0,
      false_positive: 0,
      false_negative: 0,
      good_signal: 2,
    },
    avgScoreTotal: 70,
    recommendationIds: ['R_MIN_SAMPLE'],
  });
  const result = buildComparison(BEFORE_NOISY, small);
  assert.equal(result.verdict, 'insufficient_data');
  assert.ok(result.next_steps.some((step) => step.includes('보류')));
});

test('unchanged verdict for small deltas', () => {
  const before = buildReport({
    recentEntries: 10,
    counts: {
      threshold_adjustment: 2,
      message_clarity: 1,
      false_positive: 1,
      false_negative: 0,
      good_signal: 6,
    },
    avgScoreTotal: 60,
    recommendationIds: ['R_KEEP_BASELINE'],
  });
  const after = buildReport({
    recentEntries: 10,
    counts: {
      threshold_adjustment: 2,
      message_clarity: 1,
      false_positive: 1,
      false_negative: 0,
      good_signal: 6,
    },
    avgScoreTotal: 61,
    recommendationIds: ['R_KEEP_BASELINE'],
  });
  const result = buildComparison(before, after);
  assert.equal(result.verdict, 'unchanged');
  assert.equal(result.deltas.problem_ratio_delta, 0);
  assert.equal(result.deltas.avg_score_total_delta, 1);
});

test('CLI writes comparison JSON and prints verdict', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wg3-compare-'));
  try {
    const beforePath = path.join(tmpDir, 'before.json');
    const afterPath = path.join(tmpDir, 'after.json');
    const outputPath = path.join(tmpDir, 'comparison.json');
    fs.writeFileSync(beforePath, JSON.stringify(BEFORE_NOISY, null, 2));
    fs.writeFileSync(afterPath, JSON.stringify(AFTER_CLEAN, null, 2));

    const run = spawnSync(process.execPath, [
      SCRIPT_PATH,
      '--before', beforePath,
      '--after', afterPath,
      '--output', outputPath,
    ], { encoding: 'utf8' });

    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /verdict: improved/);
    const written = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    assert.equal(written.verdict, 'improved');
    assert.equal(written.report_version, 'wg3_tuning_window_comparison_v1');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI rejects payload with wrong report_version', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wg3-compare-bad-'));
  try {
    const beforePath = path.join(tmpDir, 'before.json');
    const afterPath = path.join(tmpDir, 'after.json');
    fs.writeFileSync(beforePath, JSON.stringify({ report_version: 'other' }));
    fs.writeFileSync(afterPath, JSON.stringify(AFTER_CLEAN));

    const run = spawnSync(process.execPath, [
      SCRIPT_PATH,
      '--before', beforePath,
      '--after', afterPath,
    ], { encoding: 'utf8' });

    assert.equal(run.status, 1);
    assert.match(run.stderr, /report_version/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
