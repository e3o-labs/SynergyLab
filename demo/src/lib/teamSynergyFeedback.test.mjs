import test from 'node:test';
import assert from 'node:assert/strict';

import {
    TEAM_SYNERGY_FEEDBACK_LOG_LIMIT,
    TEAM_SYNERGY_TUNING_LOOKBACK_COUNT,
    TEAM_SYNERGY_TUNING_MIN_SAMPLES,
    buildFeedbackLogExport,
    buildTeamSynergyExport,
    buildTuningRecommendations,
    getWarningMetricValue,
    normalizeFeedbackCategory,
    prependFeedbackLogEntry,
    reportWarnings,
    summarizeFeedbackLog,
    summarizeWarnings,
} from './teamSynergyFeedback.js';

const report = {
    report_version: 'v1.1',
    team: { member_count: 4 },
    score: { score_total: 56, balance_index: 0 },
    stats: { avg_x: 75 },
    warnings: [
        { warning_id: 'W_BALANCE_LOW', severity: 'high' },
        { warning_id: 'W_X', severity: 'medium' },
        { warning_id: 'W_Y', severity: 'medium' },
        { warning_id: 'W_Z', severity: 'low' },
    ],
};

test('getWarningMetricValue prefers score, then stats', () => {
    assert.equal(getWarningMetricValue(report, 'balance_index'), 0);
    assert.equal(getWarningMetricValue(report, 'avg_x'), 75);
    assert.equal(getWarningMetricValue(report, 'missing'), null);
    assert.equal(getWarningMetricValue(null, 'score_total'), null);
});

test('reportWarnings and summarizeWarnings count high and medium only', () => {
    assert.deepEqual(reportWarnings({ warnings: 'bad' }), []);
    assert.deepEqual(summarizeWarnings(reportWarnings(report)), { high: 1, medium: 2 });
    assert.deepEqual(summarizeWarnings(undefined), { high: 0, medium: 0 });
});

test('normalizeFeedbackCategory falls back to threshold_adjustment', () => {
    assert.equal(normalizeFeedbackCategory('false_positive'), 'false_positive');
    assert.equal(normalizeFeedbackCategory('made_up'), 'threshold_adjustment');
});

test('prependFeedbackLogEntry keeps the newest entries up to the limit', () => {
    const full = Array.from({ length: TEAM_SYNERGY_FEEDBACK_LOG_LIMIT }, (_, i) => ({ id: i }));
    const next = prependFeedbackLogEntry(full, { id: 'new' });
    assert.equal(next.length, TEAM_SYNERGY_FEEDBACK_LOG_LIMIT);
    assert.equal(next[0].id, 'new');
    assert.equal(prependFeedbackLogEntry(full, null), full);
});

test('summarizeFeedbackLog looks at the most recent entries only', () => {
    const log = [
        ...Array.from({ length: TEAM_SYNERGY_TUNING_LOOKBACK_COUNT }, () => ({ category: 'good_signal', score_total: 80 })),
        { category: 'false_negative', score_total: 0 },
    ];
    const summary = summarizeFeedbackLog(log);
    assert.equal(summary.recentCount, TEAM_SYNERGY_TUNING_LOOKBACK_COUNT);
    assert.equal(summary.counts.good_signal, TEAM_SYNERGY_TUNING_LOOKBACK_COUNT);
    assert.equal(summary.counts.false_negative, 0);
    assert.equal(summary.avgScoreTotal, 80);
    assert.deepEqual(summarizeFeedbackLog(null), {
        recentCount: 0,
        counts: { threshold_adjustment: 0, message_clarity: 0, false_positive: 0, false_negative: 0, good_signal: 0 },
        avgScoreTotal: null,
    });
});

const entries = (spec) => Object.entries(spec).flatMap(([category, [n, score]]) => (
    Array.from({ length: n }, () => ({ category, score_total: score }))
));

