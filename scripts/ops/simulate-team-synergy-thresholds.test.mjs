import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createRng,
  generateSyntheticTeams,
  simulateProfiles,
} from './simulate-team-synergy-thresholds.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.join(__dirname, 'simulate-team-synergy-thresholds.mjs');

test('createRng is deterministic for the same seed', () => {
  const a = createRng(42);
  const b = createRng(42);
  for (let i = 0; i < 10; i += 1) {
    assert.equal(a(), b());
  }
});

test('generateSyntheticTeams is reproducible and bounded', () => {
  const first = generateSyntheticTeams({ teams: 50, seed: 7 });
  const second = generateSyntheticTeams({ teams: 50, seed: 7 });
  assert.deepEqual(first, second);
  assert.equal(first.length, 50);
  for (const team of first) {
    assert.ok(team.members.length >= 3 && team.members.length <= 8);
    for (const member of team.members) {
      assert.ok(member.x >= 0 && member.x <= 100);
      assert.ok(member.y >= 0 && member.y <= 100);
      assert.ok(typeof member.role === 'string' && member.role.length > 0);
    }
  }
});

test('stricter thresholds never reduce warning rates', () => {
  const teams = generateSyntheticTeams({ teams: 200, seed: 11 });
  const { stats } = simulateProfiles(teams, {
    baseline: {
      score_total_low: 40, balance_low: 40, role_diversity_low: 40,
      psych_safety_low: 40, avg_y_high: 70, avg_y_low: 30,
    },
    stricter: {
      score_total_low: 45, balance_low: 45, role_diversity_low: 45,
      psych_safety_low: 45, avg_y_high: 65, avg_y_low: 35,
    },
  });
  // 임계값을 올리면(민감) 발화율은 같거나 증가해야 한다 — 단조성 검증
  for (const id of Object.keys(stats.baseline.warning_rates)) {
    assert.ok(
      stats.stricter.warning_rates[id] >= stats.baseline.warning_rates[id],
      `${id}: stricter(${stats.stricter.warning_rates[id]}) < baseline(${stats.baseline.warning_rates[id]})`
    );
  }
  assert.ok(stats.stricter.teams_with_any_warning >= stats.baseline.teams_with_any_warning);
});

test('score distribution is threshold-independent and sane', () => {
  const teams = generateSyntheticTeams({ teams: 100, seed: 3 });
  const { scoreSummary } = simulateProfiles(teams, {
    only: {
      score_total_low: 40, balance_low: 40, role_diversity_low: 40,
      psych_safety_low: 40, avg_y_high: 70, avg_y_low: 30,
    },
  });
  assert.ok(scoreSummary.mean >= 0 && scoreSummary.mean <= 100);
  assert.ok(scoreSummary.p25 <= scoreSummary.p50);
  assert.ok(scoreSummary.p50 <= scoreSummary.p75);
});

test('CLI writes a labeled simulation report', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wg3-sim-'));
  try {
    const outputPath = path.join(tmpDir, 'sim.json');
    const run = spawnSync(process.execPath, [
      SCRIPT_PATH,
      '--teams', '50',
      '--seed', '99',
      '--output', outputPath,
    ], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    const report = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    assert.equal(report.report_version, 'wg3_threshold_sensitivity_simulation_v1');
    assert.match(report.evidence_limitation, /Synthetic/);
    assert.deepEqual(
      Object.keys(report.profiles).sort(),
      ['aggressive_delta5', 'baseline_v1_1', 'conservative_delta3']
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
