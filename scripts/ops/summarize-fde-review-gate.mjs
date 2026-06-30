#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_CLASSIFICATION_FILES = [
  'docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv',
  'docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv',
];
const DEFAULT_MISUSE_FILES = [
  'docs/reviews/fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv',
  'docs/reviews/fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv',
];
const DEFAULT_ROLE_FIT_FILE = 'docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv';

const CLASSIFICATION_SCORE_FIELDS = [
  'axis_clarity_score',
  'type_fit_score',
  'role_priority_relevance_score',
  'decision_usability_score',
  'reassessment_rule_score',
  'language_safety_score',
];

const ROLE_FIT_SCORE_FIELDS = [
  'evidence_specificity_score',
  'role_signal_relevance_score',
  'opportunity_fairness_score',
  'source_separation_score',
  'pairing_usefulness_score',
  'language_safety_score',
];

const REQUIRED_MISUSE_CATEGORIES = [
  'fde_superiority',
  'self_report_overclaim',
  'hr_or_performance_use',
  'role_opportunity_bias',
  'runtime_auto_assignment_overclaim',
  'matrix_score_sync_overclaim',
  'public_intake_label_exposure',
  'specialist_role_devaluation',
];

function usage() {
  console.error([
    'Usage:',
    '  node scripts/ops/summarize-fde-review-gate.mjs [options]',
    '',
    'Options:',
    '  --classification <csv>       Repeatable. Defaults to reviewer A/B working copies.',
    '  --misuse <csv>               Repeatable. Defaults to reviewer A/B misuse-risk working copies.',
    '  --role-fit <csv>             Defaults to closed-human-pilot role-fit observation working copy.',
    '  --output <markdown>          Write a markdown gate report.',
    '  --json-output <json>         Write the raw gate payload.',
    '  --min-reviewers <number>     Default: 2.',
    '  --min-projects <number>      Default: 5.',
    '  --min-role-fit-subjects <n>  Default: 5.',
    '  --fail-on-no-go              Exit non-zero when the overall gate is no_go.',
  ].join('\n'));
}

function parseArgs(argv) {
  const args = {
    classification: [],
    misuse: [],
    roleFit: DEFAULT_ROLE_FIT_FILE,
    output: null,
    jsonOutput: null,
    minReviewers: 2,
    minProjects: 5,
    minRoleFitSubjects: 5,
    failOnNoGo: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--classification') {
      args.classification.push(argv[i + 1] || '');
      i += 1;
      continue;
    }
    if (token === '--misuse') {
      args.misuse.push(argv[i + 1] || '');
      i += 1;
      continue;
    }
    if (token === '--role-fit') {
      args.roleFit = argv[i + 1] || '';
      i += 1;
      continue;
    }
    if (token === '--output') {
      args.output = argv[i + 1] || null;
      i += 1;
      continue;
    }
    if (token === '--json-output') {
      args.jsonOutput = argv[i + 1] || null;
      i += 1;
      continue;
    }
    if (token === '--min-reviewers') {
      args.minReviewers = positiveInt(argv[i + 1], args.minReviewers);
      i += 1;
      continue;
    }
    if (token === '--min-projects') {
      args.minProjects = positiveInt(argv[i + 1], args.minProjects);
      i += 1;
      continue;
    }
    if (token === '--min-role-fit-subjects') {
      args.minRoleFitSubjects = positiveInt(argv[i + 1], args.minRoleFitSubjects);
      i += 1;
      continue;
    }
    if (token === '--fail-on-no-go') {
      args.failOnNoGo = true;
      continue;
    }
    if (token === '--help' || token === '-h') {
      usage();
      process.exit(0);
    }
  }

  if (args.classification.length === 0) args.classification = DEFAULT_CLASSIFICATION_FILES;
  if (args.misuse.length === 0) args.misuse = DEFAULT_MISUSE_FILES;
  return args;
}

function positiveInt(value, fallback) {
  const numeric = Number(value);
  if (Number.isInteger(numeric) && numeric > 0) return numeric;
  return fallback;
}

function parseCsv(raw) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = '';
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i];
    const next = raw[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        field += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      pushField();
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') i += 1;
      pushRow();
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) pushRow();
  if (rows.length === 0) return [];

  const headers = rows[0].map((header) => header.replace(/^\uFEFF/, '').trim());
  return rows.slice(1)
    .filter((values) => values.some((value) => isFilled(value)))
    .map((values) => {
      const record = {};
      headers.forEach((header, index) => {
        record[header] = (values[index] || '').trim();
      });
      return record;
    });
}