test('buildTuningRecommendations waits for enough samples', () => {
    const recs = buildTuningRecommendations(summarizeFeedbackLog(entries({ good_signal: [TEAM_SYNERGY_TUNING_MIN_SAMPLES - 1, 70] })));
    assert.equal(recs.length, 1);
    assert.equal(recs[0].level, 'info');
});

test('buildTuningRecommendations raises each signal at its threshold', () => {
    const quiet = buildTuningRecommendations(summarizeFeedbackLog(entries({ good_signal: [10, 70] })));
    assert.deepEqual(quiet.map((r) => r.level), ['good']);

    const thresholds = buildTuningRecommendations(summarizeFeedbackLog(entries({
        threshold_adjustment: [4, 50], good_signal: [6, 50],
    })));
    assert.deepEqual(thresholds.map((r) => r.level), ['high']);

    const wording = buildTuningRecommendations(summarizeFeedbackLog(entries({
        message_clarity: [3, 50], good_signal: [7, 50],
    })));
    assert.deepEqual(wording.map((r) => r.level), ['medium']);

    const falsePositives = buildTuningRecommendations(summarizeFeedbackLog(entries({
        false_positive: [3, 80], good_signal: [7, 80],
    })));
    assert.match(falsePositives[0].message, /과탐지/);

    const falseNegatives = buildTuningRecommendations(summarizeFeedbackLog(entries({
        false_negative: [3, 30], good_signal: [7, 30],
    })));
    assert.match(falseNegatives[0].message, /미탐지/);
});

test('buildTeamSynergyExport builds the v1 payload, log entry and file name', () => {
    const now = new Date('2026-12-16T03:04:05.000Z');
    const { payload, logEntry, fileName, warningTotal } = buildTeamSynergyExport({
        report,
        teamId: 't-1',
        teamName: '[샘플] Skewed Team',
        category: 'nope',
        note: '  check wording  ',
        actorId: 'admin-1',
        now,
        entryId: 'e-1',
    });
    assert.equal(warningTotal, 4);
    assert.equal(payload.export_version, 'team_synergy_export_v1');
    assert.equal(payload.exported_at, '2026-12-16T03:04:05.000Z');
    assert.deepEqual(payload.team, { team_id: 't-1', team_name: '[샘플] Skewed Team', member_count: 4 });
    assert.deepEqual(payload.summary, { score_total: 56, warning_total: 4, warning_high: 1, warning_medium: 2 });
    assert.deepEqual(payload.operator_feedback, {
        category: 'threshold_adjustment', note: 'check wording', recorded_at: '2026-12-16T03:04:05.000Z', recorded_by: 'admin-1',
    });
    assert.equal(payload.report, report);
    assert.equal(logEntry.id, 'e-1');
    assert.equal(logEntry.report_version, 'v1.1');
    assert.equal(logEntry.note, 'check wording');
    // non-ASCII is stripped from the team token
    assert.equal(fileName, 'team-synergy-report-v1.1--skewed-team-2026-12-16.json');
});

test('buildTeamSynergyExport falls back to the team id and then to "team"', () => {
    const now = new Date('2026-12-16T00:00:00Z');
    assert.equal(
        buildTeamSynergyExport({ report: {}, teamId: 'abc-123', now }).fileName,
        'team-synergy-report-v1-abc-123-2026-12-16.json'
    );
    const empty = buildTeamSynergyExport({ report: {}, teamName: '샘플', now });
    assert.equal(empty.fileName, 'team-synergy-report-v1-team-2026-12-16.json');
    assert.equal(empty.payload.operator_feedback.note, null);
});

test('buildFeedbackLogExport wraps the log with a count', () => {
    const now = new Date('2026-12-16T00:00:00Z');
    const { payload, fileName } = buildFeedbackLogExport([{ id: 1 }, { id: 2 }], now);
    assert.equal(payload.export_version, 'team_synergy_feedback_log_v1');
    assert.equal(payload.count, 2);
    assert.equal(fileName, 'team-synergy-feedback-log-2026-12-16.json');
});
