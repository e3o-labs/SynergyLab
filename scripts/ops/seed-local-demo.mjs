#!/usr/bin/env node
// Fills a LOCAL Supabase stack with a small, clearly fictional sample team so a
// new install shows a populated matrix, radar charts and team synergy reports.
//
//   - 10 sample people (names end in "(샘플)", e-mails on @sample.synergylab.local)
//     with self- and manager-reported survey answers and skill ratings, so the
//     three matrix display modes differ
//   - 2 sample teams ("[샘플] ..."): one spread across the four quadrants, one
//     leaning to a single quadrant so the synergy warnings show
//   - a team synergy report computed for each sample team
//
// The people are invented. They are not real employees and the numbers are not
// evidence about anyone. Sample accounts get random passwords that are never
// printed: they exist only so the rows have a profile, nobody signs in as them.
//
// Like bootstrap-local, it only talks to a local stack. Rerunning it resets the
// sample data to the values below. `--remove` deletes all of it.
//
// Usage: node scripts/ops/seed-local-demo.mjs [--remove]

import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readLocalStatus } from './bootstrap-local.mjs';

export const SAMPLE_EMAIL_DOMAIN = 'sample.synergylab.local';
export const SAMPLE_NAME_SUFFIX = ' (샘플)';
export const SAMPLE_TEAM_PREFIX = '[샘플] ';
export const SAMPLE_SOURCE = 'local-demo-seed';
export const DEFAULT_SURVEY_ID = '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10';
const SAMPLE_SKILL_TAGS = ['핵심 직무', '도구 활용', '문제 해결', '협업'];

// self / manager: [x = job skill 0-100, y = work style 0-100 (Guardian -> Explorer)]
export const SAMPLE_PEOPLE = [
  { key: 's01', name: '가람', role: 'Product Manager', self: [74, 71], manager: [70, 66] },
  { key: 's02', name: '나래', role: 'Backend Engineer', self: [40, 76], manager: [46, 70] },
  { key: 's03', name: '다온', role: 'QA Engineer', self: [33, 28], manager: [38, 25] },
  { key: 's04', name: '라온', role: 'DevOps Engineer', self: [79, 24], manager: [83, 30] },
  { key: 's05', name: '마루', role: 'Frontend Engineer', self: [68, 63], manager: [60, 58] },
  { key: 's06', name: '바다', role: 'Data Analyst', self: [44, 67], manager: [41, 72] },
  { key: 's07', name: '새봄', role: 'Service Designer', self: [27, 36], manager: [32, 40] },
  { key: 's08', name: '아라', role: 'Security Engineer', self: [83, 31], manager: [80, 27] },
  { key: 's09', name: '자람', role: 'Mobile Engineer', self: [80, 78], manager: [75, 82] },
  { key: 's10', name: '하늘', role: 'ML Engineer', self: [86, 70], manager: [82, 74] },
];

export const SAMPLE_TEAMS = [
  {
    name: `${SAMPLE_TEAM_PREFIX}균형 팀`,
    purpose: '샘플 데이터: 네 분면에 고르게 퍼진 팀 예시',
    members: [
      ['s01', 'Team Lead'],
      ['s02', 'Platform'],
      ['s03', 'Quality'],
      ['s04', 'Operations'],
    ],
  },
  {
    name: `${SAMPLE_TEAM_PREFIX}쏠림 팀`,
    purpose: '샘플 데이터: 한 분면에 몰린 팀 예시(경고 표시 확인용)',
    members: [
      ['s05', 'Frontend'],
      ['s09', 'Mobile'],
      ['s10', 'ML'],
      ['s01', 'Product'],
    ],
  },
];

export function sampleEmail(key) {
  return `${key}@${SAMPLE_EMAIL_DOMAIN}`;
}

export function isSampleEmail(email) {
  return String(email || '').toLowerCase().endsWith(`@${SAMPLE_EMAIL_DOMAIN}`);
}

// Spreads `count` integer answers in [min, max] so their sum is the closest
// reachable total to `count * targetAverage`. Deterministic.
export function spreadIntegers(count, targetAverage, min, max) {
  const total = Math.min(count * max, Math.max(count * min, Math.round(count * targetAverage)));
  const base = Math.floor(total / count);
  const extra = total - base * count;
  return Array.from({ length: count }, (_, i) => (i < extra ? base + 1 : base));
}

// get_matrix_view: y = (avg(value) - 1) / 4 * 100, value 1..5
export function traitValuesForScore(score, questionCount) {
  return spreadIntegers(questionCount, 1 + (score / 100) * 4, 1, 5);
}

// get_matrix_view: x = (avg(proficiency) - 1) / 9 * 100, proficiency 1..10
export function skillValuesForScore(score, itemCount = SAMPLE_SKILL_TAGS.length) {
  return spreadIntegers(itemCount, 1 + (score / 100) * 9, 1, 10);
}

export function weightedMix(self, manager) {
  return Math.round((self * 0.6 + manager * 0.4) * 100) / 100;
}