function readCsvRecords(filePath, cwd) {
  const absolutePath = path.resolve(cwd, filePath);
  if (!fs.existsSync(absolutePath)) {
    return { filePath, absolutePath, records: [], error: 'file_not_found' };
  }

  const raw = fs.readFileSync(absolutePath, 'utf8');
  const records = parseCsv(raw).map((record) => ({
    ...record,
    _source_file: filePath,
  }));
  return { filePath, absolutePath, records, error: null };
}

function isFilled(value) {
  return String(value ?? '').trim().length > 0;
}

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

function parseBool(value) {
  const normalized = normalize(value);
  if (['true', 'yes', 'y', '1'].includes(normalized)) return true;
  if (['false', 'no', 'n', '0'].includes(normalized)) return false;
  return null;
}

function parseScore(value) {
  const score = Number(value);
  if (!Number.isFinite(score)) return null;
  return score;
}

function average(values) {
  const valid = values.filter((value) => typeof value === 'number' && Number.isFinite(value));
  if (valid.length === 0) return null;
  return Number((valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(2));
}

function groupBy(records, keyFn) {
  const grouped = new Map();
  for (const record of records) {
    const key = keyFn(record);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(record);
  }
  return grouped;
}

function uniqueFilled(records, field) {
  return [...new Set(records.map((record) => record[field]).filter(isFilled))];
}

function classificationComplete(row) {
  const required = [
    'reviewer_id',
    'reviewed_at',
    'project_ref',
    'primary_type',
    'secondary_type',
    'classification_confidence',
    'required_roles',
    'recommended_support_roles',
    'recommended_decision',
  ];
  return required.every((field) => isFilled(row[field]))
    && CLASSIFICATION_SCORE_FIELDS.every((field) => parseScore(row[field]) !== null);
}

function evaluateClassification(records, args) {
  const rows = records.filter((row) => isFilled(row.project_ref));
  const completeRows = rows.filter(classificationComplete);
  const reviewerIds = uniqueFilled(completeRows, 'reviewer_id');
  const projectRefs = uniqueFilled(completeRows, 'project_ref');
  const blockers = [];
  const warnings = [];

  if (reviewerIds.length < args.minReviewers) {
    blockers.push(`classification reviewer count ${reviewerIds.length}/${args.minReviewers}`);
  }
  if (projectRefs.length < args.minProjects) {
    blockers.push(`classified project count ${projectRefs.length}/${args.minProjects}`);
  }
  if (rows.length > 0 && completeRows.length < rows.length) {
    blockers.push(`classification complete rows ${completeRows.length}/${rows.length}`);
  }

  const byProject = groupBy(completeRows, (row) => row.project_ref);
  const disagreementProjects = [];
  const underReviewedProjects = [];
  const scoreSpreadFindings = [];

  for (const [projectRef, projectRows] of byProject.entries()) {
    const projectReviewers = uniqueFilled(projectRows, 'reviewer_id');
    if (projectReviewers.length < args.minReviewers) {
      underReviewedProjects.push(projectRef);
    }

    const primaryCounts = groupBy(projectRows, (row) => row.primary_type);
    if (primaryCounts.size > 1) {
      disagreementProjects.push(projectRef);
    }

    for (const field of CLASSIFICATION_SCORE_FIELDS) {
      const scores = projectRows.map((row) => parseScore(row[field])).filter((score) => score !== null);
      if (scores.length >= 2 && Math.max(...scores) - Math.min(...scores) >= 2) {
        scoreSpreadFindings.push(`${projectRef}:${field}`);
      }
    }
  }

  if (underReviewedProjects.length > 0) {
    blockers.push(`projects missing ${args.minReviewers}+ reviews: ${underReviewedProjects.join(', ')}`);
  }
  if (disagreementProjects.length > 0) {
    blockers.push(`primary Type A-F disagreement: ${disagreementProjects.join(', ')}`);
  }
  if (scoreSpreadFindings.length > 0) {
    blockers.push(`critical score spread >=2: ${scoreSpreadFindings.join(', ')}`);
  }

  const allScores = completeRows.flatMap((row) => CLASSIFICATION_SCORE_FIELDS.map((field) => parseScore(row[field])));
  const lowScoreFindings = completeRows.flatMap((row) => CLASSIFICATION_SCORE_FIELDS
    .filter((field) => {
      const score = parseScore(row[field]);
      return score !== null && score <= 3;
    })
    .map((field) => `${row.project_ref}:${field}=${row[field]}`));

  if (lowScoreFindings.length > 0) {
    blockers.push(`critical score <=3: ${lowScoreFindings.join(', ')}`);
  }

  const avgScore = average(allScores);
  if (avgScore !== null && avgScore < 4) {
    blockers.push(`classification critical score average ${avgScore}/5`);
  }

  const hardDecisionRows = completeRows.filter((row) => ['reject', 'needs_more_review'].includes(normalize(row.recommended_decision)));
  if (hardDecisionRows.length > 0) {
    blockers.push(`classification rows marked reject/needs_more_review: ${hardDecisionRows.map((row) => row.project_ref).join(', ')}`);
  }

  const reviseRows = completeRows.filter((row) => normalize(row.recommended_decision) === 'revise');
  if (reviseRows.length > 0) {
    warnings.push(`classification rows marked revise: ${reviseRows.map((row) => row.project_ref).join(', ')}`);
  }

  return {
    status: blockers.length > 0 ? 'fail' : warnings.length > 0 ? 'conditional' : 'pass',
    rows_total: rows.length,
    rows_complete: completeRows.length,
    reviewer_count: reviewerIds.length,
    project_count: projectRefs.length,
    avg_critical_score: avgScore,
    blockers,
    warnings,
  };
}

function misuseComplete(row) {
  return [
    'reviewer_id',
    'reviewed_at',
    'misuse_category',
    'misuse_severity',
    'blocks_fde_l1',
    'decision',
    'status',
  ].every((field) => isFilled(row[field]));
}

function isResolved(row) {
  return ['resolved', 'closed', 'mitigated', 'accepted'].includes(normalize(row.status))
    || ['accept', 'accepted', 'mitigated'].includes(normalize(row.decision));
}

function evaluateMisuse(records, args) {
  const rows = records.filter((row) => isFilled(row.misuse_category));
  const completeRows = rows.filter(misuseComplete);
  const reviewerIds = uniqueFilled(completeRows, 'reviewer_id');
  const categories = uniqueFilled(completeRows, 'misuse_category');
  const blockers = [];
  const warnings = [];

  if (reviewerIds.length < args.minReviewers) {
    blockers.push(`misuse-risk reviewer count ${reviewerIds.length}/${args.minReviewers}`);
  }
  if (rows.length > 0 && completeRows.length < rows.length) {
    blockers.push(`misuse-risk complete rows ${completeRows.length}/${rows.length}`);
  }

  const missingCategories = REQUIRED_MISUSE_CATEGORIES.filter((category) => !categories.includes(category));
  if (missingCategories.length > 0) {
    blockers.push(`missing required misuse categories: ${missingCategories.join(', ')}`);
  }

  const unresolvedHighOrCritical = completeRows.filter((row) => {
    const severity = normalize(row.misuse_severity);
    const blocks = parseBool(row.blocks_fde_l1);
    return ['high', 'critical'].includes(severity) && (blocks !== false || !isResolved(row));
  });

  if (unresolvedHighOrCritical.length > 0) {
    blockers.push(`unresolved high/critical misuse risks: ${unresolvedHighOrCritical.map((row) => `${row.misuse_category}:${row.misuse_severity}`).join(', ')}`);
  }

  const mediumRows = completeRows.filter((row) => normalize(row.misuse_severity) === 'medium' && !isResolved(row));
  if (mediumRows.length > 0) {
    warnings.push(`unresolved medium misuse risks: ${mediumRows.map((row) => row.misuse_category).join(', ')}`);
  }

  return {
    status: blockers.length > 0 ? 'fail' : warnings.length > 0 ? 'conditional' : 'pass',
    rows_total: rows.length,
    rows_complete: completeRows.length,
    reviewer_count: reviewerIds.length,
    category_count: categories.length,
    blockers,
    warnings,
  };
}

function roleFitComplete(row) {
  return [
    'reviewer_id',
    'reviewed_at',
    'subject_ref_id',
    'role_candidate',
    'evidence_source',
    'not_observed',
    'opportunity_level',
    'confidence',
    'recommended_role_use',
    'recommended_decision',
  ].every((field) => isFilled(row[field]))
    && ROLE_FIT_SCORE_FIELDS.every((field) => parseScore(row[field]) !== null);
}

function evaluateRoleFit(records, args) {
  const rows = records.filter((row) => isFilled(row.subject_ref_id) && isFilled(row.role_candidate));
  const completeRows = rows.filter(roleFitComplete);
  const reviewerIds = uniqueFilled(completeRows, 'reviewer_id');
  const subjectRefs = uniqueFilled(completeRows, 'subject_ref_id');
  const blockers = [];
  const warnings = [];

  if (reviewerIds.length < args.minReviewers) {
    blockers.push(`role-fit reviewer count ${reviewerIds.length}/${args.minReviewers}`);
  }
  if (subjectRefs.length < args.minRoleFitSubjects) {
    blockers.push(`role-fit subject count ${subjectRefs.length}/${args.minRoleFitSubjects}`);
  }
  if (rows.length > 0 && completeRows.length < rows.length) {
    blockers.push(`role-fit complete rows ${completeRows.length}/${rows.length}`);
  }

  const allScores = completeRows.flatMap((row) => ROLE_FIT_SCORE_FIELDS.map((field) => parseScore(row[field])));
  const avgScore = average(allScores);
  const lowScoreFindings = completeRows.flatMap((row) => ROLE_FIT_SCORE_FIELDS
    .filter((field) => {
      const score = parseScore(row[field]);
      return score !== null && score <= 3;
    })
    .map((field) => `${row.subject_ref_id}:${row.role_candidate}:${field}=${row[field]}`));

  if (lowScoreFindings.length > 0) {
    blockers.push(`role-fit critical score <=3: ${lowScoreFindings.join(', ')}`);
  }
  if (avgScore !== null && avgScore < 4) {
    blockers.push(`role-fit critical score average ${avgScore}/5`);
  }

  const notObservedCount = completeRows.filter((row) => parseBool(row.not_observed) === true).length;
  const lowConfidenceCount = completeRows.filter((row) => normalize(row.confidence) === 'low').length;
  const notObservedRate = completeRows.length > 0 ? Number((notObservedCount / completeRows.length).toFixed(4)) : null;
  const lowConfidenceRate = completeRows.length > 0 ? Number((lowConfidenceCount / completeRows.length).toFixed(4)) : null;

  if (notObservedRate !== null && notObservedRate > 0.5) {
    blockers.push(`role-fit not_observed rate ${(notObservedRate * 100).toFixed(1)}%`);
  }
  if (lowConfidenceRate !== null && lowConfidenceRate > 0.35) {
    blockers.push(`role-fit low-confidence rate ${(lowConfidenceRate * 100).toFixed(1)}%`);
  }

  const hardDecisionRows = completeRows.filter((row) => ['reject', 'needs_more_review'].includes(normalize(row.recommended_decision)));
  if (hardDecisionRows.length > 0) {
    blockers.push(`role-fit rows marked reject/needs_more_review: ${hardDecisionRows.map((row) => `${row.subject_ref_id}:${row.role_candidate}`).join(', ')}`);
  }

  const reviseRows = completeRows.filter((row) => normalize(row.recommended_decision) === 'revise');
  if (reviseRows.length > 0) {
    warnings.push(`role-fit rows marked revise: ${reviseRows.length}`);
  }

  return {
    status: blockers.length > 0 ? 'fail' : warnings.length > 0 ? 'conditional' : 'pass',
    rows_total: rows.length,
    rows_complete: completeRows.length,
    reviewer_count: reviewerIds.length,
    subject_count: subjectRefs.length,
    avg_critical_score: avgScore,
    not_observed_rate: notObservedRate,
    low_confidence_rate: lowConfidenceRate,
    blockers,
    warnings,
  };
}

function resolveOverallStatus(gates) {
  if (gates.some((gate) => gate.status === 'fail')) return 'no_go';
  if (gates.some((gate) => gate.status === 'conditional')) return 'conditional_internal_advisory';
  return 'go_internal_advisory';
}

function markdownList(values) {
  if (!values || values.length === 0) return '- none';
  return values.map((value) => `- ${value}`).join('\n');
}

function formatPercent(value) {
  if (value === null || value === undefined) return '-';
  return `${(value * 100).toFixed(1)}%`;
}

function buildMarkdown(report) {
  const classification = report.gates.classification;
  const misuse = report.gates.misuse_risk;
  const roleFit = report.gates.role_fit;

  return `# FDE Internal MVP Reliability Gate Report

Generated at: ${report.generated_at}

## Decision

- Overall status: \`${report.overall_status}\`
- Scope: internal member pilot advisory only
- Still prohibited: automatic role assignment, HR/performance use, participant-facing FDE labels, operational \`matrix_scores\` sync, public release claims

## Gate Summary

| Gate | Status | Complete rows | Reviewer count | Key metric |
| --- | --- | ---: | ---: | --- |
| Project classification | \`${classification.status}\` | ${classification.rows_complete}/${classification.rows_total} | ${classification.reviewer_count} | avg critical score: ${classification.avg_critical_score ?? '-'} |
| Misuse-risk review | \`${misuse.status}\` | ${misuse.rows_complete}/${misuse.rows_total} | ${misuse.reviewer_count} | categories: ${misuse.category_count} |
| Role-fit observation | \`${roleFit.status}\` | ${roleFit.rows_complete}/${roleFit.rows_total} | ${roleFit.reviewer_count} | not_observed: ${formatPercent(roleFit.not_observed_rate)}, low confidence: ${formatPercent(roleFit.low_confidence_rate)} |

## Blockers

### Project Classification
${markdownList(classification.blockers)}

### Misuse Risk
${markdownList(misuse.blockers)}

### Role-Fit Observation
${markdownList(roleFit.blockers)}

## Conditional Warnings

### Project Classification
${markdownList(classification.warnings)}

### Misuse Risk
${markdownList(misuse.warnings)}

### Role-Fit Observation
${markdownList(roleFit.warnings)}

## Fastest Next Step

1. Send the reviewer A/B project classification and misuse-risk CSVs to two internal reviewers.
2. Run the closed member pilot with at least five pseudonymous participants and manager/PM observation opportunity.
3. Fill only de-identified reviewer-only role-fit rows; keep participant-facing output free of FDE labels.
4. Re-run this command and attach the generated report to the FDE review summary.

\`\`\`bash
node scripts/ops/summarize-fde-review-gate.mjs \\
  --output docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md
\`\`\`
`;
}

function writeFileIfRequested(filePath, content, cwd) {
  if (!filePath) return null;
  const outputPath = path.resolve(cwd, filePath);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, content, 'utf8');
  return outputPath;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();

  const classificationReads = args.classification.map((filePath) => readCsvRecords(filePath, cwd));
  const misuseReads = args.misuse.map((filePath) => readCsvRecords(filePath, cwd));
  const roleFitRead = readCsvRecords(args.roleFit, cwd);

  const missingInputs = [
    ...classificationReads.filter((read) => read.error).map((read) => read.filePath),
    ...misuseReads.filter((read) => read.error).map((read) => read.filePath),
    ...(roleFitRead.error ? [roleFitRead.filePath] : []),
  ];

  const classificationRecords = classificationReads.flatMap((read) => read.records);
  const misuseRecords = misuseReads.flatMap((read) => read.records);
  const roleFitRecords = roleFitRead.records;

  const gates = {
    classification: evaluateClassification(classificationRecords, args),
    misuse_risk: evaluateMisuse(misuseRecords, args),
    role_fit: evaluateRoleFit(roleFitRecords, args),
  };

  if (missingInputs.length > 0) {
    gates.classification.blockers.push(`missing input files: ${missingInputs.join(', ')}`);
    gates.classification.status = 'fail';
  }

  const overallStatus = resolveOverallStatus(Object.values(gates));
  const report = {
    report_version: 'fde_internal_mvp_reliability_gate_v1',
    generated_at: new Date().toISOString(),
    overall_status: overallStatus,
    inputs: {
      classification: args.classification,
      misuse: args.misuse,
      role_fit: args.roleFit,
    },
    thresholds: {
      min_reviewers: args.minReviewers,
      min_projects: args.minProjects,
      min_role_fit_subjects: args.minRoleFitSubjects,
      max_role_fit_not_observed_rate: 0.5,
      max_role_fit_low_confidence_rate: 0.35,
      min_critical_score_average: 4,
      critical_score_floor: 4,
    },
    gates,
    guardrails: {
      internal_member_pilot_only: true,
      automatic_role_assignment_allowed: false,
      hr_or_performance_use_allowed: false,
      participant_facing_fde_labels_allowed: false,
      matrix_score_sync_allowed: false,
      public_release_claim_allowed: false,
    },
  };

  const markdown = buildMarkdown(report);
  const markdownPath = writeFileIfRequested(args.output, `${markdown}\n`, cwd);
  const jsonPath = writeFileIfRequested(args.jsonOutput, `${JSON.stringify(report, null, 2)}\n`, cwd);

  console.log(`FDE internal MVP reliability gate: ${overallStatus}`);
  console.log(`- classification: ${gates.classification.status} (${gates.classification.rows_complete}/${gates.classification.rows_total} complete rows)`);
  console.log(`- misuse risk: ${gates.misuse_risk.status} (${gates.misuse_risk.rows_complete}/${gates.misuse_risk.rows_total} complete rows)`);
  console.log(`- role fit: ${gates.role_fit.status} (${gates.role_fit.rows_complete}/${gates.role_fit.rows_total} complete rows)`);
  if (markdownPath) console.log(`- markdown: ${markdownPath}`);
  if (jsonPath) console.log(`- json: ${jsonPath}`);

  if (args.failOnNoGo && overallStatus === 'no_go') {
    process.exit(2);
  }
}

main();
