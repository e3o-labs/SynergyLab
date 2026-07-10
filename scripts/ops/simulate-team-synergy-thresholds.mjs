#!/usr/bin/env node

// WG-3 임계값 민감도 시뮬레이터 (비파괴, synthetic engineering evidence)
// 합성 팀 조합을 생성해 임계값 프로파일별 경고 발화율을 비교한다.
// 이 결과는 알고리즘 정확도/타당도 증거가 아니라, 임계값 후보가 경고 빈도에
// 미치는 영향을 사람 데이터 없이 미리 가늠하는 공학적 참고 자료다.
// 어떤 임계값도 적용하지 않으며 리포트 JSON만 생성한다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  computeTeamSynergy,
  TEAM_SYNERGY_WARNING_THRESHOLDS,
} from '../../demo/src/lib/teamSynergyMetrics.js';

const DEFAULT_TEAMS = 500;
const DEFAULT_SEED = 20260710;
const ROLE_POOL = ['Backend', 'Frontend', 'Designer', 'Planner', 'QA', 'Data', 'Ops', 'PM'];
const WARNING_IDS = [
  'W_SCORE_TOTAL_LOW',
  'W_BALANCE_LOW',
  'W_ROLE_DIVERSITY_LOW',
  'W_PSYCH_SAFETY_LOW',
  'W_TRAIT_BIAS_HIGH',
  'W_TRAIT_BIAS_LOW',
];

// generate-team-synergy-v12-candidates.mjs의 보수/공격 delta(3/5)와 정렬된 기본 프로파일
const DEFAULT_PROFILES = {
  baseline_v1_1: { ...TEAM_SYNERGY_WARNING_THRESHOLDS },
  conservative_delta3: {
    score_total_low: 37, balance_low: 37, role_diversity_low: 37,
    psych_safety_low: 37, avg_y_high: 73, avg_y_low: 27,
  },
  aggressive_delta5: {
    score_total_low: 45, balance_low: 45, role_diversity_low: 45,
    psych_safety_low: 45, avg_y_high: 65, avg_y_low: 35,
  },
};

function usage() {
  console.error(
    [
      'Usage:',
      '  node scripts/ops/simulate-team-synergy-thresholds.mjs \\',
      '    [--teams <number>] [--seed <number>] [--profiles <profiles.json>] [--output <report.json>]',
      '',
      '--profiles JSON shape: { "<profile_name>": { score_total_low, balance_low, role_diversity_low, psych_safety_low, avg_y_high, avg_y_low }, ... }',
      'Without --profiles, baseline_v1_1 / conservative_delta3 / aggressive_delta5 are compared.',
    ].join('\n')
  );
}

