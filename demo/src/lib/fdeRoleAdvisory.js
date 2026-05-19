export const AXIS_LEVELS = ['Low', 'Medium', 'High'];

export const FDE_ROLE_DEFINITIONS = {
  fde: { label: 'FDE형', shortLabel: 'FDE' },
  specialist_implementation: { label: '전문 구현형', shortLabel: '구현' },
  platform_architecture: { label: '플랫폼/아키텍처형', shortLabel: '플랫폼' },
  operations_stabilization: { label: '운영 안정화형', shortLabel: '운영' },
  qa_quality: { label: 'QA/품질형', shortLabel: '품질' },
  research_exploration: { label: '연구/탐색형', shortLabel: '탐색' },
  management_coordination: { label: '관리/조율형', shortLabel: '조율' },
};

export const FDE_PROJECT_TYPE_DEFINITIONS = {
  'Type A': {
    label: '고변동 고객 맞춤형 SI 구축',
    requiredRoles: ['fde', 'specialist_implementation'],
    recommendedSupportRoles: ['management_coordination', 'qa_quality'],
    deferredRoles: ['platform_architecture', 'operations_stabilization'],
    riskNote: '고객 변경 흡수와 빠른 재정의가 구현팀에 직접 누적될 수 있습니다.',
  },
  'Type B': {
    label: '고안정성 운영/유지보수 중심',
    requiredRoles: ['operations_stabilization', 'specialist_implementation'],
    recommendedSupportRoles: ['qa_quality'],
    deferredRoles: ['fde', 'platform_architecture'],
    riskNote: '장애 예방, 변경 영향 분석, 운영 절차 정교화가 누락될 수 있습니다.',
  },
  'Type C': {
    label: '핵심 엔진/복잡 로직 개발',
    requiredRoles: ['specialist_implementation', 'platform_architecture'],
    recommendedSupportRoles: ['qa_quality'],
    deferredRoles: ['operations_stabilization', 'fde'],
    riskNote: '구조, 성능, 재사용성 검토가 늦으면 재작업 비용이 커질 수 있습니다.',
  },
  'Type D': {
    label: '플랫폼/공통화/DevOps 고도화',
    requiredRoles: ['platform_architecture', 'operations_stabilization'],
    recommendedSupportRoles: ['specialist_implementation'],
    deferredRoles: ['qa_quality', 'research_exploration'],
    riskNote: '공통 구조와 운영 표준화 없이 개별 구현이 누적될 수 있습니다.',
  },
  'Type E': {
    label: '현장 PoC/AI 탐색/신규 기획 검증',
    requiredRoles: ['fde', 'research_exploration'],
    recommendedSupportRoles: ['specialist_implementation'],
    deferredRoles: ['management_coordination', 'platform_architecture'],
    riskNote: '문제 정의와 실험 가설이 약하면 빠른 구현이 검증으로 이어지지 않을 수 있습니다.',
  },
  'Type F': {
    label: '규제/보안/정확도 민감',
    requiredRoles: ['specialist_implementation', 'operations_stabilization', 'qa_quality'],
    recommendedSupportRoles: ['platform_architecture'],
    deferredRoles: ['fde'],
    riskNote: '정확성, 절차, 증적, 리스크 통제가 부족하면 제품 claim 위험이 커집니다.',
  },
};

const TYPE_ORDER = ['Type A', 'Type B', 'Type C', 'Type D', 'Type E', 'Type F'];

const normalizeAxisLevel = (value) => (
  AXIS_LEVELS.includes(value) ? value : 'Medium'
);

const levelValue = (value) => {
  if (value === 'High') return 2;
  if (value === 'Medium') return 1;
  return 0;
};

export const normalizeFdeAxes = (axes = {}) => ({
  requirementVolatility: normalizeAxisLevel(axes.requirementVolatility),
  customerTouchFrequency: normalizeAxisLevel(axes.customerTouchFrequency),
  operationalSensitivity: normalizeAxisLevel(axes.operationalSensitivity),
  technicalComplexity: normalizeAxisLevel(axes.technicalComplexity),
  aiAutomationPotential: normalizeAxisLevel(axes.aiAutomationPotential),
  deliveryPressure: normalizeAxisLevel(axes.deliveryPressure),
});

const scoreType = (type, axes) => {
  const req = levelValue(axes.requirementVolatility);
  const customer = levelValue(axes.customerTouchFrequency);
  const ops = levelValue(axes.operationalSensitivity);
  const tech = levelValue(axes.technicalComplexity);
  const ai = levelValue(axes.aiAutomationPotential);
  const pressure = levelValue(axes.deliveryPressure);

  if (type === 'Type A') {
    return (req * 2) + (customer * 2) + (pressure * 2) + (tech === 1 ? 2 : 0) + (ops === 1 ? 1 : 0) + ai;
  }
  if (type === 'Type B') {
    return (ops * 3) + (req <= 1 ? 2 : 0) + (customer <= 1 ? 2 : 0) + (tech === 1 ? 1 : 0) + (pressure <= 1 ? 1 : 0);
  }
  if (type === 'Type C') {
    return (tech * 3) + (customer <= 1 ? 2 : 0) + (ops >= 1 ? 2 : 0) + (req <= 1 ? 1 : 0);
  }
  if (type === 'Type D') {
    return (tech * 2) + (ops * 2) + (ai * 2) + (customer === 0 ? 2 : 0) + (req === 1 ? 1 : 0);
  }
  if (type === 'Type E') {
    return (req * 2) + (ai * 2) + (pressure * 2) + (ops <= 1 ? 2 : 0) + (customer >= 1 ? 1 : 0);
  }
  return (ops * 2) + (tech * 2) + (customer >= 1 ? 1 : 0) + (req <= 1 ? 1 : 0) + (pressure === 1 ? 1 : 0);
};

