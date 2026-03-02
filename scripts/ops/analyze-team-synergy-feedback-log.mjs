#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_LOOKBACK = 30;
const DEFAULT_MIN_SAMPLES = 8;
const CATEGORY_KEYS = [
  'threshold_adjustment',
  'message_clarity',
  'false_positive',
  'false_negative',
  'good_signal',
];

function usage() {
  console.error(
    [
      'Usage:',
      '  node scripts/ops/analyze-team-synergy-feedback-log.mjs --input <feedback-log.json> [--output <report.json>]',
      '',
      'Options:',
      '  --lookback <number>      default: 30',
      '  --min-samples <number>   default: 8',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const args = {
    input: null,
    output: null,
    lookback: DEFAULT_LOOKBACK,
    minSamples: DEFAULT_MIN_SAMPLES,
  };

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
    if (token === '--lookback') {
      const value = Number(argv[i + 1] || '');
      if (!Number.isNaN(value) && value > 0) args.lookback = Math.floor(value);
      i += 1;
      continue;
    }
    if (token === '--min-samples') {
      const value = Number(argv[i + 1] || '');
      if (!Number.isNaN(value) && value > 0) args.minSamples = Math.floor(value);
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

function toIso(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function toNumber(value) {
  const numeric = Number(value);
  return Number.isNaN(numeric) ? null : numeric;
}

function readInput(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8');
  return JSON.parse(raw);
}

function normalizeEntries(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.feedback_log)) {
    return payload.feedback_log;
  }
  return [];
}

function buildEmptyCounts() {
  const counts = {};
  for (const key of CATEGORY_KEYS) {
    counts[key] = 0;
  }
  return counts;
}

function buildRecommendations({ recentCount, counts, avgScoreTotal, minSamples }) {
  if (recentCount < minSamples) {
    return [
      {
        id: 'R_MIN_SAMPLE',
        level: 'info',
        message: `표본이 ${recentCount}건입니다. ${minSamples}건 이상 누적 후 튜닝을 검토하세요.`,
      },
    ];
  }

  const ratio = (value) => value / recentCount;
  const recommendations = [];

  if (ratio(counts.threshold_adjustment) >= 0.35) {
    recommendations.push({
      id: 'R_THRESHOLD_REVIEW',
      level: 'high',
      message: '임계값 조정 요청 비율이 높습니다(35%+). W_BALANCE_LOW/W_SCORE_TOTAL_LOW 기준 조정을 후보로 등록하세요.',
    });
  }

  if (ratio(counts.message_clarity) >= 0.25) {
    recommendations.push({
      id: 'R_MESSAGE_REWRITE',
      level: 'medium',
      message: '문구 개선 요청 비율이 높습니다(25%+). warning message/suggested_action 정제를 우선 진행하세요.',
    });
  }

  if (counts.false_positive >= 3 && avgScoreTotal !== null && avgScoreTotal >= 60) {
    recommendations.push({
      id: 'R_RELAX_FALSE_POSITIVE',
      level: 'medium',
      message: '고득점 구간에서 과탐지 피드백이 반복됩니다. 임계값 완화 후보를 검토하세요.',
    });
  }

  if (counts.false_negative >= 3 && avgScoreTotal !== null && avgScoreTotal <= 50) {
    recommendations.push({
      id: 'R_STRENGTHEN_FALSE_NEGATIVE',
      level: 'medium',
      message: '저득점 구간에서 미탐지 피드백이 반복됩니다. 임계값 강화 후보를 검토하세요.',
    });
  }

  if (recommendations.length === 0) {
    return [
      {
        id: 'R_KEEP_BASELINE',
        level: 'good',
        message: '즉시 조정이 필요한 신호가 크지 않습니다. 현재 기준을 유지하며 로그를 누적하세요.',
      },
    ];
  }

  return recommendations;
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

  const payload = readInput(inputPath);
  const entriesRaw = normalizeEntries(payload);
  const normalized = entriesRaw
    .map((entry, idx) => ({
      id: entry?.id || `entry_${idx + 1}`,
      recorded_at: toIso(entry?.recorded_at) || new Date(0).toISOString(),
      team_id: entry?.team_id || null,
      team_name: entry?.team_name || null,
      report_version: entry?.report_version || null,
      category: CATEGORY_KEYS.includes(entry?.category) ? entry.category : 'threshold_adjustment',
      note: entry?.note || null,
      score_total: toNumber(entry?.score_total),
      warning_total: toNumber(entry?.warning_total),
      warning_high: toNumber(entry?.warning_high),
      warning_medium: toNumber(entry?.warning_medium),
      actor_id: entry?.actor_id || null,
    }))
    .sort((a, b) => String(b.recorded_at).localeCompare(String(a.recorded_at)));

  const recent = normalized.slice(0, args.lookback);
  const counts = buildEmptyCounts();
  let scoreTotalSum = 0;
  let scoreTotalCount = 0;
  for (const entry of recent) {
    counts[entry.category] = (counts[entry.category] || 0) + 1;
    if (entry.score_total !== null) {
      scoreTotalSum += entry.score_total;
      scoreTotalCount += 1;
    }
  }

  const recentCount = recent.length;
  const avgScoreTotal = scoreTotalCount > 0 ? Number((scoreTotalSum / scoreTotalCount).toFixed(2)) : null;
  const ratios = {};
  for (const key of CATEGORY_KEYS) {
    ratios[key] = recentCount > 0 ? Number((counts[key] / recentCount).toFixed(4)) : 0;
  }

  const recommendations = buildRecommendations({
    recentCount,
    counts,
    avgScoreTotal,
    minSamples: args.minSamples,
  });

  const report = {
    report_version: 'wg3_tuning_recommendation_v1',
    generated_at: new Date().toISOString(),
    source: {
      input_file: inputPath,
      source_export_version: payload?.export_version || null,
      total_entries: normalized.length,
      recent_entries: recentCount,
    },
    assumptions: {
      lookback: args.lookback,
      min_samples: args.minSamples,
      category_keys: CATEGORY_KEYS,
    },
    summary: {
      avg_score_total: avgScoreTotal,
      counts,
      ratios,
    },
    recommendations,
    next_steps: [
      '권고안 검토 후 보수/공격 임계값 후보안을 각각 작성',
      '후보안별 qa:smoke 실행 및 결과 비교',
      '승인 후에만 SQL/문구 변경 적용',
    ],
  };

  const outputPath = args.output
    ? path.resolve(process.cwd(), args.output)
    : path.join(path.dirname(inputPath), `team-synergy-tuning-recommendation-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log('WG-3 tuning recommendation report generated.');
  console.log(`- input: ${inputPath}`);
  console.log(`- output: ${outputPath}`);
  console.log(`- recent entries: ${recentCount}`);
  console.log(`- avg score_total: ${avgScoreTotal ?? '-'}`);
}

main();