function parseArgs(argv) {
  const args = {
    teams: DEFAULT_TEAMS,
    seed: DEFAULT_SEED,
    profilesPath: null,
    output: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--teams') {
      const value = Number(argv[i + 1] || '');
      if (!Number.isNaN(value) && value > 0) args.teams = Math.floor(value);
      i += 1;
      continue;
    }
    if (token === '--seed') {
      const value = Number(argv[i + 1] || '');
      if (!Number.isNaN(value)) args.seed = Math.floor(value);
      i += 1;
      continue;
    }
    if (token === '--profiles') {
      args.profilesPath = argv[i + 1] || null;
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

// 결정론적 LCG PRNG: 같은 seed면 같은 팀 셋을 생성해 리포트 재현 가능
export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

// 팀 아키타입: 실사용에서 나타날 조합 공간을 넓게 커버
const TEAM_ARCHETYPES = ['balanced', 'homogeneous_quadrant', 'split_traits', 'random'];

export function generateSyntheticTeams({ teams, seed }) {
  const rng = createRng(seed);
  const result = [];
  for (let t = 0; t < teams; t += 1) {
    const size = 3 + Math.floor(rng() * 6); // 3..8
    const archetype = TEAM_ARCHETYPES[Math.floor(rng() * TEAM_ARCHETYPES.length)];
    const homogeneousRole = rng() < 0.3;
    const baseRole = ROLE_POOL[Math.floor(rng() * ROLE_POOL.length)];
    const quadrantCenter = {
      x: rng() < 0.5 ? 25 : 75,
      y: rng() < 0.5 ? 25 : 75,
    };
    const members = [];
    for (let m = 0; m < size; m += 1) {
      let x;
      let y;
      if (archetype === 'balanced') {
        // 4분면 순환 배치 + 노이즈
        const q = m % 4;
        x = (q === 0 || q === 3 ? 70 : 30) + (rng() - 0.5) * 30;
        y = (q === 0 || q === 1 ? 70 : 30) + (rng() - 0.5) * 30;
      } else if (archetype === 'homogeneous_quadrant') {
        x = quadrantCenter.x + (rng() - 0.5) * 20;
        y = quadrantCenter.y + (rng() - 0.5) * 20;
      } else if (archetype === 'split_traits') {
        x = 30 + rng() * 40;
        y = m % 2 === 0 ? 10 + rng() * 20 : 70 + rng() * 20;
      } else {
        x = rng() * 100;
        y = rng() * 100;
      }
      members.push({
        x: clampScore(x),
        y: clampScore(y),
        role: homogeneousRole ? baseRole : ROLE_POOL[Math.floor(rng() * ROLE_POOL.length)],
      });
    }
    result.push({ archetype, members });
  }
  return result;
}

export function simulateProfiles(teams, profiles) {
  const profileNames = Object.keys(profiles);
  const stats = {};
  for (const name of profileNames) {
    stats[name] = {
      thresholds: profiles[name],
      warning_rates: Object.fromEntries(WARNING_IDS.map((id) => [id, 0])),
      teams_with_any_warning: 0,
      teams_with_high_warning: 0,
      avg_warning_count: 0,
    };
  }
  const scoreDistribution = [];

  for (const team of teams) {
    let scoreRecorded = false;
    for (const name of profileNames) {
      const report = computeTeamSynergy(team.members, { thresholds: profiles[name] });
      if (!scoreRecorded) {
        // 점수 산식은 임계값과 무관하므로 분포는 한 번만 기록
        scoreDistribution.push(report.scoreTotal);
        scoreRecorded = true;
      }
      const s = stats[name];
      const ids = report.warnings.map((w) => w.warning_id);
      for (const id of ids) {
        if (id in s.warning_rates) s.warning_rates[id] += 1;
      }
      if (ids.length > 0) s.teams_with_any_warning += 1;
      if (report.warnings.some((w) => w.severity === 'high')) s.teams_with_high_warning += 1;
      s.avg_warning_count += ids.length;
    }
  }

  const total = teams.length || 1;
  for (const name of profileNames) {
    const s = stats[name];
    for (const id of WARNING_IDS) {
      s.warning_rates[id] = Number((s.warning_rates[id] / total).toFixed(4));
    }
    s.teams_with_any_warning = Number((s.teams_with_any_warning / total).toFixed(4));
    s.teams_with_high_warning = Number((s.teams_with_high_warning / total).toFixed(4));
    s.avg_warning_count = Number((s.avg_warning_count / total).toFixed(3));
  }

  scoreDistribution.sort((a, b) => a - b);
  const pick = (p) => scoreDistribution[Math.min(scoreDistribution.length - 1, Math.floor(p * scoreDistribution.length))] ?? 0;
  const scoreSummary = {
    mean: Number((scoreDistribution.reduce((a, b) => a + b, 0) / total).toFixed(2)),
    p25: pick(0.25),
    p50: pick(0.5),
    p75: pick(0.75),
  };

  return { stats, scoreSummary };
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  let profiles = DEFAULT_PROFILES;
  if (args.profilesPath) {
    const profilesAbs = path.resolve(process.cwd(), args.profilesPath);
    if (!fs.existsSync(profilesAbs)) {
      console.error(`Profiles file not found: ${profilesAbs}`);
      process.exit(1);
    }
    profiles = JSON.parse(fs.readFileSync(profilesAbs, 'utf8'));
  }

  const teams = generateSyntheticTeams({ teams: args.teams, seed: args.seed });
  const { stats, scoreSummary } = simulateProfiles(teams, profiles);

  const report = {
    report_version: 'wg3_threshold_sensitivity_simulation_v1',
    generated_at: new Date().toISOString(),
    evidence_limitation: 'Synthetic team simulation only; not human data, not accuracy or validity evidence. For threshold tuning reference.',
    assumptions: {
      teams: args.teams,
      seed: args.seed,
      team_size_range: [3, 8],
      archetypes: TEAM_ARCHETYPES,
      role_pool: ROLE_POOL,
    },
    score_total_distribution: scoreSummary,
    profiles: stats,
    next_steps: [
      '경고 발화율 변화를 v1.2 후보 검토 자료로 사용',
      '실제 운영 피드백 로그(analyze-team-synergy-feedback-log)와 함께 해석',
      '임계값 적용/롤백은 수동 리뷰와 qa:smoke 이후에만 수행',
    ],
  };

  const outputPath = args.output
    ? path.resolve(process.cwd(), args.output)
    : path.resolve(process.cwd(), `team-synergy-threshold-simulation-${Date.now()}.json`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log('WG-3 threshold sensitivity simulation generated.');
  console.log(`- teams: ${args.teams} (seed ${args.seed})`);
  console.log(`- profiles: ${Object.keys(profiles).join(', ')}`);
  console.log(`- output: ${outputPath}`);
}

const isDirectRun = process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main();
}
