// Operator feedback on team synergy warnings: warning summaries, the feedback
// log, tuning hints and the JSON exports. Pure functions; the caller supplies
// the clock and ids so results are reproducible in tests
// (teamSynergyFeedback.test.mjs). The tuning hints are prompts for a human
// review of thresholds, never an automatic change.

export const TEAM_SYNERGY_WARNING_SEVERITY_LABELS = {
    high: '높음',
    medium: '중간',
};

export const TEAM_SYNERGY_FEEDBACK_CATEGORIES = [
    { value: 'threshold_adjustment', label: '임계값 조정 필요' },
    { value: 'message_clarity', label: '문구 개선 필요' },
    { value: 'false_positive', label: '경고 과탐지' },
    { value: 'false_negative', label: '경고 미탐지' },
    { value: 'good_signal', label: '경고 품질 양호' },
];

export const TEAM_SYNERGY_FEEDBACK_LOG_STORAGE_KEY = 'synergylab.team_synergy_feedback_log.v1';
export const TEAM_SYNERGY_FEEDBACK_LOG_LIMIT = 100;
export const TEAM_SYNERGY_TUNING_LOOKBACK_COUNT = 30;
export const TEAM_SYNERGY_TUNING_MIN_SAMPLES = 8;

export const getWarningMetricValue = (report, metricKey) => {
    if (!report || !metricKey) return null;
    const scoreValue = report?.score?.[metricKey];
    if (scoreValue !== undefined && scoreValue !== null) {
        return scoreValue;
    }
    const statValue = report?.stats?.[metricKey];
    if (statValue !== undefined && statValue !== null) {
        return statValue;
    }
    return null;
};

export const reportWarnings = (report) => (Array.isArray(report?.warnings) ? report.warnings : []);

export const summarizeWarnings = (warnings) => (warnings || []).reduce(
    (acc, warning) => {
        if (warning?.severity === 'high') acc.high += 1;
        if (warning?.severity === 'medium') acc.medium += 1;
        return acc;
    },
    { high: 0, medium: 0 }
);

export const normalizeFeedbackCategory = (category) => (
    TEAM_SYNERGY_FEEDBACK_CATEGORIES.some((item) => item.value === category)
        ? category
        : 'threshold_adjustment'
);

export const prependFeedbackLogEntry = (log, entry) => {
    if (!entry || typeof entry !== 'object') return log;
    return [entry, ...(log || [])].slice(0, TEAM_SYNERGY_FEEDBACK_LOG_LIMIT);
};

export const summarizeFeedbackLog = (log) => {
    const recent = Array.isArray(log) ? log.slice(0, TEAM_SYNERGY_TUNING_LOOKBACK_COUNT) : [];
    const counts = TEAM_SYNERGY_FEEDBACK_CATEGORIES.reduce(
        (acc, item) => ({ ...acc, [item.value]: 0 }),
        {}
    );
    let scoreTotalSum = 0;
    let scoreTotalCount = 0;
    recent.forEach((entry) => {
        const category = entry?.category;
        if (category && Object.prototype.hasOwnProperty.call(counts, category)) {
            counts[category] += 1;
        }
        const numericScore = Number(entry?.score_total);
        if (!Number.isNaN(numericScore)) {
            scoreTotalSum += numericScore;
            scoreTotalCount += 1;
        }
    });
    return {
        recentCount: recent.length,
        counts,
        avgScoreTotal: scoreTotalCount > 0 ? Number((scoreTotalSum / scoreTotalCount).toFixed(1)) : null,
    };
};

