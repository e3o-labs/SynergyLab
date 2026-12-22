import test from 'node:test';
import assert from 'node:assert/strict';

import {
    buildDashboardTeamFromMembers,
    buildRadarData,
    buildStatsFromScores,
    buildSurveyButterflyData,
    computeSkillScore,
    formatDateTime,
    formatMetricValue,
    normalizeRows,
    normalizeSingleRow,
    normalizeUser,
    synergyScoreTone,
} from './dashboardModel.js';

test('buildStatsFromScores projects x/y onto the six radar axes', () => {
    assert.deepEqual(buildStatsFromScores(80, 50), {
        tech: 80,
        speed: 76,
        comm: 100,
        docs: 68,
        stability: 59,
        innovation: 59,
    });
    // clamps and tolerates missing values
    const low = buildStatsFromScores(null, undefined);
    assert.equal(low.tech, 0);
    assert.equal(low.comm, 0);
    assert.equal(buildStatsFromScores(150, -10).tech, 100);
});

test('normalizeUser reads both matrix-view and profile row shapes', () => {
    const fromView = normalizeUser({ user_id: 'u1', x_score: 40, y_score: 70, profiles: { name: 'A', role: 'PM' } });
    assert.equal(fromView.id, 'u1');
    assert.equal(fromView.name, 'A');
    assert.equal(fromView.role, 'PM');
    assert.equal(fromView.x, 40);
    assert.equal(fromView.avatar, '👤');
    assert.deepEqual(fromView.stats, buildStatsFromScores(40, 70));

    const plain = normalizeUser({ id: 'u2', name: 'B', role: 'Dev', x: 10, y: 20, stats: { tech: 99 } });
    assert.equal(plain.stats.tech, 99);
    assert.equal(plain.stats.docs, buildStatsFromScores(10, 20).docs);

    const unknown = normalizeUser({});
    assert.equal(unknown.name, 'Unknown');
    assert.equal(unknown.x, 0);
});

test('buildRadarData lists the six axes in display order, or nothing', () => {
    assert.deepEqual(buildRadarData(null), []);
    const person = normalizeUser({ id: 'u', x: 60, y: 40 });
    const radar = buildRadarData(person);
    assert.deepEqual(radar.map((r) => r.subject), ['기술력', '속도', '소통', '문서화', '안정성', '혁신성']);
    assert.equal(radar[0].A, person.stats.tech);
    assert.ok(radar.every((r) => r.fullMark === 100));
});

test('normalizeRows / normalizeSingleRow accept arrays and { data } envelopes', () => {
    assert.deepEqual(normalizeRows([1, 2]), [1, 2]);
    assert.deepEqual(normalizeRows({ data: [3] }), [3]);
    assert.deepEqual(normalizeRows(null), []);
    assert.equal(normalizeSingleRow([{ a: 1 }]).a, 1);
    assert.equal(normalizeSingleRow({ data: [] }), null);
    assert.deepEqual(normalizeSingleRow({ b: 2 }), { b: 2 });
    assert.equal(normalizeSingleRow('x'), null);
});

test('buildDashboardTeamFromMembers reuses matrix people and fills in the rest', () => {
    const people = [normalizeUser({ id: 'p1', name: 'On matrix', x: 70, y: 70 })];
    const team = buildDashboardTeamFromMembers([
        { user_id: 'p1' },
        { user_id: 'p2', profiles: { name: 'Off matrix', role: 'QA' } },
    ], people);
    assert.equal(team[0], people[0]);
    assert.equal(team[1].id, 'p2');
    assert.equal(team[1].name, 'Off matrix');
    assert.equal(team[1].x, 0);
});

test('computeSkillScore uses the 1..10 -> 0..100 scale of get_matrix_view', () => {
    assert.equal(computeSkillScore([]), 0);
    assert.equal(computeSkillScore(undefined), 0);
    assert.equal(computeSkillScore([{ proficiency: 1 }]), 0);
    assert.equal(computeSkillScore([{ proficiency: 10 }]), 100);
    assert.equal(computeSkillScore([{ proficiency: 7 }, { proficiency: 6 }, { proficiency: 5 }]), 56);
});

test('synergyScoreTone bands at 40 and 70', () => {
    assert.equal(synergyScoreTone(70), 'text-emerald-400');
    assert.equal(synergyScoreTone(69), 'text-amber-400');
    assert.equal(synergyScoreTone(40), 'text-amber-400');
    assert.equal(synergyScoreTone(39), 'text-rose-400');
});

test('buildSurveyButterflyData maps 1..5 answers onto left/right bars', () => {
    const questions = [
        { id: 'q1', text: '첫 문항', left: '안정', right: '탐색' },
        { id: 'q2', text: '둘째', left: 'L', right: 'R' },
        { id: 'q3', text: '셋째', left: 'L', right: 'R' },
    ];
    const rows = buildSurveyButterflyData(questions, { q1: 1, q2: 5 });
    assert.equal(rows[0].title, '1. 첫 문항');
    assert.equal(rows[0].leftValue, 100);
    assert.equal(rows[0].rightValue, 0);
    assert.match(rows[0].helper, /안정 쪽/);
    assert.equal(rows[1].rightValue, 100);
    // unanswered -> neutral
    assert.equal(rows[2].leftValue, 0);
    assert.equal(rows[2].rightValue, 0);
    assert.match(rows[2].helper, /중립/);
    assert.deepEqual(buildSurveyButterflyData(questions, null), []);
});

test('formatMetricValue and formatDateTime handle empty and odd input', () => {
    assert.equal(formatMetricValue(null), '-');
    assert.equal(formatMetricValue(5), '5');
    assert.equal(formatMetricValue(5.126), '5.13');
    assert.equal(formatMetricValue('abc'), 'abc');
    assert.equal(formatDateTime(''), '-');
    assert.equal(formatDateTime('not a date'), 'not a date');
    assert.notEqual(formatDateTime('2026-12-16T00:00:00Z'), '-');
});
