#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^"(.*)"$/, '$1');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');
loadEnvFile(path.join(scriptDir, '.env'));
loadEnvFile(path.join(repoRoot, '.env'));
loadEnvFile(path.join(repoRoot, 'demo', '.env'));

if (!process.env.SUPABASE_URL && process.env.VITE_SUPABASE_URL) {
  process.env.SUPABASE_URL = process.env.VITE_SUPABASE_URL;
}
if (!process.env.SUPABASE_ANON_KEY && process.env.VITE_SUPABASE_ANON_KEY) {
  process.env.SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
}

const required = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'TEST_USER_EMAIL',
  'TEST_USER_PASSWORD',
  'TEST_MANAGER_EMAIL',
  'TEST_MANAGER_PASSWORD',
];

const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing env vars:', missing.join(', '));
  process.exit(1);
}

const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const cleanup = (process.env.SMOKE_CLEANUP || 'true').toLowerCase() !== 'false';

const restBase = `${baseUrl}/rest/v1`;
const authBase = `${baseUrl}/auth/v1`;

const anonHeaders = {
  apikey: anonKey,
  'Content-Type': 'application/json',
};

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function request(method, url, { headers, body } = {}) {
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

async function requestWithToken(method, path, token, body, extraHeaders = {}) {
  return request(method, `${restBase}/${path}`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body,
  });
}

async function adminCreateUser(email, password) {
  try {
    return await request('POST', `${authBase}/admin/users`, {
      headers: serviceHeaders,
      body: { email, password, email_confirm: true },
    });
  } catch (err) {
    if (err.status === 422) return null;
    throw err;
  }
}

async function signIn(email, password) {
  return request('POST', `${authBase}/token?grant_type=password`, {
    headers: anonHeaders,
    body: { email, password },
  });
}

