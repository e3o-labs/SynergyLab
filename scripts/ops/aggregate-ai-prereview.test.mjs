import test from 'node:test';
import assert from 'node:assert/strict';

import {
  validateRows,
  classifyCandidate,
  buildCandidateSummary,
} from './aggregate-ai-prereview.mjs';

function makeRow(overrides = {}) {
  return {
    candidate_key: 'item_01',
    reviewer_id: 'ai_product_pm_kr',
    reviewer_type: 'ai_synthetic',
    reviewer_role: 'product_pm',
    persona_source: 'nvidia/Nemotron-Personas-Korea',
    persona_filter_note: 'note',
    model_name: 'claude-fable-5',
    prompt_version: 'aeb-ai-reviewer-protocol-v1',
    construct_relevance_score: 4,
    clarity_score: 4,
    neutrality_score: 4,
    role_generality_score: 4,
    social_desirability_risk: 'low',
    team_context_relevance_score: 4,
    korean_wording_clarity_score: 4,
    review_comment: 'ok',
    recommended_decision: 'accept',
    revision_suggestion: '',
    evidence_limitation: 'AI synthetic pre-review only; human review required',
    ...overrides,
  };
}

function fivePanelRows(overridesList = []) {
  const roles = ['product_pm', 'field_leader', 'engineering_lead', 'hrd_people', 'external_methods'];
  return roles.map((role, idx) => makeRow({
    reviewer_id: `ai_${role}`,
    reviewer_role: role,
    ...(overridesList[idx] || {}),
  }));
}

test('validateRows passes for a complete 5-review candidate', () => {
  const rows = fivePanelRows();
  assert.deepEqual(validateRows(rows, ['item_01']), []);
});

test('validateRows flags out-of-range scores, bad enums, missing coverage', () => {
  const rows = [
    makeRow({ construct_relevance_score: 6 }),
    makeRow({ social_desirability_risk: 'severe' }),
    makeRow({ recommended_decision: 'approve' }),
    makeRow({ evidence_limitation: '' }),
  ];
  const errors = validateRows(rows, ['item_01', 'item_02']);
  assert.ok(errors.some((e) => e.includes('out of range')));
  assert.ok(errors.some((e) => e.includes('social_desirability_risk')));
  assert.ok(errors.some((e) => e.includes('recommended_decision')));
  assert.ok(errors.some((e) => e.includes('evidence_limitation')));
  assert.ok(errors.some((e) => e.includes('item_01: only 4')));
  assert.ok(errors.some((e) => e.includes('item_02: only 0')));
});

test('classifyCandidate: high risk wins over everything', () => {
  const rows = fivePanelRows([{ social_desirability_risk: 'high' }]);
  assert.equal(classifyCandidate(rows), 'ai_pre_review_high_risk');
  const rejected = fivePanelRows([{ recommended_decision: 'reject' }]);
  assert.equal(classifyCandidate(rejected), 'ai_pre_review_high_risk');
});

test('classifyCandidate: disagreement or needs_more_review routes to human review', () => {
  const needsMore = fivePanelRows([{ recommended_decision: 'needs_more_review' }]);
  assert.equal(classifyCandidate(needsMore), 'ai_pre_review_needs_human_review');
  // critical score range >= 2 (5 vs 3)
  const split = fivePanelRows([
    { construct_relevance_score: 5 },
    { construct_relevance_score: 3, recommended_decision: 'revise' },
  ]);
  assert.equal(classifyCandidate(split), 'ai_pre_review_needs_human_review');
});

test('classifyCandidate: majority revise or low mean routes to revise_first', () => {
  const rows = fivePanelRows([
    { recommended_decision: 'revise' },
    { recommended_decision: 'revise' },
    { recommended_decision: 'revise' },
  ]);
  assert.equal(classifyCandidate(rows), 'ai_pre_review_revise_first');
});

test('classifyCandidate: clean panel is low risk', () => {
  const rows = fivePanelRows([
    { construct_relevance_score: 5, clarity_score: 5 },
    { neutrality_score: 5 },
  ]);
  assert.equal(classifyCandidate(rows), 'ai_pre_review_low_risk');
});

test('buildCandidateSummary aggregates means, decisions, and suggestions', () => {
  const rows = [
    ...fivePanelRows([
      { recommended_decision: 'revise', revision_suggestion: '문구 수정 제안' },
    ]),
    ...fivePanelRows().map((r) => ({ ...r, candidate_key: 'item_02', construct_relevance_score: 5 })),
  ];
  const summary = buildCandidateSummary(rows);
  assert.equal(summary.length, 2);
  // ascending by overall mean: item_01 (all 4s) first
  assert.equal(summary[0].candidate_key, 'item_01');
  assert.equal(summary[0].review_count, 5);
  assert.equal(summary[0].decisions.revise, 1);
  assert.equal(summary[0].revision_suggestions.length, 1);
  assert.ok(summary[1].overall_mean > summary[0].overall_mean);
});
