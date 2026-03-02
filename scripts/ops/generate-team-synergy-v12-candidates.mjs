#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const BASELINE = {
  score_total_low: 40,
  balance_index_low: 40,
  role_diversity_low: 40,
  psychological_safety_low: 40,
  trait_bias_high: 70,
  trait_bias_low: 30,
};

function usage() {
  console.error(
    [
      'Usage:',
      '  node scripts/ops/generate-team-synergy-v12-candidates.mjs --input <wg3_tuning_recommendation_v1.json> [--output <candidate.json>]',
      '',
      'Notes:',
      '  - This tool does not edit SQL/files automatically.',
      '  - It only generates candidate threshold proposals.',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const args = { input: null, output: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--input') {
      args.input = argv[i + 1] || null;
      i += 1;
      continue;
    }
    if (token === '--output') {
      args.output = argv[i + 1] || null;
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

function cloneThresholds(source) {
  return JSON.parse(JSON.stringify(source));
}

function clampThresholds(th) {
  return {
    score_total_low: Math.max(0, Math.min(100, th.score_total_low)),
    balance_index_low: Math.max(0, Math.min(100, th.balance_index_low)),
    role_diversity_low: Math.max(0, Math.min(100, th.role_diversity_low)),
    psychological_safety_low: Math.max(0, Math.min(100, th.psychological_safety_low)),
    trait_bias_high: Math.max(50, Math.min(95, th.trait_bias_high)),
    trait_bias_low: Math.max(5, Math.min(50, th.trait_bias_low)),
  };
}

function applyRelax(thresholds, delta) {
  thresholds.score_total_low -= delta;
  thresholds.balance_index_low -= delta;
  thresholds.role_diversity_low -= delta;
  thresholds.psychological_safety_low -= delta;
  thresholds.trait_bias_high += delta;
  thresholds.trait_bias_low -= delta;
}

function applyStrengthen(thresholds, delta) {
  thresholds.score_total_low += delta;
  thresholds.balance_index_low += delta;
  thresholds.role_diversity_low += delta;
  thresholds.psychological_safety_low += delta;
  thresholds.trait_bias_high -= delta;
  thresholds.trait_bias_low += delta;
}

function resolveSignals(recommendations) {
  const ids = new Set((Array.isArray(recommendations) ? recommendations : [])
    .map((row) => row?.id)
    .filter(Boolean));
  return {
    thresholdReview: ids.has('R_THRESHOLD_REVIEW'),
    messageRewrite: ids.has('R_MESSAGE_REWRITE'),
    relaxFalsePositive: ids.has('R_RELAX_FALSE_POSITIVE'),
    strengthenFalseNegative: ids.has('R_STRENGTHEN_FALSE_NEGATIVE'),
  };
}

function buildCandidates(payload) {
  const signals = resolveSignals(payload?.recommendations);
  const conservative = {
    candidate_id: 'v1_2_conservative',
    intent: 'Small delta, lower regression risk',
    thresholds: cloneThresholds(BASELINE),
    expected_effect: [],
  };
  const aggressive = {
    candidate_id: 'v1_2_aggressive',
    intent: 'Larger delta, faster behavior shift',
    thresholds: cloneThresholds(BASELINE),
    expected_effect: [],
  };

  if (signals.relaxFalsePositive && !signals.strengthenFalseNegative) {
    applyRelax(conservative.thresholds, 3);
    applyRelax(aggressive.thresholds, 5);
    conservative.expected_effect.push('경고 과탐지 감소(완화)');
    aggressive.expected_effect.push('경고 발생량 유의미 감소(강한 완화)');
  } else if (signals.strengthenFalseNegative && !signals.relaxFalsePositive) {
    applyStrengthen(conservative.thresholds, 3);
    applyStrengthen(aggressive.thresholds, 5);
    conservative.expected_effect.push('경고 미탐지 감소(강화)');
    aggressive.expected_effect.push('경고 민감도 유의미 증가(강한 강화)');
  } else if (signals.relaxFalsePositive && signals.strengthenFalseNegative) {
    conservative.expected_effect.push('과탐지/미탐지 신호가 혼재되어 임계값 동결, 문구 개선 우선');
    aggressive.expected_effect.push('혼재 신호 상태: 임계값 조정 전 세그먼트 분리 분석 필요');
  } else if (signals.thresholdReview) {
    applyRelax(conservative.thresholds, 2);
    applyStrengthen(aggressive.thresholds, 2);
    conservative.expected_effect.push('완화 시나리오 탐색');
    aggressive.expected_effect.push('강화 시나리오 탐색');
  } else {
    conservative.expected_effect.push('기준 유지');
    aggressive.expected_effect.push('기준 유지');
  }

  conservative.thresholds = clampThresholds(conservative.thresholds);
  aggressive.thresholds = clampThresholds(aggressive.thresholds);

  const messagePolicy = signals.messageRewrite
    ? 'message/suggested_action 문구 정제 필수'
    : '문구 정제는 선택';

  return {
    signals,
    message_policy: messagePolicy,
    baseline: BASELINE,
    candidates: [conservative, aggressive],
  };
}

function buildSqlTargets(candidate) {
  return {
    warning_rules: {
      W_SCORE_TOTAL_LOW: `score_total < ${candidate.thresholds.score_total_low}`,
      W_BALANCE_LOW: `balance_index < ${candidate.thresholds.balance_index_low}`,
      W_ROLE_DIVERSITY_LOW: `role_diversity < ${candidate.thresholds.role_diversity_low}`,
      W_PSYCH_SAFETY_LOW: `psychological_safety_proxy < ${candidate.thresholds.psychological_safety_low}`,
      W_TRAIT_BIAS_HIGH: `avg_y > ${candidate.thresholds.trait_bias_high}`,
      W_TRAIT_BIAS_LOW: `avg_y < ${candidate.thresholds.trait_bias_low}`,
    },
    insight_branching: {
      balance_index: `< ${candidate.thresholds.balance_index_low}`,
      role_diversity: `< ${candidate.thresholds.role_diversity_low}`,
      psychological_safety_proxy: `< ${candidate.thresholds.psychological_safety_low}`,
      avg_y_high: `> ${candidate.thresholds.trait_bias_high}`,
      avg_y_low: `< ${candidate.thresholds.trait_bias_low}`,
    },
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    usage();
    process.exit(1);
  }

  const inputPath = path.resolve(process.cwd(), args.input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(inputPath, 'utf8');
  const recommendation = JSON.parse(raw);
  const built = buildCandidates(recommendation);

  const payload = {
    report_version: 'wg3_v12_candidate_proposal_v1',
    generated_at: new Date().toISOString(),
    source_recommendation: {
      input_file: inputPath,
      report_version: recommendation?.report_version || null,
      generated_at: recommendation?.generated_at || null,
    },
    safety: {
      auto_apply: false,
      requires_manual_review: true,
      requires_qa_smoke: true,
      rollback_plan_required: true,
    },
    summary: {
      signals: built.signals,
      message_policy: built.message_policy,
    },
    baseline_thresholds: built.baseline,
    candidate_profiles: built.candidates.map((candidate) => ({
      ...candidate,
      sql_target_preview: buildSqlTargets(candidate),
    })),
    next_steps: [
      '후보안 2개 중 하나를 수동 검토로 선택',
      '선택안 기준 SQL 초안 작성(create or replace)',
      'qa:smoke 통과 후에만 적용',
    ],
  };

  const outputPath = args.output
    ? path.resolve(process.cwd(), args.output)
    : path.join(path.dirname(inputPath), `team-synergy-v12-candidate-proposal-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  console.log('WG-3 v1.2 candidate proposal generated.');
  console.log(`- input: ${inputPath}`);
  console.log(`- output: ${outputPath}`);
  console.log(`- message policy: ${built.message_policy}`);
}

main();