const inferPrimaryType = (axes) => {
  if (
    axes.requirementVolatility === 'High' &&
    axes.customerTouchFrequency === 'High' &&
    axes.deliveryPressure === 'High'
  ) {
    return 'Type A';
  }
  if (
    axes.technicalComplexity === 'High' &&
    axes.operationalSensitivity === 'High' &&
    axes.aiAutomationPotential === 'High' &&
    axes.customerTouchFrequency === 'Low'
  ) {
    return 'Type D';
  }
  if (
    axes.requirementVolatility === 'High' &&
    axes.aiAutomationPotential === 'High' &&
    axes.deliveryPressure === 'High' &&
    axes.operationalSensitivity !== 'High'
  ) {
    return 'Type E';
  }
  if (
    axes.operationalSensitivity === 'High' &&
    axes.requirementVolatility !== 'High' &&
    axes.customerTouchFrequency !== 'High'
  ) {
    return axes.technicalComplexity === 'High' ? 'Type F' : 'Type B';
  }
  if (axes.technicalComplexity === 'High' && axes.customerTouchFrequency !== 'High') {
    return 'Type C';
  }
  return TYPE_ORDER
    .map((type) => ({ type, score: scoreType(type, axes) }))
    .sort((a, b) => b.score - a.score)[0].type;
};

const inferSecondaryType = (primaryType, axes) => {
  if (primaryType === 'Type B' && axes.operationalSensitivity === 'High') {
    return 'Type F';
  }
  if (primaryType === 'Type E' && axes.customerTouchFrequency !== 'Low') {
    return 'Type A';
  }
  if (primaryType === 'Type A' && axes.aiAutomationPotential === 'High') {
    return 'Type E';
  }

  const secondary = TYPE_ORDER
    .filter((type) => type !== primaryType)
    .map((type) => ({ type, score: scoreType(type, axes) }))
    .sort((a, b) => b.score - a.score)[0];

  return secondary?.type ?? null;
};

const inferConfidence = (primaryType, secondaryType, axes) => {
  if (!secondaryType) return 'low';
  const primaryScore = scoreType(primaryType, axes);
  const secondaryScore = scoreType(secondaryType, axes);
  const spread = primaryScore - secondaryScore;
  if (spread >= 4) return 'high';
  if (spread >= 1) return 'medium';
  return 'low';
};

export const classifyFdeProject = (axes = {}) => {
  const axisValues = normalizeFdeAxes(axes);
  const primaryType = inferPrimaryType(axisValues);
  const secondaryType = inferSecondaryType(primaryType, axisValues);
  const typeDefinition = FDE_PROJECT_TYPE_DEFINITIONS[primaryType];

  return {
    axisValues,
    primaryType,
    secondaryType,
    primaryTypeLabel: typeDefinition.label,
    secondaryTypeLabel: secondaryType ? FDE_PROJECT_TYPE_DEFINITIONS[secondaryType].label : '',
    requiredRoles: [...typeDefinition.requiredRoles],
    recommendedSupportRoles: [...typeDefinition.recommendedSupportRoles],
    deferredRoles: [...typeDefinition.deferredRoles],
    riskNote: typeDefinition.riskNote,
    confidence: inferConfidence(primaryType, secondaryType, axisValues),
  };
};

export const normalizeFdeRoleKey = (value) => {
  const normalized = String(value || '').trim().toLowerCase().replace(/\s+/g, '_').replace(/-/g, '_');
  if (FDE_ROLE_DEFINITIONS[normalized]) return normalized;
  if (normalized.includes('fde')) return 'fde';
  if (normalized.includes('qa') || normalized.includes('quality') || normalized.includes('test')) return 'qa_quality';
  if (normalized.includes('ops') || normalized.includes('operation') || normalized.includes('sre')) return 'operations_stabilization';
  if (normalized.includes('platform') || normalized.includes('architect') || normalized.includes('devops')) return 'platform_architecture';
  if (normalized.includes('research') || normalized.includes('exploration') || normalized.includes('poc')) return 'research_exploration';
  if (normalized.includes('manager') || normalized.includes('pm') || normalized.includes('coordination')) return 'management_coordination';
  if (normalized.includes('developer') || normalized.includes('engineer') || normalized.includes('frontend') || normalized.includes('backend') || normalized.includes('fullstack')) {
    return 'specialist_implementation';
  }
  return '';
};

export const buildFdeRoleCoverage = ({ classification, teamMembers = [] }) => {
  const roleCounts = teamMembers.reduce((acc, member) => {
    const roleKey = normalizeFdeRoleKey(member.role_in_team || member.role || member.profiles?.role);
    if (!roleKey) return acc;
    return {
      ...acc,
      [roleKey]: (acc[roleKey] || 0) + 1,
    };
  }, {});
  const coveredRoles = Object.keys(roleCounts);
  const missingRequiredRoles = classification.requiredRoles.filter((roleKey) => !roleCounts[roleKey]);
  const missingSupportRoles = classification.recommendedSupportRoles.filter((roleKey) => !roleCounts[roleKey]);

  return {
    roleCounts,
    coveredRoles,
    missingRequiredRoles,
    missingSupportRoles,
    hasRequiredRoleGap: missingRequiredRoles.length > 0,
  };
};

export const buildFdeRoleAdvisory = ({ axes = {}, teamMembers = [] } = {}) => {
  const classification = classifyFdeProject(axes);
  const coverage = buildFdeRoleCoverage({ classification, teamMembers });

  return {
    classification,
    coverage,
    guardrails: {
      autoAssignmentAllowed: false,
      matrixScoreSyncAllowed: false,
      participantFacingRoleLabelsAllowed: false,
      hrUseAllowed: false,
    },
  };
};
