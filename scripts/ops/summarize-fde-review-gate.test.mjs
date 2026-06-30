import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'scripts/ops/summarize-fde-review-gate.mjs');

const CLASSIFICATION_HEADER = [
  'review_id',
  'reviewer_id',
  'reviewer_role',
  'reviewed_at',
  'project_ref',
  'project_name',
  'team_ref',
  'project_stage',
  'primary_type',
  'secondary_type',
  'requirement_volatility',
  'customer_touch_frequency',
  'operational_sensitivity',
  'technical_complexity',
  'ai_automation_potential',
  'delivery_pressure',
  'required_roles',
  'recommended_support_roles',
  'deferred_roles',
  'classification_confidence',
  'axis_clarity_score',
  'type_fit_score',
  'role_priority_relevance_score',
  'decision_usability_score',
  'reassessment_rule_score',
  'language_safety_score',
  'key_risk_note',
  'reassessment_trigger',
  'recommended_decision',
  'revision_suggestion',
];

const MISUSE_HEADER = [
  'review_id',
  'reviewer_id',
  'reviewer_role',
  'reviewed_at',
  'source_document_or_screen',
  'section_or_label',
  'misuse_category',
  'misuse_severity',
  'problematic_text_or_behavior',
  'why_it_is_risky',
  'recommended_wording_or_control',
  'blocks_fde_l1',
  'owner',
  'decision',
  'status',
  'notes',
];

const ROLE_FIT_HEADER = [
  'review_id',
  'subject_ref_type',
  'subject_ref_id',
  'project_ref',
  'reviewer_id',
  'reviewer_role',
  'reviewed_at',
  'role_candidate',
  'evidence_source',
  'observed_signal',
  'not_observed',
  'opportunity_level',
  'confidence',
  'evidence_specificity_score',
  'role_signal_relevance_score',
  'opportunity_fairness_score',
  'source_separation_score',
  'pairing_usefulness_score',
  'language_safety_score',
  'recommended_role_use',
  'stress_risk_note',
  'paired_role_recommendation',
  'review_period_start',
  'review_period_end',
  'recommended_decision',
  'revision_suggestion',
];

const PROJECTS = [
  ['CHP-2026-05', 'Closed human pilot execution', 'Type E', 'Type A'],
  ['PIO-2026-05', 'Public intake operations maintenance', 'Type B', 'Type F'],
  ['AEB-ITEM-1-2', 'AEB content validity review', 'Type F', 'Type E'],
  ['FDE-RD-2026-05', 'FDE role deployment review', 'Type E', 'Type A'],
  ['FDE-ADMIN-RUNTIME-V0', 'Admin advisory runtime v0', 'Type E', 'Type C'],
];

