// Pure helpers behind the dashboard's matrix, radar chart, team simulator and
// survey result views. No React, no network: everything here is unit-tested in
// dashboardModel.test.mjs.

import { clampPercent } from './teamSynergyMetrics.js';
import { NEUTRAL_SURVEY_VALUE } from './traitSurveyQuestions.js';

export const DEFAULT_STATS = {
    tech: 50,
    stability: 50,
    innovation: 50,
    comm: 50,
    docs: 50,
    speed: 50,
};

export const DASHBOARD_QUADRANT_META = [
    { key: 'q1', label: '개척자', tone: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-100' },
    { key: 'q2', label: '루키', tone: 'border-amber-500/40 bg-amber-500/10 text-amber-100' },
    { key: 'q3', label: '수호자', tone: 'border-slate-500/40 bg-slate-500/10 text-slate-100' },
    { key: 'q4', label: '전략가', tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100' },
];

export const MATRIX_DISPLAY_OPTIONS = [
    { value: 'self_only', label: 'Self only' },
    { value: 'weighted_mix', label: 'Weighted mix' },
    { value: 'manager_only', label: 'Manager only' },
];

// Radar axes are illustrative projections of the two matrix scores, not
// separately measured traits.
export const buildStatsFromScores = (xScore, yScore) => {
    const x = clampPercent(Number(xScore ?? 0));
    const y = clampPercent(Number(yScore ?? 0));
    const traitBalance = clampPercent(100 - Math.abs(y - 50) * 2);
    return {
        tech: x,
        speed: clampPercent(x * 0.85 + y * 0.15),
        comm: traitBalance,
        docs: clampPercent(x * 0.6 + (100 - y) * 0.4),
        stability: clampPercent((100 - y) * 0.7 + x * 0.3),
        innovation: clampPercent(y * 0.7 + x * 0.3),
    };
};

export const normalizeUser = (row) => {
    const x = row.x ?? row.x_score ?? 0;
    const y = row.y ?? row.y_score ?? 0;
    const baseStats = buildStatsFromScores(x, y);
    return {
        id: row.id ?? row.user_id,
        name: row.name ?? row.profiles?.name ?? 'Unknown',
        role: row.role ?? row.profiles?.role ?? 'Unknown',
        x,
        y,
        avatar: row.avatar ?? '👤',
        stats: row.stats ? { ...baseStats, ...row.stats } : baseStats,
    };
};

export const buildRadarData = (person) => (person ? [
    { subject: '기술력', A: person.stats.tech, fullMark: 100 },
    { subject: '속도', A: person.stats.speed, fullMark: 100 },
    { subject: '소통', A: person.stats.comm, fullMark: 100 },
    { subject: '문서화', A: person.stats.docs, fullMark: 100 },
    { subject: '안정성', A: person.stats.stability, fullMark: 100 },
    { subject: '혁신성', A: person.stats.innovation, fullMark: 100 },
] : []);

// Supabase REST responses arrive either as arrays or as { data: [...] }.
export const normalizeRows = (res) => {
    if (Array.isArray(res?.data)) return res.data;
    return Array.isArray(res) ? res : [];
};

export const normalizeSingleRow = (res) => {
    if (Array.isArray(res?.data)) return res.data[0] ?? null;
    if (Array.isArray(res)) return res[0] ?? null;
    return res && typeof res === 'object' ? res : null;
};

// Team member rows -> simulator people, reusing the matrix entry when the
// person is already on the matrix.
export const buildDashboardTeamFromMembers = (rows, people = []) => normalizeRows(rows).map((row) => {
    const sourceId = row.user_id ?? row.id;
    const matched = people.find((person) => person.id === sourceId);
    if (matched) {
        return matched;
    }
    return normalizeUser({
        id: sourceId,
        name: row.profiles?.name ?? row.name ?? 'Unknown',
        role: row.profiles?.role ?? row.role ?? 'Unknown',
        x: row.x ?? row.x_score ?? 0,
        y: row.y ?? row.y_score ?? 0,
        avatar: row.avatar ?? '👤',
    });
});

// Same scale as get_matrix_view: proficiency 1..10 -> 0..100.
export const computeSkillScore = (skillItems) => {
    if (!Array.isArray(skillItems) || skillItems.length === 0) return 0;
    const avg = skillItems.reduce((acc, cur) => acc + Number(cur.proficiency || 0), 0) / skillItems.length;
    const normalized = ((avg - 1) / 9) * 100;
    return Math.round(Math.min(100, Math.max(0, normalized)));
};

export const synergyScoreTone = (scoreTotal) => {
    if (scoreTotal >= 70) return 'text-emerald-400';
    if (scoreTotal >= 40) return 'text-amber-400';
    return 'text-rose-400';
};

export const buildSurveyButterflyData = (questions, surveyValues) => {
    if (!surveyValues || !Array.isArray(questions)) return [];
    return questions.map((question, index) => {
        const selectedValue = Number(surveyValues?.[question.id] ?? NEUTRAL_SURVEY_VALUE);
        const leftValue = selectedValue < 3 ? (3 - selectedValue) * 50 : 0;
        const rightValue = selectedValue > 3 ? (selectedValue - 3) * 50 : 0;
        const tendencyLabel = selectedValue === 3
            ? '중립'
            : selectedValue < 3
                ? `${question.left} 쪽`
                : `${question.right} 쪽`;

        return {
            key: question.id,
            title: `${index + 1}. ${question.text}`,
            leftLabel: question.left,
            rightLabel: question.right,
            leftValue,
            rightValue,
            leftTone: 'bg-gradient-to-l from-sky-500 to-cyan-400',
            rightTone: 'bg-gradient-to-r from-fuchsia-500 to-violet-400',
            helper: `선택값 ${selectedValue}/5 · 현재 방향: ${tendencyLabel}`,
        };
    });
};

export const formatMetricValue = (value) => {
    if (value === null || value === undefined) return '-';
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return String(value);
    return Number.isInteger(numeric) ? `${numeric}` : numeric.toFixed(2);
};

export const formatDateTime = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ko-KR');
};