export const buildTuningRecommendations = ({ recentCount, counts, avgScoreTotal: avgScore }) => {
    if (recentCount < TEAM_SYNERGY_TUNING_MIN_SAMPLES) {
        return [
            {
                level: 'info',
                message: `표본이 ${recentCount}건입니다. ${TEAM_SYNERGY_TUNING_MIN_SAMPLES}건 이상 누적 후 임계값 조정을 검토하세요.`,
            },
        ];
    }

    const ratio = (value) => value / recentCount;
    const recommendations = [];

    if (ratio(counts.threshold_adjustment) >= 0.35) {
        recommendations.push({
            level: 'high',
            message: '임계값 조정 요청이 높습니다(35%+). W_BALANCE_LOW/W_SCORE_TOTAL_LOW 기준 상향 또는 하향을 v1.2 후보로 등록하세요.',
        });
    }
    if (ratio(counts.message_clarity) >= 0.25) {
        recommendations.push({
            level: 'medium',
            message: '문구 개선 요청이 누적되었습니다(25%+). 경고 메시지와 suggested_action 문구를 우선 정제하세요.',
        });
    }
    if (counts.false_positive >= 3 && avgScore !== null && avgScore >= 60) {
        recommendations.push({
            level: 'medium',
            message: '고득점 팀에서 과탐지 피드백이 반복됩니다. 경고 임계값 완화 후보를 검토하세요.',
        });
    }
    if (counts.false_negative >= 3 && avgScore !== null && avgScore <= 50) {
        recommendations.push({
            level: 'medium',
            message: '저득점 팀에서 미탐지 피드백이 반복됩니다. 경고 임계값 강화 후보를 검토하세요.',
        });
    }

    if (recommendations.length === 0) {
        return [
            {
                level: 'good',
                message: '최근 피드백 기준으로 즉시 조정 필요 신호는 크지 않습니다. 현재 기준을 유지하고 로그를 계속 누적하세요.',
            },
        ];
    }
    return recommendations;
};

const teamFileToken = (teamName, teamId) => {
    const raw = teamName ? teamName.replace(/\s+/g, '-').toLowerCase() : (teamId || 'team');
    return raw.replace(/[^a-z0-9-_]/g, '') || 'team';
};

// Builds the v1 report export, the feedback log entry recorded with it, and
// the download file name.
export const buildTeamSynergyExport = ({
    report,
    teamId = null,
    teamName = null,
    category,
    note,
    actorId = null,
    now = new Date(),
    entryId,
}) => {
    const warnings = reportWarnings(report);
    const warningSummary = summarizeWarnings(warnings);
    const feedbackNote = String(note ?? '').trim();
    const feedbackCategory = normalizeFeedbackCategory(category);
    const nowIso = now.toISOString();
    const reportVersionToken = String(report?.report_version || 'v1').replace(/[^0-9a-zA-Z._-]/g, '_');

    const payload = {
        export_version: 'team_synergy_export_v1',
        exported_at: nowIso,
        team: {
            team_id: teamId,
            team_name: teamName,
            member_count: report?.team?.member_count ?? null,
        },
        summary: {
            score_total: report?.score?.score_total ?? null,
            warning_total: warnings.length,
            warning_high: warningSummary.high,
            warning_medium: warningSummary.medium,
        },
        operator_feedback: {
            category: feedbackCategory,
            note: feedbackNote || null,
            recorded_at: nowIso,
            recorded_by: actorId,
        },
        report,
    };

    const logEntry = {
        id: entryId,
        recorded_at: nowIso,
        team_id: teamId,
        team_name: teamName,
        report_version: report?.report_version ?? 'v1',
        score_total: report?.score?.score_total ?? null,
        warning_total: warnings.length,
        warning_high: warningSummary.high,
        warning_medium: warningSummary.medium,
        category: feedbackCategory,
        note: feedbackNote || null,
        actor_id: actorId,
    };

    const fileName = `team-synergy-report-${reportVersionToken}-${teamFileToken(teamName, teamId)}-${nowIso.slice(0, 10)}.json`;
    return { payload, logEntry, fileName, warningTotal: warnings.length };
};

export const buildFeedbackLogExport = (log, now = new Date()) => ({
    payload: {
        export_version: 'team_synergy_feedback_log_v1',
        exported_at: now.toISOString(),
        count: log.length,
        feedback_log: log,
    },
    fileName: `team-synergy-feedback-log-${now.toISOString().slice(0, 10)}.json`,
});