async function call(local, method, pathAndQuery, body, extraHeaders = {}) {
  const res = await fetch(`${local.apiUrl}${pathAndQuery}`, {
    method,
    headers: {
      apikey: local.serviceKey,
      Authorization: `Bearer ${local.serviceKey}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      Prefer: 'return=representation',
      ...extraHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${pathAndQuery} -> HTTP ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

async function listSampleUsers(local) {
  const found = [];
  for (let page = 1; page <= 20; page += 1) {
    const data = await call(local, 'GET', `/auth/v1/admin/users?page=${page}&per_page=200`);
    const users = data?.users || [];
    found.push(...users.filter((u) => isSampleEmail(u.email)));
    if (users.length < 200) break;
  }
  return found;
}

async function removeSampleData(local) {
  const teams = await call(local, 'GET', `/rest/v1/teams?select=id&name=like.${encodeURIComponent(`${SAMPLE_TEAM_PREFIX}*`)}`);
  for (const team of teams || []) {
    await call(local, 'DELETE', `/rest/v1/teams?id=eq.${team.id}`);
  }
  const users = await listSampleUsers(local);
  for (const user of users) {
    // profiles and every score/response row cascade from auth.users
    await call(local, 'DELETE', `/auth/v1/admin/users/${user.id}`);
  }
  return { teams: (teams || []).length, people: users.length };
}

async function getQuestionIds(local, surveyId) {
  const rows = await call(
    local,
    'GET',
    `/rest/v1/trait_questions?select=id&survey_id=eq.${surveyId}&is_active=eq.true&order=order_index.asc`,
  );
  if (!rows?.length) {
    throw new Error(`Survey ${surveyId} has no active questions. Is the local database migrated? Try "npx supabase db reset".`);
  }
  return rows.map((r) => r.id);
}

async function createPerson(local, person, questionIds) {
  const user = await call(local, 'POST', '/auth/v1/admin/users', {
    email: sampleEmail(person.key),
    password: crypto.randomBytes(18).toString('base64url'),
    email_confirm: true,
    user_metadata: { name: `${person.name}${SAMPLE_NAME_SUFFIX}`, sample: true },
  });
  const userId = user.id;
  const rows = await call(local, 'PATCH', `/rest/v1/profiles?id=eq.${userId}`, {
    name: `${person.name}${SAMPLE_NAME_SUFFIX}`,
    role: person.role,
    job_family: 'Sample',
    status: 'active',
    app_role: 'user',
  });
  if (!Array.isArray(rows) || rows.length !== 1) {
    throw new Error(`Profile row for ${sampleEmail(person.key)} was not created (is the handle_new_user trigger installed?).`);
  }

  const traitRows = [];
  for (const [source, [, y]] of [['self', person.self], ['manager', person.manager]]) {
    const values = traitValuesForScore(y, questionIds.length);
    questionIds.forEach((questionId, i) => traitRows.push({ user_id: userId, question_id: questionId, value: values[i], source }));
  }
  await call(local, 'POST', '/rest/v1/trait_responses', traitRows);

  for (const [source, [x]] of [['self', person.self], ['manager', person.manager]]) {
    const [assessment] = await call(local, 'POST', '/rest/v1/skill_assessments', {
      user_id: userId,
      source,
      summary: `${SAMPLE_SOURCE}: 샘플 데이터`,
    });
    const values = skillValuesForScore(x);
    await call(
      local,
      'POST',
      '/rest/v1/skill_items',
      SAMPLE_SKILL_TAGS.map((tag, i) => ({ assessment_id: assessment.id, tag, proficiency: values[i] })),
    );
  }

  await call(local, 'POST', '/rest/v1/matrix_scores?on_conflict=user_id', {
    user_id: userId,
    x_score: weightedMix(person.self[0], person.manager[0]),
    y_score: weightedMix(person.self[1], person.manager[1]),
    computed_by: SAMPLE_SOURCE,
    locked: false,
  }, { Prefer: 'resolution=merge-duplicates,return=representation' });

  return userId;
}

async function createTeam(local, team, userIdsByKey) {
  const [row] = await call(local, 'POST', '/rest/v1/teams', { name: team.name, purpose: team.purpose, status: 'active' });
  await call(
    local,
    'POST',
    '/rest/v1/team_members',
    team.members.map(([key, roleInTeam]) => ({
      team_id: row.id,
      user_id: userIdsByKey[key],
      role_in_team: roleInTeam,
      is_active: true,
      joined_at: new Date().toISOString(),
    })),
  );
  await call(local, 'POST', '/rest/v1/rpc/recompute_team_synergy_report', {
    target_team_id: row.id,
    reason: SAMPLE_SOURCE,
  });
  return row.id;
}

async function main() {
  const remove = process.argv.includes('--remove');
  const local = readLocalStatus();
  const removed = await removeSampleData(local);
  if (remove) {
    console.log(`Removed sample data: ${removed.people} people, ${removed.teams} teams.`);
    return;
  }

  const surveyId = process.env.VITE_DEFAULT_SURVEY_ID || DEFAULT_SURVEY_ID;
  const questionIds = await getQuestionIds(local, surveyId);
  const userIdsByKey = {};
  for (const person of SAMPLE_PEOPLE) {
    userIdsByKey[person.key] = await createPerson(local, person, questionIds);
  }
  for (const team of SAMPLE_TEAMS) {
    await createTeam(local, team, userIdsByKey);
  }

  console.log(`Local Supabase: ${local.apiUrl}`);
  console.log(`Sample data ready: ${SAMPLE_PEOPLE.length} fictional people, ${SAMPLE_TEAMS.length} teams (${SAMPLE_TEAMS.map((t) => t.name).join(', ')}).`);
  console.log('Sign in as the local admin or manager from local:bootstrap to see them. Remove with: npm --prefix demo run local:seed-demo -- --remove');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
