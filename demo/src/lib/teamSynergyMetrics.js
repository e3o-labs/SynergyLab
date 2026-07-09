// 팀 시너지 지표 계산 (spec: docs/specs/team-synergy-metrics.md)
// 순수 함수 모듈: DB/네트워크/React 의존 없음. UI와 스모크가 동일 산식을 공유하도록 분리.
// metric key 주의: psychological_safety_proxy는 성향 분산 기반 응집(추정) 지표이며
// 심리적 안전감(Edmondson)의 직접 측정이 아니다. DB 적용 v1.1 호환을 위해 키는 유지하고
// v1.2 스키마 변경 시 trait_cohesion_proxy로 개명 예정.

export const TEAM_SYNERGY_WEIGHTS = {
    balance_index: 0.4,
    role_diversity: 0.3,
    psychological_safety_proxy: 0.3,
};

export const TEAM_SYNERGY_WARNING_THRESHOLDS = {
    score_total_low: 40,
    balance_low: 40,
    role_diversity_low: 40,
    psych_safety_low: 40,
    avg_y_high: 70,
    avg_y_low: 30,
};

// UI/리포트 공용 지표 라벨 (metric_key → 표시 명칭). 라벨 변경은 반드시 여기서만 한다.
export const TEAM_SYNERGY_METRIC_LABELS = {
    score_total: '총점',
    balance_index: '분면 균형',
    role_diversity: '역할 다양성',
    psychological_safety_proxy: '성향 응집(추정)',
    avg_y: '평균 성향(Y)',
};

// 경고와 요약 문구의 단일 소스: warning_id → insight summary (경고 push 순서가 곧 우선순위)
const INSIGHT_SUMMARY_BY_WARNING_ID = {
    W_BALANCE_LOW: '분면 편중이 큽니다. 부족한 분면 유형을 최소 1명 이상 보강하세요.',
    W_ROLE_DIVERSITY_LOW: '역할 다양성이 낮습니다. 직무 분포를 보강해 단일 역할 의존도를 낮추세요.',
    W_PSYCH_SAFETY_LOW: '성향 분산이 큽니다. 협업 규칙을 명확히 해 팀 마찰을 줄이세요.',
    W_TRAIT_BIAS_HIGH: '진취 성향이 높습니다. 안정성 역할 보강 시 실행 균형이 좋아집니다.',
    W_TRAIT_BIAS_LOW: '안정 성향이 높습니다. 탐색 성향 보강 시 혁신 여지가 커집니다.',
};
const DEFAULT_INSIGHT_SUMMARY = '현재 지표상 균형이 양호합니다. 신규 개발과 운영 업무를 함께 검토할 수 있는 구성입니다.';

export const clampPercent = (value) => {
    if (Number.isNaN(value) || value === null || value === undefined) return 0;
    return Math.max(0, Math.min(100, Math.round(value)));
};

const emptyTeamResult = () => ({
    scoreTotal: 0,
    balanceIndex: 0,
    roleDiversity: 0,
    psychSafety: 0,
    avgX: 0,
    avgY: 0,
    stdDevY: 0,
    warnings: [],
    insightSummary: '팀 멤버가 없어 시너지 리포트를 생성할 수 없습니다.',
    quadrant: { q1: 0, q2: 0, q3: 0, q4: 0 },
});

