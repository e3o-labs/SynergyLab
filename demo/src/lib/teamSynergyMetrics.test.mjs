import test from 'node:test';
import assert from 'node:assert/strict';

import {
    clampPercent,
    computeTeamSynergy,
    TEAM_SYNERGY_WEIGHTS,
} from './teamSynergyMetrics.js';

test('clampPercent clamps and rounds to 0-100', () => {
    assert.equal(clampPercent(-5), 0);
    assert.equal(clampPercent(0), 0);
    assert.equal(clampPercent(49.5), 50);
    assert.equal(clampPercent(120), 100);
    assert.equal(clampPercent(Number.NaN), 0);
    assert.equal(clampPercent(null), 0);
    assert.equal(clampPercent(undefined), 0);
});

test('empty team returns zeroed report with no warnings', () => {
    const result = computeTeamSynergy([]);
    assert.equal(result.scoreTotal, 0);
    assert.equal(result.balanceIndex, 0);
    assert.equal(result.roleDiversity, 0);
    assert.equal(result.psychSafety, 0);
    assert.deepEqual(result.warnings, []);
    assert.deepEqual(result.quadrant, { q1: 0, q2: 0, q3: 0, q4: 0 });
    assert.match(result.insightSummary, /팀 멤버가 없어/);
});

test('empty team result is not shared mutable state', () => {
    const first = computeTeamSynergy([]);
    first.quadrant.q1 = 99;
    first.warnings.push({ warning_id: 'X' });
    const second = computeTeamSynergy([]);
    assert.equal(second.quadrant.q1, 0);
    assert.equal(second.warnings.length, 0);
});

test('single member team: balance/diversity are 0 (count < 2 guard)', () => {
    const result = computeTeamSynergy([{ x: 80, y: 60, role: 'Backend' }]);
    assert.equal(result.balanceIndex, 0);
    assert.equal(result.roleDiversity, 0);
    // 단일 멤버는 분산 0 → psychSafety 100
    assert.equal(result.psychSafety, 100);
    assert.equal(result.avgX, 80);
    assert.equal(result.avgY, 60);
    assert.equal(result.stdDevY, 0);
});

test('perfectly balanced 4-member team maximizes balance index', () => {
    const team = [
        { x: 80, y: 80, role: 'Backend' },   // q1
        { x: 20, y: 80, role: 'Frontend' },  // q2
        { x: 20, y: 20, role: 'QA' },        // q3
        { x: 80, y: 20, role: 'Ops' },       // q4
    ];
    const result = computeTeamSynergy(team);
    assert.deepEqual(result.quadrant, { q1: 1, q2: 1, q3: 1, q4: 1 });
    assert.equal(result.balanceIndex, 100); // variance 0
    assert.equal(result.roleDiversity, 100); // 4 distinct roles → simpson 0.75 = maxSimpson
    // yValues [80,80,20,20] → mean 50, stdDev 30 → psychSafety = 100*(1-30/50) = 40
    assert.equal(result.psychSafety, 40);
    const expectedTotal = Math.round(
        100 * TEAM_SYNERGY_WEIGHTS.balance_index
        + 100 * TEAM_SYNERGY_WEIGHTS.role_diversity
        + 40 * TEAM_SYNERGY_WEIGHTS.psychological_safety_proxy
    );
    assert.equal(result.scoreTotal, expectedTotal); // 82
    assert.equal(result.warnings.length, 0);
});

test('homogeneous team triggers balance and diversity warnings', () => {
    const team = [
        { x: 80, y: 80, role: 'Backend' },
        { x: 85, y: 75, role: 'Backend' },
        { x: 90, y: 82, role: 'Backend' },
        { x: 78, y: 79, role: 'Backend' },
    ];
    const result = computeTeamSynergy(team);
    assert.deepEqual(result.quadrant, { q1: 4, q2: 0, q3: 0, q4: 0 });
    assert.equal(result.balanceIndex, 0); // 전원 q1 → variance = maxVariance
    assert.equal(result.roleDiversity, 0); // 단일 역할 → simpson 0

    const ids = result.warnings.map((w) => w.warning_id);
    assert.ok(ids.includes('W_SCORE_TOTAL_LOW'));
    assert.ok(ids.includes('W_BALANCE_LOW'));
    assert.ok(ids.includes('W_ROLE_DIVERSITY_LOW'));
    assert.ok(ids.includes('W_TRAIT_BIAS_HIGH')); // avgY 79 > 70
    assert.match(result.insightSummary, /분면 편중/);
});

test('psych safety warning uses psychological_safety_proxy metric key (v1.1 compat)', () => {
    // y 극단 분산: stdDev >= 50 → psychSafety 0
    const team = [
        { x: 80, y: 100, role: 'Backend' },
        { x: 20, y: 0, role: 'Frontend' },
    ];
    const result = computeTeamSynergy(team);
    assert.equal(result.psychSafety, 0);
    const warning = result.warnings.find((w) => w.warning_id === 'W_PSYCH_SAFETY_LOW');
    assert.ok(warning);
    assert.equal(warning.metric_key, 'psychological_safety_proxy');
    assert.equal(warning.severity, 'medium');
});

test('low avgY triggers conservative trait bias warning', () => {
    const team = [
        { x: 60, y: 20, role: 'Backend' },
        { x: 40, y: 25, role: 'Frontend' },
        { x: 55, y: 15, role: 'QA' },
    ];
    const result = computeTeamSynergy(team);
    assert.equal(result.avgY, 20);
    const ids = result.warnings.map((w) => w.warning_id);
    assert.ok(ids.includes('W_TRAIT_BIAS_LOW'));
    assert.ok(!ids.includes('W_TRAIT_BIAS_HIGH'));
});

test('missing role and non-numeric coordinates degrade safely', () => {
    const team = [
        { x: '80', y: '60', role: '  ' },
        { x: null, y: undefined },
    ];
    const result = computeTeamSynergy(team);
    // '  ' → 'Unknown', null/undefined 좌표 → 0
    assert.deepEqual(result.quadrant, { q1: 1, q2: 0, q3: 1, q4: 0 });
    assert.equal(result.roleDiversity, 0); // 두 명 모두 'Unknown'
    assert.equal(result.avgX, 40);
    assert.equal(result.avgY, 30);
});
