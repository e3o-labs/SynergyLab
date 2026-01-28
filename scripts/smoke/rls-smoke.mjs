#!/usr/bin/env node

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

async function cleanupData(ids) {
  if (!cleanup) return;
  const teamIds = ids.teamIds.join(',');
  const userIds = ids.userIds.join(',');

  await request('DELETE', `${restBase}/team_synergy_scores?team_id=in.(${teamIds})`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/matrix_score_history?user_id=in.(${userIds})`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/matrix_scores?user_id=in.(${userIds})`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/team_members?team_id=in.(${teamIds})`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/teams?id=in.(${teamIds})`, {
    headers: serviceHeaders,
  });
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

  await upsertProfileRole(managerId, 'manager');

  const teamA = await createTeam(`smoke_team_a_${runId}`);
  const teamB = await createTeam(`smoke_team_b_${runId}`);

  await addTeamMember(teamA.id, userId, 'member');
  await addTeamMember(teamA.id, managerId, 'manager');
  await addTeamMember(teamB.id, managerId, 'manager');

  await upsertMatrixScore(userId, 12, 34);
  await upsertMatrixScore(managerId, 78, 90);
  await insertMatrixHistory(userId, 12, 34, 'smoke');
  await insertMatrixHistory(managerId, 78, 90, 'smoke');
  await upsertTeamSynergy(teamA.id, 55);
  await upsertTeamSynergy(teamB.id, 66);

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

  await cleanupData({
    teamIds: [teamA.id, teamB.id],
    userIds: [userId, managerId],
  });
}

main().catch((err) => {
  console.error('RLS smoke tests failed.');
  console.error(err.body || err.message || err);
  process.exit(1);
});