export function computeTeamSynergy(team, options = {}) {
    const thresholds = { ...TEAM_SYNERGY_WARNING_THRESHOLDS, ...(options.thresholds || {}) };
    const weights = { ...TEAM_SYNERGY_WEIGHTS, ...(options.weights || {}) };
    const members = Array.isArray(team) ? team : [];
    const count = members.length;
    if (count === 0) {
        return emptyTeamResult();
    }

    const quadrant = { q1: 0, q2: 0, q3: 0, q4: 0 };
    const roleCounts = {};
    const yValues = [];
    let sumX = 0;

    members.forEach((member) => {
        const x = Number(member.x || 0);
        const y = Number(member.y || 0);
        sumX += x;
        if (x >= 50 && y >= 50) quadrant.q1 += 1;
        else if (x < 50 && y >= 50) quadrant.q2 += 1;
        else if (x < 50 && y < 50) quadrant.q3 += 1;
        else quadrant.q4 += 1;

        const role = (member.role || 'Unknown').trim() || 'Unknown';
        roleCounts[role] = (roleCounts[role] || 0) + 1;
        yValues.push(y);
    });

    const ideal = count / 4;
    const variance = (['q1', 'q2', 'q3', 'q4'].reduce((acc, key) => {
        const diff = quadrant[key] - ideal;
        return acc + diff * diff;
    }, 0)) / 4;
    const maxVariance = (3 / 16) * count * count;
    const balanceIndex = count < 2 || maxVariance === 0
        ? 0
        : clampPercent(100 * (1 - variance / maxVariance));

    const simpson = 1 - Object.values(roleCounts).reduce((acc, roleCount) => {
        const p = roleCount / count;
        return acc + p * p;
    }, 0);
    const maxSimpson = 1 - (1 / count);
    const roleDiversity = count < 2 || maxSimpson <= 0
        ? 0
        : clampPercent(100 * (simpson / maxSimpson));

    const meanY = yValues.reduce((acc, value) => acc + value, 0) / count;
    const varianceY = yValues.reduce((acc, value) => acc + Math.pow(value - meanY, 2), 0) / count;
    const stdDevY = Math.sqrt(varianceY);
    const psychSafety = clampPercent(100 * (1 - Math.min(1, stdDevY / 50)));

    const scoreTotal = clampPercent(
        (balanceIndex * weights.balance_index)
        + (roleDiversity * weights.role_diversity)
        + (psychSafety * weights.psychological_safety_proxy)
    );

    const warnings = [];
    if (scoreTotal < thresholds.score_total_low) {
        warnings.push({
            warning_id: 'W_SCORE_TOTAL_LOW',
            severity: 'high',
            metric_key: 'score_total',
            message: '총합 점수가 낮습니다. 팀 구성 재설계가 필요합니다.',
            suggested_action: '분면/역할 편중을 함께 점검하고 최소 1개 축부터 보강하세요.',
        });
    }
    if (balanceIndex < thresholds.balance_low) {
        warnings.push({
            warning_id: 'W_BALANCE_LOW',
            severity: 'high',
            metric_key: 'balance_index',
            message: '분면 편중이 큽니다. 특정 유형에 인원이 몰려 있습니다.',
            suggested_action: '부족한 분면 유형을 1명 이상 보강하세요.',
        });
    }
    if (roleDiversity < thresholds.role_diversity_low) {
        warnings.push({
            warning_id: 'W_ROLE_DIVERSITY_LOW',
            severity: 'medium',
            metric_key: 'role_diversity',
            message: '역할 다양성이 낮아 단일 직군 의존 리스크가 있습니다.',
            suggested_action: '다른 직무/역할을 보강해 역할 다양성을 높이세요.',
        });
    }
    if (psychSafety < thresholds.psych_safety_low) {
        warnings.push({
            warning_id: 'W_PSYCH_SAFETY_LOW',
            severity: 'medium',
            metric_key: 'psychological_safety_proxy',
            message: '성향 분산이 커 협업 마찰 위험이 있습니다.',
            suggested_action: '의사소통 규칙과 협업 방식 정렬 세션을 수행하세요.',
        });
    }
    if (meanY > thresholds.avg_y_high) {
        warnings.push({
            warning_id: 'W_TRAIT_BIAS_HIGH',
            severity: 'medium',
            metric_key: 'avg_y',
            message: '진취 성향 편중이 높습니다.',
            suggested_action: '안정성 강점을 가진 역할을 보강해 리스크를 상쇄하세요.',
        });
    }
    if (meanY < thresholds.avg_y_low) {
        warnings.push({
            warning_id: 'W_TRAIT_BIAS_LOW',
            severity: 'medium',
            metric_key: 'avg_y',
            message: '보수 성향 편중이 높습니다.',
            suggested_action: '실험/탐색 성향 역할을 보강해 변화 대응력을 높이세요.',
        });
    }

    // 경고 발화 조건과 요약이 어긋나지 않도록 warnings에서 직접 파생 (push 순서 = 우선순위)
    const insightSummary = warnings
        .map((warning) => INSIGHT_SUMMARY_BY_WARNING_ID[warning.warning_id])
        .find(Boolean) ?? DEFAULT_INSIGHT_SUMMARY;

    return {
        scoreTotal,
        balanceIndex,
        roleDiversity,
        psychSafety,
        avgX: Math.round(sumX / count),
        avgY: Number(meanY.toFixed(2)),
        stdDevY: Number(stdDevY.toFixed(2)),
        warnings,
        insightSummary,
        quadrant,
    };
}