async function getProfileById(userId) {
  const rows = await request('GET', `${restBase}/profiles?select=id,app_role&id=eq.${userId}`, {
    headers: serviceHeaders,
  });
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

async function upsertProfileRole(userId, appRole) {
  return request('PATCH', `${restBase}/profiles?id=eq.${userId}`, {
    headers: serviceHeaders,
    body: { app_role: appRole },
  });
}

async function createTeam(name) {
  return request('POST', `${restBase}/teams`, {
    headers: { ...serviceHeaders, Prefer: 'return=representation' },
    body: { name, status: 'active' },
  }).then((rows) => rows[0]);
}

async function addTeamMember(teamId, userId, roleInTeam) {
  return request('POST', `${restBase}/team_members`, {
    headers: serviceHeaders,
    body: {
      team_id: teamId,
      user_id: userId,
      role_in_team: roleInTeam,
      is_active: true,
    },
  });
}

async function upsertMatrixScore(userId, xScore, yScore) {
  return request('POST', `${restBase}/matrix_scores?on_conflict=user_id`, {
    headers: {
      ...serviceHeaders,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: { user_id: userId, x_score: xScore, y_score: yScore },
  });
}

async function insertMatrixHistory(userId, xScore, yScore, reason) {
  return request('POST', `${restBase}/matrix_score_history`, {
    headers: serviceHeaders,
    body: { user_id: userId, x_score: xScore, y_score: yScore, reason },
  });
}

async function upsertTeamSynergy(teamId, score) {
  return request('POST', `${restBase}/team_synergy_scores?on_conflict=team_id`, {
    headers: {
      ...serviceHeaders,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: { team_id: teamId, score_total: score },
  });
}

async function getWithToken(token, path) {
  return request('GET', `${restBase}/${path}`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
  });
}

async function expectForbidden(promise, message) {
  try {
    await promise;
  } catch (err) {
    if (err.status === 401 || err.status === 403) return;
    if (err.body?.code === 'P0001' || String(err.body?.message || '').toLowerCase().includes('permission denied')) {
      return;
    }
    throw err;
  }
  throw new Error(message);
}

async function expectForbiddenOrEmpty(promise, message) {
  try {
    const rows = await promise;
    if (Array.isArray(rows) && rows.length === 0) return;
    throw new Error(message);
  } catch (err) {
    if (err.status === 401 || err.status === 403) return;
    if (err.body?.code === 'P0001' || String(err.body?.message || '').toLowerCase().includes('permission denied')) {
      return;
    }
    throw err;
  }
}

async function cleanupData(ids) {
  if (!cleanup) return;
  const teamIds = Array.isArray(ids.teamIds) ? ids.teamIds.filter(Boolean) : [];
  const userIds = Array.isArray(ids.userIds) ? ids.userIds.filter(Boolean) : [];
  if (ids.runId) {
    await request('DELETE', `${restBase}/pre_users?external_ref=eq.${encodeURIComponent(ids.runId)}`, {
      headers: serviceHeaders,
    });
  }

  if (userIds.length) {
    const userIn = userIds.join(',');
    await request('DELETE', `${restBase}/trait_responses?user_id=in.(${userIn})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/skill_assessments?user_id=in.(${userIn})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/matrix_score_history?user_id=in.(${userIn})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/matrix_scores?user_id=in.(${userIn})`, {
      headers: serviceHeaders,
    });
  }
  if (teamIds.length) {
    const teamIn = teamIds.join(',');
    await request('DELETE', `${restBase}/team_synergy_scores?team_id=in.(${teamIn})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/team_members?team_id=in.(${teamIn})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/teams?id=in.(${teamIn})`, {
      headers: serviceHeaders,
    });
  }
}

async function main() {
  const runId = `smoke_${Date.now()}`;

  await adminCreateUser(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);
  await adminCreateUser(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);

  const userAuth = await signIn(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);
  const managerAuth = await signIn(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);

  const userId = userAuth.user?.id;
  const managerId = managerAuth.user?.id;
  assert(userId && managerId, 'Failed to resolve user ids from auth response.');

  const managerProfile = await getProfileById(managerId);
  const userProfile = await getProfileById(userId);
  assert(managerProfile, 'Manager profile not found.');
  assert(userProfile, 'User profile not found.');

  const prevManagerRole = managerProfile.app_role || 'manager';
  const prevUserRole = userProfile.app_role || 'user';

  let teamA = null;
  let teamB = null;

  await upsertProfileRole(managerId, 'manager');
  await upsertProfileRole(userId, 'user');

  try {
    teamA = await createTeam(`smoke_team_a_${runId}`);
    teamB = await createTeam(`smoke_team_b_${runId}`);

    await addTeamMember(teamA.id, userId, 'member');
    await addTeamMember(teamA.id, managerId, 'manager');
    await addTeamMember(teamB.id, managerId, 'manager');

    await upsertMatrixScore(userId, 12, 34);
    await upsertMatrixScore(managerId, 78, 90);
    await insertMatrixHistory(userId, 12, 34, 'smoke');
    await insertMatrixHistory(managerId, 78, 90, 'smoke');
    await upsertTeamSynergy(teamA.id, 55);
    await upsertTeamSynergy(teamB.id, 66);

    const sampleQuestions = await getWithToken(
      managerAuth.access_token,
      'trait_questions?select=id&limit=1'
    );
    const sampleQuestionId = sampleQuestions?.[0]?.id;
    assert(sampleQuestionId, 'Failed to fetch trait question id.');

    await requestWithToken('POST', 'trait_responses', managerAuth.access_token, {
      user_id: userId,
      question_id: sampleQuestionId,
      value: 3,
      source: 'manager',
    });

    await requestWithToken('POST', 'skill_assessments', managerAuth.access_token, {
      user_id: userId,
      source: 'manager',
      summary: 'smoke manager override',
    });

    await expectForbidden(
      requestWithToken('POST', 'trait_responses', userAuth.access_token, {
        user_id: userId,
        question_id: sampleQuestionId,
        value: 3,
        source: 'manager',
      }),
      'User should not insert manager-sourced trait responses.'
    );

    await expectForbidden(
      requestWithToken('POST', 'skill_assessments', userAuth.access_token, {
        user_id: userId,
        source: 'manager',
        summary: 'should fail',
      }),
      'User should not insert manager-sourced skill assessments.'
    );

    await requestWithToken('POST', 'rpc/apply_matrix_override', managerAuth.access_token, {
      target_user_id: userId,
      new_x_score: 22,
      new_y_score: 44,
      reason: 'smoke override',
    });

    const overrideCheck = await getWithToken(
      managerAuth.access_token,
      `matrix_scores?select=x_score,y_score&user_id=eq.${userId}`
    );
    assert(
      overrideCheck.length === 1
        && Number(overrideCheck[0].x_score) === 22
        && Number(overrideCheck[0].y_score) === 44,
      'apply_matrix_override should update matrix_scores.'
    );

    await requestWithToken('POST', 'rpc/apply_matrix_approve', managerAuth.access_token, {
      target_user_id: userId,
      reason: 'smoke approve',
    });

    const userTeams = await getWithToken(
      userAuth.access_token,
      `teams?select=id,name&name=like.*${runId}*`
    );
    assert(userTeams.length === 1, 'User should see only their team.');

    const managerTeams = await getWithToken(
      managerAuth.access_token,
      `teams?select=id,name&name=like.*${runId}*`
    );
    assert(managerTeams.length === 2, 'Manager should see both teams.');

    const userTeamB = await getWithToken(
      userAuth.access_token,
      `team_members?select=team_id&team_id=eq.${teamB.id}`
    );
    assert(userTeamB.length === 0, 'User should not see members of other teams.');

    const userSeesManagerScore = await getWithToken(
      userAuth.access_token,
      `matrix_scores?select=user_id&user_id=eq.${managerId}`
    );
    assert(userSeesManagerScore.length === 0, 'User should not see manager score.');

    const managerSeesUserScore = await getWithToken(
      managerAuth.access_token,
      `matrix_scores?select=user_id&user_id=eq.${userId}`
    );
    assert(managerSeesUserScore.length === 1, 'Manager should see user score.');

    const userSeesTeamB = await getWithToken(
      userAuth.access_token,
      `team_synergy_scores?select=team_id&team_id=eq.${teamB.id}`
    );
    assert(userSeesTeamB.length === 0, 'User should not see other team synergy.');

    await expectForbidden(
      requestWithToken('POST', 'pre_users', userAuth.access_token, {
        display_name: `forbidden_${runId}`,
        external_ref: runId,
        status: 'staged',
        created_by: userId,
      }),
      'Normal user should not create pre-users.'
    );

    await upsertProfileRole(userId, 'registrar');

    const preUsersRows = await requestWithToken(
      'POST',
      'pre_users',
      userAuth.access_token,
      {
        display_name: `pre_${runId}`,
        external_ref: runId,
        status: 'staged',
        created_by: userId,
      },
      { Prefer: 'return=representation' }
    );
    const preUser = Array.isArray(preUsersRows) && preUsersRows.length ? preUsersRows[0] : null;
    assert(preUser?.id, 'Registrar should create pre-user.');

    await requestWithToken('POST', 'pre_trait_responses', userAuth.access_token, {
      pre_user_id: preUser.id,
      question_id: sampleQuestionId,
      value: 4,
      source: 'manager',
      recorded_by: userId,
    });

    const preAssessmentRows = await requestWithToken(
      'POST',
      'pre_skill_assessments',
      userAuth.access_token,
      {
        pre_user_id: preUser.id,
        source: 'manager',
        summary: `pre-skill-${runId}`,
        recorded_by: userId,
      },
      { Prefer: 'return=representation' }
    );
    const preAssessment = Array.isArray(preAssessmentRows) && preAssessmentRows.length ? preAssessmentRows[0] : null;
    assert(preAssessment?.id, 'Registrar should create pre skill assessment.');

    await requestWithToken('POST', 'pre_skill_items', userAuth.access_token, {
      assessment_id: preAssessment.id,
      tag: `smoke-${runId}`,
      proficiency: 8,
    });

    const registrarPreUsers = await getWithToken(
      userAuth.access_token,
      `pre_users?select=id,created_by,status,mapped_user_id&id=eq.${preUser.id}`
    );
    assert(
      registrarPreUsers.length === 1
        && registrarPreUsers[0].created_by === userId
        && registrarPreUsers[0].mapped_user_id == null,
      'Registrar should read own pre-user before mapping.'
    );

    await requestWithToken('POST', 'rpc/map_pre_user_to_account', managerAuth.access_token, {
      target_pre_user_id: preUser.id,
      target_user_id: managerId,
      reason: runId,
    });

    const mappedPreUsers = await getWithToken(
      managerAuth.access_token,
      `pre_users?select=id,status,mapped_user_id&id=eq.${preUser.id}`
    );
    assert(
      mappedPreUsers.length === 1
        && mappedPreUsers[0].status === 'mapped'
        && mappedPreUsers[0].mapped_user_id === managerId,
      'Manager should map pre-user to target account.'
    );

    const mappingHistoryRows = await getWithToken(
      managerAuth.access_token,
      `pre_user_mapping_history?select=id,pre_user_id,mapped_user_id,reason&pre_user_id=eq.${preUser.id}&reason=eq.${runId}&limit=1`
    );
    assert(mappingHistoryRows.length === 1, 'Manager should read pre-user mapping history.');

    await expectForbiddenOrEmpty(
      requestWithToken(
        'PATCH',
        `pre_users?id=eq.${preUser.id}`,
        userAuth.access_token,
        { status: 'archived' },
        { Prefer: 'return=representation' }
      ),
      'Registrar should not update mapped pre-user.'
    );

    await upsertProfileRole(userId, 'user');

    await expectForbiddenOrEmpty(
      getWithToken(
        userAuth.access_token,
        `pre_user_mapping_history?select=id,pre_user_id&pre_user_id=eq.${preUser.id}&limit=1`
      ),
      'Normal user should not read pre-user mapping history.'
    );

    console.log('RLS smoke tests passed.');
  } finally {
    await upsertProfileRole(userId, prevUserRole);
    await upsertProfileRole(managerId, prevManagerRole);
    await cleanupData({
      teamIds: [teamA?.id, teamB?.id],
      userIds: [userId, managerId],
      runId,
    });
  }
}

main().catch((err) => {
  console.error('RLS smoke tests failed.');
  console.error(err.body || err.message || err);
  process.exit(1);
});
