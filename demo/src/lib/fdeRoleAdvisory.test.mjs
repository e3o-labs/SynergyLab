import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AXIS_LEVELS,
  FDE_ROLE_DEFINITIONS,
  buildFdeRoleAdvisory,
  classifyFdeProject,
} from './fdeRoleAdvisory.js';

test('classifies high-change exploratory work as Type E with FDE and research roles', () => {
  const classification = classifyFdeProject({
    requirementVolatility: 'High',
    customerTouchFrequency: 'Medium',
    operationalSensitivity: 'Low',
    technicalComplexity: 'Medium',
    aiAutomationPotential: 'High',
    deliveryPressure: 'High',
  });

  assert.equal(classification.primaryType, 'Type E');
  assert.equal(classification.secondaryType, 'Type A');
  assert.deepEqual(classification.requiredRoles, ['fde', 'research_exploration']);
  assert.ok(classification.recommendedSupportRoles.includes('specialist_implementation'));
  assert.equal(classification.confidence, 'medium');
});

test('classifies operationally sensitive maintenance as Type B with operations and QA roles', () => {
  const classification = classifyFdeProject({
    requirementVolatility: 'Medium',
    customerTouchFrequency: 'Medium',
    operationalSensitivity: 'High',
    technicalComplexity: 'Medium',
    aiAutomationPotential: 'Medium',
    deliveryPressure: 'Medium',
  });

  assert.equal(classification.primaryType, 'Type B');
  assert.equal(classification.secondaryType, 'Type F');
  assert.deepEqual(classification.requiredRoles, [
    'operations_stabilization',
    'specialist_implementation',
  ]);
  assert.ok(classification.recommendedSupportRoles.includes('qa_quality'));
});

test('builds advisory gaps from selected team member role signals', () => {
  const advisory = buildFdeRoleAdvisory({
    axes: {
      requirementVolatility: 'High',
      customerTouchFrequency: 'High',
      operationalSensitivity: 'Medium',
      technicalComplexity: 'Medium',
      aiAutomationPotential: 'High',
      deliveryPressure: 'High',
    },
    teamMembers: [
      { role_in_team: 'specialist_implementation' },
      { role_in_team: 'qa_quality' },
    ],
  });

  assert.equal(advisory.classification.primaryType, 'Type A');
  assert.deepEqual(advisory.coverage.missingRequiredRoles, ['fde']);
  assert.ok(advisory.coverage.coveredRoles.includes('specialist_implementation'));
  assert.ok(advisory.coverage.coveredRoles.includes('qa_quality'));
  assert.equal(advisory.guardrails.autoAssignmentAllowed, false);
});

test('normalizes invalid axis values to Medium and exposes UI metadata', () => {
  const classification = classifyFdeProject({
    requirementVolatility: 'unknown',
    customerTouchFrequency: '',
    operationalSensitivity: null,
    technicalComplexity: undefined,
    aiAutomationPotential: 'High',
    deliveryPressure: 'Low',
  });

  assert.deepEqual(AXIS_LEVELS, ['Low', 'Medium', 'High']);
  assert.equal(FDE_ROLE_DEFINITIONS.fde.label, 'FDE형');
  assert.equal(classification.axisValues.requirementVolatility, 'Medium');
  assert.equal(classification.axisValues.aiAutomationPotential, 'High');
});
