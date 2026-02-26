#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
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

async function getWithService(path) {
  return request('GET', `${restBase}/${path}`, {
    headers: serviceHeaders,
  });
}

async function ensurePreUserSchemaReady() {
  try {
    await getWithService('pre_users?select=id&limit=1');
  } catch (err) {
    const code = err?.body?.code;
    if (code === 'PGRST205') {
      throw new Error(
        'Missing pre-user schema on Supabase. Apply docs/specs/pre-user-update-2026-02-26.sql and reload schema cache before rerunning.'
      );
    }
    throw err;
  }
}

async function expectForbidden(promise, message) {
  try {
    await promise;
  } catch (err) {
    if (err.status === 401 || err.status === 403) return;
    throw err;
  }
  throw new Error(message);
}

async function expectErrorContains(promise, expectedSubstrings, message) {
  const expected = Array.isArray(expectedSubstrings)
    ? expectedSubstrings
    : [expectedSubstrings];
  try {
    await promise;
  } catch (err) {
    const rawBody = typeof err.body === 'string'
      ? err.body
      : JSON.stringify(err.body || {});
    const mergedError = `${err.message || ''} ${rawBody}`.toLowerCase();
    const matched = expected.some((token) => mergedError.includes(String(token).toLowerCase()));
    if (matched) return;
    throw new Error(`${message} (unexpected error: ${mergedError})`);
  }
  throw new Error(message);
}

async function cleanupData(ids) {
  for (const [userId, appRole] of Object.entries(ids.restoreRoles || {})) {
    await upsertProfileRole(userId, appRole);
  }

  if (!cleanup) return;
  if (ids.userIds?.length) {
    const userIds = ids.userIds.join(',');
    await request('DELETE', `${restBase}/trait_responses?user_id=in.(${userIds})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/skill_assessments?user_id=in.(${userIds})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/matrix_score_history?user_id=in.(${userIds})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/matrix_scores?user_id=in.(${userIds})`, {
      headers: serviceHeaders,
    });
  }

  if (ids.teamIds?.length) {
    const teamIds = ids.teamIds.join(',');
    await request('DELETE', `${restBase}/team_synergy_scores?team_id=in.(${teamIds})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/team_members?team_id=in.(${teamIds})`, {
      headers: serviceHeaders,
    });
    await request('DELETE', `${restBase}/teams?id=in.(${teamIds})`, {
      headers: serviceHeaders,
    });
  }

  if (ids.runId) {
    try {
      await request('DELETE', `${restBase}/pre_users?external_ref=like.*${ids.runId}*`, {
        headers: serviceHeaders,
      });
    } catch (err) {
      if (err?.body?.code !== 'PGRST205') {
        throw err;
      }
    }
  }
}