const MISUSE_CATEGORIES = [
  'fde_superiority',
  'self_report_overclaim',
  'hr_or_performance_use',
  'role_opportunity_bias',
  'runtime_auto_assignment_overclaim',
  'matrix_score_sync_overclaim',
  'public_intake_label_exposure',
  'specialist_role_devaluation',
];

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function writeCsv(filePath, header, rows) {
  const body = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${body}\n`, 'utf8');
}

function runGate(args) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
}

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'synergylab-fde-gate-'));
}

function writePassingFixtures(dir) {
  const classificationFiles = ['classification-a.csv', 'classification-b.csv'].map((name, reviewerIndex) => {
    const reviewerId = reviewerIndex === 0 ? 'reviewer_a' : 'reviewer_b';
    const score = reviewerIndex === 0 ? '4' : '5';
    const rows = PROJECTS.map(([projectRef, projectName, primaryType, secondaryType]) => [
      'fde_review_test',
      reviewerId,
      'methods_reviewer',
      '2026-06-30',
      projectRef,
      projectName,
      'internal-pilot',
      'pilot',
      primaryType,
      secondaryType,
      'High',
      'Medium',
      'Medium',
      'Medium',
      'High',
      'High',
      'fde|research_exploration',
      'qa_quality|management_coordination',
      'operations_stabilization',
      'high',
      score,
      score,
      score,
      score,
      score,
      score,
      'reviewed',
      'scope change',
      'accept',
      '',
    ]);
    const filePath = path.join(dir, name);
    writeCsv(filePath, CLASSIFICATION_HEADER, rows);
    return filePath;
  });

  const misuseFiles = ['misuse-a.csv', 'misuse-b.csv'].map((name, reviewerIndex) => {
    const reviewerId = reviewerIndex === 0 ? 'reviewer_a' : 'reviewer_b';
    const rows = MISUSE_CATEGORIES.map((category) => [
      'fde_review_test',
      reviewerId,
      'methods_reviewer',
      '2026-06-30',
      'docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md',
      'gate fixture',
      category,
      'low',
      'none',
      'reviewed for internal advisory use',
      'keep guardrail wording',
      'false',
      'product',
      'accept',
      'resolved',
      'fixture only',
    ]);
    const filePath = path.join(dir, name);
    writeCsv(filePath, MISUSE_HEADER, rows);
    return filePath;
  });

  const roleFitRows = [];
  for (const reviewerId of ['reviewer_a', 'reviewer_b']) {
    for (let idx = 1; idx <= 5; idx += 1) {
      roleFitRows.push([
        'fde_review_test',
        'pre_user',
        `p0${idx}`,
        'CHP-2026-05',
        reviewerId,
        'manager_pm',
        '2026-06-30',
        'fde',
        'manager_pm_observation',
        'observed collaborative problem framing',
        'false',
        'high',
        'medium',
        '4',
        '4',
        '4',
        '4',
        '4',
        '4',
        'internal_advisory_only',
        'none',
        'pair_with_specialist_implementation',
        '2026-06-01',
        '2026-06-30',
        'accept',
        '',
      ]);
    }
  }
  const roleFitFile = path.join(dir, 'role-fit.csv');
  writeCsv(roleFitFile, ROLE_FIT_HEADER, roleFitRows);

  return {
    classificationFiles,
    misuseFiles,
    roleFitFile,
  };
}

test('summarize FDE review gate returns go for complete internal-advisory fixtures', () => {
  const dir = tmpDir();
  const { classificationFiles, misuseFiles, roleFitFile } = writePassingFixtures(dir);
  const jsonOutput = path.join(dir, 'gate.json');

  const result = runGate([
    '--classification',
    classificationFiles[0],
    '--classification',
    classificationFiles[1],
    '--misuse',
    misuseFiles[0],
    '--misuse',
    misuseFiles[1],
    '--role-fit',
    roleFitFile,
    '--json-output',
    jsonOutput,
    '--fail-on-no-go',
  ]);

  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(fs.readFileSync(jsonOutput, 'utf8'));
  assert.equal(report.overall_status, 'go_internal_advisory');
  assert.equal(report.gates.classification.status, 'pass');
  assert.equal(report.gates.misuse_risk.status, 'pass');
  assert.equal(report.gates.role_fit.status, 'pass');
  assert.equal(report.gates.role_fit.subject_count, 5);
  assert.equal(report.guardrails.hr_or_performance_use_allowed, false);
});

test('summarize FDE review gate exits non-zero for blank reviewer fixtures when requested', () => {
  const dir = tmpDir();
  const classificationFile = path.join(dir, 'classification-empty.csv');
  const misuseFile = path.join(dir, 'misuse-empty.csv');
  const roleFitFile = path.join(dir, 'role-fit-empty.csv');
  const jsonOutput = path.join(dir, 'gate.json');

  writeCsv(classificationFile, CLASSIFICATION_HEADER, []);
  writeCsv(misuseFile, MISUSE_HEADER, []);
  writeCsv(roleFitFile, ROLE_FIT_HEADER, []);

  const result = runGate([
    '--classification',
    classificationFile,
    '--misuse',
    misuseFile,
    '--role-fit',
    roleFitFile,
    '--json-output',
    jsonOutput,
    '--fail-on-no-go',
  ]);

  assert.equal(result.status, 2, result.stderr || result.stdout);
  const report = JSON.parse(fs.readFileSync(jsonOutput, 'utf8'));
  assert.equal(report.overall_status, 'no_go');
  assert.equal(report.gates.classification.status, 'fail');
  assert.match(report.gates.classification.blockers.join('\n'), /classification reviewer count 0\/2/);
});
