#!/usr/bin/env node

// AEB AI synthetic pre-review 집계기
// (스펙: docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md §8-§10)
// reviewer별 JSON 출력을 검증하고 JSONL/CSV/summary markdown으로 변환한다.
// 이 결과는 AI-assisted pre-review이며 human content validity evidence를 대체하지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NUMERIC_FIELDS = [
  'construct_relevance_score',
  'clarity_score',
  'neutrality_score',
  'role_generality_score',
  'team_context_relevance_score',
  'korean_wording_clarity_score',
];
const CRITICAL_FIELDS = [
  'construct_relevance_score',
  'neutrality_score',
  'team_context_relevance_score',
];
const RISK_VALUES = ['low', 'medium', 'high'];
const DECISION_VALUES = ['accept', 'revise', 'reject', 'needs_more_review'];
const CSV_COLUMNS = [
  'candidate_key', 'reviewer_id', 'reviewer_type', 'reviewer_role', 'persona_source',
  'persona_filter_note', 'model_name', 'prompt_version', 'reviewed_at',
  'construct_relevance_score', 'clarity_score', 'neutrality_score', 'role_generality_score',
  'social_desirability_risk', 'team_context_relevance_score', 'korean_wording_clarity_score',
  'review_comment', 'recommended_decision', 'revision_suggestion', 'evidence_limitation',
];
const MIN_REVIEWS_PER_CANDIDATE = 5;