async function main() {
  const runId = `smoke_${Date.now()}`;
  let cleanupContext = null;

  try {
    await adminCreateUser(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);
    await adminCreateUser(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);

    const userAuth = await signIn(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);
    const managerAuth = await signIn(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);

    const userId = userAuth.user?.id;
    const managerId = managerAuth.user?.id;
    assert(userId && managerId, 'Failed to resolve user ids from auth response.');

    const roleRows = await getWithService(
      `profiles?select=id,app_role&id=in.(${userId},${managerId})`
    );
    const restoreRoles = {};
    for (const row of roleRows || []) {
      if (row?.id && row?.app_role) {
        restoreRoles[row.id] = row.app_role;
      }
    }
    restoreRoles[userId] = restoreRoles[userId] || 'user';
    restoreRoles[managerId] = restoreRoles[managerId] || 'manager';

    cleanupContext = {
      runId,
      teamIds: [],
      userIds: [userId, managerId],
      restoreRoles,
    };

    await upsertProfileRole(userId, 'user');
    await upsertProfileRole(managerId, 'manager');
    await ensurePreUserSchemaReady();

    const teamA = await createTeam(`smoke_team_a_${runId}`);
    const teamB = await createTeam(`smoke_team_b_${runId}`);
    cleanupContext.teamIds = [teamA.id, teamB.id];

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

    const managerPreUserRows = await requestWithToken(
      'POST',
      'pre_users',
      managerAuth.access_token,
      {
        display_name: `smoke_pre_manager_${runId}`,
        email: `${runId}_manager@example.com`,
        external_ref: `${runId}_manager`,
        organization: 'smoke',
        status: 'staged',
        created_by: managerId,
      },
      { Prefer: 'return=representation' }
    );
    const managerPreUserId = managerPreUserRows?.[0]?.id;
    assert(managerPreUserId, 'Manager should create pre_users row.');

    await requestWithToken('POST', 'pre_trait_responses', managerAuth.access_token, {
      pre_user_id: managerPreUserId,
      question_id: sampleQuestionId,
      value: 5,
      source: 'manager',
      recorded_by: managerId,
    });

    const preSkillSummary = `smoke_pre_map_${runId}`;
    const managerPreAssessmentRows = await requestWithToken(
      'POST',
      'pre_skill_assessments',
      managerAuth.access_token,
      {
        pre_user_id: managerPreUserId,
        source: 'manager',
        summary: preSkillSummary,
        recorded_by: managerId,
      },
      { Prefer: 'return=representation' }
    );
    const managerPreAssessmentId = managerPreAssessmentRows?.[0]?.id;
    assert(managerPreAssessmentId, 'Manager should create pre_skill_assessments row.');

    await requestWithToken('POST', 'pre_skill_items', managerAuth.access_token, {
      assessment_id: managerPreAssessmentId,
      tag: 'smoke-pre-skill',
      proficiency: 7,
    });

    await expectForbidden(
      requestWithToken('POST', 'pre_users', userAuth.access_token, {
        display_name: `smoke_pre_user_${runId}`,
        external_ref: `${runId}_user_forbidden`,
        status: 'staged',
        created_by: userId,
      }),
      'General user should not create pre_users.'
    );

    await upsertProfileRole(userId, 'registrar');

    const registrarPreUserRows = await requestWithToken(
      'POST',
      'pre_users',
      userAuth.access_token,
      {
        display_name: `smoke_pre_registrar_${runId}`,
        email: `${runId}_registrar@example.com`,
        external_ref: `${runId}_registrar`,
        organization: 'smoke',
        status: 'staged',
        created_by: userId,
      },
      { Prefer: 'return=representation' }
    );
    const registrarPreUserId = registrarPreUserRows?.[0]?.id;
    assert(registrarPreUserId, 'Registrar should create pre_users row.');

    await expectForbidden(
      requestWithToken('POST', 'rpc/map_pre_user_to_account', userAuth.access_token, {
        target_pre_user_id: managerPreUserId,
        target_user_id: userId,
        reason: 'should fail',
      }),
      'Registrar should not run map_pre_user_to_account.'
    );

    await requestWithToken('POST', 'rpc/map_pre_user_to_account', managerAuth.access_token, {
      target_pre_user_id: managerPreUserId,
      target_user_id: userId,
      reason: 'smoke mapping',
    });

    await expectErrorContains(
      requestWithToken('POST', 'rpc/map_pre_user_to_account', managerAuth.access_token, {
        target_pre_user_id: managerPreUserId,
        target_user_id: managerId,
        reason: 'should fail already mapped',
      }),
      'pre user already mapped',
      'Manager should not map an already mapped pre-user.'
    );

    await expectErrorContains(
      requestWithToken('POST', 'rpc/map_pre_user_to_account', managerAuth.access_token, {
        target_pre_user_id: randomUUID(),
        target_user_id: userId,
        reason: 'should fail missing pre-user',
      }),
      'pre user not found',
      'Manager should get not-found error for unknown pre-user id.'
    );

    await expectErrorContains(
      requestWithToken('POST', 'rpc/map_pre_user_to_account', managerAuth.access_token, {
        target_pre_user_id: registrarPreUserId,
        target_user_id: randomUUID(),
        reason: 'should fail missing target user',
      }),
      'target user not found',
      'Manager should get not-found error for unknown target user id.'
    );

    const mappedPreUser = await getWithToken(
      managerAuth.access_token,
      `pre_users?select=id,status,mapped_user_id&id=eq.${managerPreUserId}`
    );
    assert(
      mappedPreUser?.length === 1
        && mappedPreUser[0].status === 'mapped'
        && mappedPreUser[0].mapped_user_id === userId,
      'Manager mapping should set pre_user status and mapped_user_id.'
    );

    const mappedTraitRows = await getWithToken(
      managerAuth.access_token,
      `trait_responses?select=id&user_id=eq.${userId}&question_id=eq.${sampleQuestionId}&value=eq.5&source=eq.manager`
    );
    assert(mappedTraitRows.length >= 1, 'Mapping should move pre_trait_responses into trait_responses.');

    const mappedSkillRows = await getWithToken(
      managerAuth.access_token,
      `skill_assessments?select=id&user_id=eq.${userId}&summary=eq.${encodeURIComponent(preSkillSummary)}`
    );
    assert(mappedSkillRows.length >= 1, 'Mapping should move pre_skill_assessments into skill_assessments.');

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

    await upsertProfileRole(userId, 'user');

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

    console.log('RLS smoke tests passed.');
  } finally {
    if (cleanupContext) {
      await cleanupData(cleanupContext);
    }
  }
}

main().catch((err) => {
  console.error('RLS smoke tests failed.');
  console.error(err.body || err.message || err);
  process.exit(1);
});