function usage() {
  console.error(
    [
      'Usage:',
      '  node scripts/ops/aggregate-ai-prereview.mjs \\',
      '    --input <reviewer-output.json> [--input <reviewer-output.json> ...] \\',
      '    --items <item-bank-items.json> --output-prefix <path-prefix>',
      '',
      'Writes <prefix>.jsonl, <prefix>.csv, <prefix>-summary.md',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const args = { inputs: [], items: null, outputPrefix: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--input') {
      if (argv[i + 1]) args.inputs.push(argv[i + 1]);
      i += 1;
      continue;
    }
    if (token === '--items') {
      args.items = argv[i + 1] || null;
      i += 1;
      continue;
    }
    if (token === '--output-prefix') {
      args.outputPrefix = argv[i + 1] || null;
      i += 1;
      continue;
    }
    if (token === '--help' || token === '-h') {
      usage();
      process.exit(0);
    }
  }
  return args;
}

export function validateRows(rows, expectedCandidateKeys) {
  const errors = [];
  for (const [idx, row] of rows.entries()) {
    const ref = `${row?.reviewer_id ?? 'unknown'}#${row?.candidate_key ?? idx}`;
    for (const field of NUMERIC_FIELDS) {
      const value = row?.[field];
      if (!Number.isInteger(value) || value < 1 || value > 5) {
        errors.push(`${ref}: ${field} out of range (${value})`);
      }
    }
    if (!RISK_VALUES.includes(row?.social_desirability_risk)) {
      errors.push(`${ref}: invalid social_desirability_risk (${row?.social_desirability_risk})`);
    }
    if (!DECISION_VALUES.includes(row?.recommended_decision)) {
      errors.push(`${ref}: invalid recommended_decision (${row?.recommended_decision})`);
    }
    if (!row?.evidence_limitation) {
      errors.push(`${ref}: missing evidence_limitation`);
    }
    if (!row?.model_name || !row?.prompt_version) {
      errors.push(`${ref}: missing model_name/prompt_version`);
    }
  }
  const byCandidate = new Map();
  for (const row of rows) {
    const key = row?.candidate_key;
    byCandidate.set(key, (byCandidate.get(key) || 0) + 1);
  }
  for (const key of expectedCandidateKeys) {
    const count = byCandidate.get(key) || 0;
    if (count < MIN_REVIEWS_PER_CANDIDATE) {
      errors.push(`${key}: only ${count} synthetic reviews (< ${MIN_REVIEWS_PER_CANDIDATE})`);
    }
  }
  for (const key of byCandidate.keys()) {
    if (!expectedCandidateKeys.includes(key)) {
      errors.push(`unexpected candidate_key in reviews: ${key}`);
    }
  }
  return errors;
}

// 프로토콜 §10의 후보 상태 분류 (우선순위: high_risk > needs_human_review > revise_first > low_risk)
export function classifyCandidate(rows) {
  const risks = rows.map((r) => r.social_desirability_risk);
  const decisions = rows.map((r) => r.recommended_decision);
  const meanOf = (field) => rows.reduce((acc, r) => acc + r[field], 0) / rows.length;
  const overallMean = NUMERIC_FIELDS.reduce((acc, f) => acc + meanOf(f), 0) / NUMERIC_FIELDS.length;
  const criticalRange = Math.max(...CRITICAL_FIELDS.map((f) => {
    const values = rows.map((r) => r[f]);
    return Math.max(...values) - Math.min(...values);
  }));
  const distinctDecisions = new Set(decisions);

  if (risks.includes('high') || decisions.includes('reject')) {
    return 'ai_pre_review_high_risk';
  }
  if (decisions.includes('needs_more_review') || criticalRange >= 2 || distinctDecisions.size >= 3) {
    return 'ai_pre_review_needs_human_review';
  }
  const reviseCount = decisions.filter((d) => d === 'revise').length;
  if (reviseCount >= Math.ceil(rows.length / 2) || overallMean < 4.0) {
    return 'ai_pre_review_revise_first';
  }
  return 'ai_pre_review_low_risk';
}

export function buildCandidateSummary(rows) {
  const byCandidate = new Map();
  for (const row of rows) {
    if (!byCandidate.has(row.candidate_key)) byCandidate.set(row.candidate_key, []);
    byCandidate.get(row.candidate_key).push(row);
  }
  const summary = [];
  for (const [key, candidateRows] of byCandidate.entries()) {
    const meanOf = (field) => Number(
      (candidateRows.reduce((acc, r) => acc + r[field], 0) / candidateRows.length).toFixed(2)
    );
    const means = Object.fromEntries(NUMERIC_FIELDS.map((f) => [f, meanOf(f)]));
    const overallMean = Number(
      (NUMERIC_FIELDS.reduce((acc, f) => acc + means[f], 0) / NUMERIC_FIELDS.length).toFixed(2)
    );
    const decisions = {};
    for (const d of DECISION_VALUES) {
      decisions[d] = candidateRows.filter((r) => r.recommended_decision === d).length;
    }
    const highRiskCount = candidateRows.filter((r) => r.social_desirability_risk === 'high').length;
    const mediumRiskCount = candidateRows.filter((r) => r.social_desirability_risk === 'medium').length;
    summary.push({
      candidate_key: key,
      review_count: candidateRows.length,
      overall_mean: overallMean,
      means,
      decisions,
      high_risk_count: highRiskCount,
      medium_risk_count: mediumRiskCount,
      classification: classifyCandidate(candidateRows),
      revision_suggestions: candidateRows
        .filter((r) => r.revision_suggestion && r.revision_suggestion.trim())
        .map((r) => `${r.reviewer_id}: ${r.revision_suggestion.trim()}`),
    });
  }
  summary.sort((a, b) => a.overall_mean - b.overall_mean);
  return summary;
}

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildSummaryMarkdown({ rows, candidateSummary, generatedAt }) {
  const roleCounts = {};
  for (const row of rows) {
    roleCounts[row.reviewer_role] = (roleCounts[row.reviewer_role] || 0) + 1;
  }
  const byClass = {};
  for (const entry of candidateSummary) {
    byClass[entry.classification] = byClass[entry.classification] || [];
    byClass[entry.classification].push(entry.candidate_key);
  }
  const highAttention = candidateSummary.filter(
    (e) => e.classification === 'ai_pre_review_high_risk' || e.classification === 'ai_pre_review_needs_human_review'
  );

  const lines = [];
  lines.push('# Algorithm Evidence AI Pre-Review Summary (v1.2 item bank)');
  lines.push('');
  lines.push(`- Generated at: ${generatedAt}`);
  lines.push('- Protocol: `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md` (prompt_version `aeb-ai-reviewer-protocol-v1`)');
  lines.push('- Persona source: `nvidia/Nemotron-Personas-Korea` (CC-BY-4.0, https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea)');
  lines.push('- Model: `claude-fable-5`');
  lines.push('');
  lines.push('**Evidence limitation**: 이 결과는 AI synthetic pre-review이며 human content validity evidence를 대체하지 않는다. accepted item 확정, 운영 설문 반영, 개인 평가 목적으로 사용할 수 없다. 분류 상태는 human review 우선순위 안내용이다.');
  lines.push('');
  lines.push('## Reviewer role coverage');
  lines.push('');
  lines.push('| Reviewer role | Review count |');
  lines.push('| --- | --- |');
  for (const [role, count] of Object.entries(roleCounts)) {
    lines.push(`| ${role} | ${count} |`);
  }
  lines.push('');
  lines.push('## Candidate classification');
  lines.push('');
  for (const state of ['ai_pre_review_high_risk', 'ai_pre_review_needs_human_review', 'ai_pre_review_revise_first', 'ai_pre_review_low_risk']) {
    const keys = byClass[state] || [];
    lines.push(`- \`${state}\` (${keys.length}): ${keys.join(', ') || '-'}`);
  }
  lines.push('');
  lines.push('## Candidate scores (mean of 6 numeric dimensions, ascending)');
  lines.push('');
  lines.push('| Candidate | Overall mean | Construct | Neutrality | Team context | Risk (high/med) | Decisions (a/r/j/n) | Classification |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const e of candidateSummary) {
    const d = e.decisions;
    lines.push(
      `| \`${e.candidate_key}\` | ${e.overall_mean} | ${e.means.construct_relevance_score} | ${e.means.neutrality_score} | ${e.means.team_context_relevance_score} | ${e.high_risk_count}/${e.medium_risk_count} | ${d.accept}/${d.revise}/${d.reject}/${d.needs_more_review} | ${e.classification.replace('ai_pre_review_', '')} |`
    );
  }
  lines.push('');
  lines.push('## High-attention items for human review');
  lines.push('');
  if (highAttention.length === 0) {
    lines.push('- 없음');
  }
  for (const e of highAttention) {
    lines.push(`### \`${e.candidate_key}\` (${e.classification.replace('ai_pre_review_', '')})`);
    if (e.revision_suggestions.length) {
      for (const s of e.revision_suggestions) {
        lines.push(`- ${s}`);
      }
    } else {
      lines.push('- reviewer 제안 없음 (점수/판정 불일치로 분류됨)');
    }
    lines.push('');
  }
  lines.push('## Repeated revision themes');
  lines.push('');
  const revisedCandidates = candidateSummary.filter((e) => e.revision_suggestions.length >= 2);
  if (revisedCandidates.length === 0) {
    lines.push('- 2개 이상 reviewer가 수정을 제안한 후보 없음');
  }
  for (const e of revisedCandidates) {
    lines.push(`- \`${e.candidate_key}\`: ${e.revision_suggestions.length}명이 수정 제안`);
  }
  lines.push('');
  lines.push('## Next steps');
  lines.push('');
  lines.push('1. high-attention item을 human review packet(`docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`)에 우선 항목으로 반영');
  lines.push('2. human reviewer 2인의 독립 채점은 전 문항 대상 유지 (AI 분류는 우선순위 참고로만 사용)');
  lines.push('3. AI 결과만으로 accepted item bank를 만들지 않는다');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.inputs.length === 0 || !args.items || !args.outputPrefix) {
    usage();
    process.exit(1);
  }

  const items = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), args.items), 'utf8'));
  const expectedKeys = items.map((item) => item.candidate_key);

  const generatedAt = new Date().toISOString();
  const rows = [];
  for (const inputPath of args.inputs) {
    const abs = path.resolve(process.cwd(), inputPath);
    if (!fs.existsSync(abs)) {
      console.error(`Input not found: ${abs}`);
      process.exit(1);
    }
    const parsed = JSON.parse(fs.readFileSync(abs, 'utf8'));
    if (!Array.isArray(parsed)) {
      console.error(`Input is not a JSON array: ${abs}`);
      process.exit(1);
    }
    for (const row of parsed) {
      rows.push({ ...row, reviewed_at: row.reviewed_at || generatedAt });
    }
  }

  const errors = validateRows(rows, expectedKeys);
  if (errors.length > 0) {
    console.error('Validation failed:');
    for (const error of errors) console.error(`- ${error}`);
    process.exit(2);
  }

  const candidateSummary = buildCandidateSummary(rows);

  const prefix = path.resolve(process.cwd(), args.outputPrefix);
  fs.mkdirSync(path.dirname(prefix), { recursive: true });

  const jsonlPath = `${prefix}.jsonl`;
  fs.writeFileSync(jsonlPath, `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`, 'utf8');

  const csvPath = `${prefix}.csv`;
  const csvLines = [CSV_COLUMNS.join(',')];
  for (const row of rows) {
    csvLines.push(CSV_COLUMNS.map((col) => csvEscape(row[col])).join(','));
  }
  fs.writeFileSync(csvPath, `${csvLines.join('\n')}\n`, 'utf8');

  const summaryPath = `${prefix}-summary.md`;
  fs.writeFileSync(summaryPath, buildSummaryMarkdown({ rows, candidateSummary, generatedAt }), 'utf8');

  console.log('AI pre-review aggregation complete.');
  console.log(`- reviews: ${rows.length} (${args.inputs.length} reviewers x ${expectedKeys.length} items expected)`);
  console.log(`- jsonl: ${jsonlPath}`);
  console.log(`- csv: ${csvPath}`);
  console.log(`- summary: ${summaryPath}`);
  const classCounts = {};
  for (const e of candidateSummary) {
    classCounts[e.classification] = (classCounts[e.classification] || 0) + 1;
  }
  console.log(`- classification: ${JSON.stringify(classCounts)}`);
}

const isDirectRun = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main();
}
