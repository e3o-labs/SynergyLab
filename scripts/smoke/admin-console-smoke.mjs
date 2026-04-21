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

function authHeaders(token, extra = {}) {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function requestWithToken(method, pathName, token, body, extraHeaders) {
  return request(method, `${restBase}/${pathName}`, {
    headers: authHeaders(token, extraHeaders),
    body,
  });
}

function firstRow(data) {
  return Array.isArray(data) ? (data[0] ?? null) : data;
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
  const rows = await request('GET', `${restBase}/profiles?select=id,app_role,status&id=eq.${userId}`, {
    headers: serviceHeaders,
  });
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

async function setProfileRole(userId, appRole) {
  return request('PATCH', `${restBase}/profiles?id=eq.${userId}`, {
    headers: serviceHeaders,
    body: { app_role: appRole },
  });
}

async function setProfileStatus(userId, status) {
  return request('PATCH', `${restBase}/profiles?id=eq.${userId}`, {
    headers: serviceHeaders,
    body: { status },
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

async function cleanupData({ teamId, targetUserId, reason }) {
  if (!cleanup) return;
  if (teamId) {
    await request('DELETE', `${restBase}/team_members?team_id=eq.${teamId}`, { headers: serviceHeaders });
    await request('DELETE', `${restBase}/teams?id=eq.${teamId}`, { headers: serviceHeaders });
  }
  await request('DELETE', `${restBase}/pre_users?external_ref=eq.${encodeURIComponent(reason)}`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/admin_audit_log?reason=eq.${encodeURIComponent(reason)}`, {
    headers: serviceHeaders,
  });
  await request('DELETE', `${restBase}/matrix_scores?user_id=eq.${targetUserId}`, { headers: serviceHeaders });
}

async function main() {
  const runId = `admin_smoke_${Date.now()}`;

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
  const prevUserStatus = userProfile.status || 'active';
  await setProfileRole(userId, 'user');
  await setProfileRole(managerId, 'admin');

  let teamId = null;
  try {
    const teamRows = await requestWithToken(
      'POST',
      'teams',
      managerAuth.access_token,
      { name: `admin_smoke_team_${runId}`, purpose: 'admin smoke', status: 'active' },
      { Prefer: 'return=representation' }
    );
    const team = Array.isArray(teamRows) && teamRows.length ? teamRows[0] : null;
    assert(team?.id, 'Failed to create team as admin.');
    teamId = team.id;

    const updatedRows = await requestWithToken(
      'PATCH',
      `teams?id=eq.${team.id}`,
      managerAuth.access_token,
      { purpose: 'admin smoke updated' },
      { Prefer: 'return=representation' }
    );
    const updatedTeam = Array.isArray(updatedRows) && updatedRows.length ? updatedRows[0] : null;
    assert(updatedTeam?.purpose === 'admin smoke updated', 'Failed to update team as admin.');

    await requestWithToken(
      'POST',
      'team_members?on_conflict=team_id,user_id',
      managerAuth.access_token,
      {
        team_id: team.id,
        user_id: userId,
        role_in_team: 'member',
        is_active: true,
        joined_at: new Date().toISOString(),
        removed_at: null,
      },
      { Prefer: 'resolution=merge-duplicates,return=representation' }
    );

    const memberRows = await requestWithToken(
      'GET',
      `team_members?select=user_id,is_active&team_id=eq.${team.id}&user_id=eq.${userId}&is_active=eq.true`,
      managerAuth.access_token
    );
    assert(Array.isArray(memberRows) && memberRows.length === 1, 'Failed to verify team member add flow.');

    const managerSynergyReport = await requestWithToken(
      'POST',
      'rpc/get_team_synergy_report',
      managerAuth.access_token,
      { target_team_id: team.id }
    );
    assert(
      managerSynergyReport?.team?.team_id === team.id,
      'Failed to fetch team synergy report as admin.'
    );

    const memberSynergyReport = await requestWithToken(
      'POST',
      'rpc/get_team_synergy_report',
      userAuth.access_token,
      { target_team_id: team.id }
    );
    assert(
      memberSynergyReport?.team?.team_id === team.id,
      'Failed to fetch team synergy report as team member.'
    );

    const recomputeResult = await requestWithToken(
      'POST',
      'rpc/recompute_team_synergy_report',
      managerAuth.access_token,
      { target_team_id: team.id, reason: runId }
    );
    assert(
      recomputeResult?.saved === true && recomputeResult?.team_id === team.id,
      'Failed to recompute team synergy report as admin.'
    );

    const synergyHistoryRows = await requestWithToken(
      'GET',
      `team_synergy_history?select=id,team_id,score_total,reason&team_id=eq.${team.id}&reason=eq.${runId}&limit=1`,
      managerAuth.access_token
    );
    assert(
      Array.isArray(synergyHistoryRows) && synergyHistoryRows.length === 1,
      'Failed to verify team synergy history flow.'
    );

    await expectForbidden(
      requestWithToken(
        'POST',
        'pre_users',
        userAuth.access_token,
        {
          display_name: `forbidden_${runId}`,
          status: 'staged',
          external_ref: runId,
          created_by: userId,
        },
        { Prefer: 'return=representation' }
      ),
      'Normal user should not create pre-user.'
    );

    const preUserRows = await requestWithToken(
      'POST',
      'pre_users',
      managerAuth.access_token,
      {
        display_name: `pre_${runId}`,
        status: 'staged',
        external_ref: runId,
        created_by: managerId,
      },
      { Prefer: 'return=representation' }
    );
    const preUser = Array.isArray(preUserRows) && preUserRows.length ? preUserRows[0] : null;
    assert(preUser?.id, 'Failed to create pre-user as admin.');

    await expectForbidden(
      requestWithToken(
        'POST',
        'rpc/issue_public_intake_invite',
        userAuth.access_token,
        {
          target_pre_user_id: preUser.id,
          expires_in_hours: 24,
          max_submission_count: 1,
        }
      ),
      'Normal user should not issue public intake invite.'
    );

    const inviteIssueResult = firstRow(await requestWithToken(
      'POST',
      'rpc/issue_public_intake_invite',
      managerAuth.access_token,
      {
        target_pre_user_id: preUser.id,
        expires_in_hours: 24,
        max_submission_count: 1,
      }
    ));
    assert(
      inviteIssueResult?.invite_id && inviteIssueResult?.plain_token,
      'Failed to issue public intake invite as admin.'
    );

    const intakeSummary = await requestWithToken(
      'POST',
      'rpc/get_pre_user_public_intake_summary',
      managerAuth.access_token,
      { target_pre_user_id: preUser.id }
    );
    assert(
      intakeSummary?.invite?.id === inviteIssueResult.invite_id
        && intakeSummary?.invite?.status === 'issued'
        && intakeSummary?.submission_count_total === 0,
      'Failed to verify public intake summary after invite issue.'
    );

    const emptySubmissionDetail = await requestWithToken(
      'POST',
      'rpc/get_pre_user_public_submission_detail',
      managerAuth.access_token,
      { target_pre_user_id: preUser.id }
    );
    assert(
      emptySubmissionDetail?.pre_user_id === preUser.id
        && emptySubmissionDetail?.submission === null,
      'Failed to verify empty public intake submission detail state.'
    );

    await expectForbidden(
      requestWithToken(
        'POST',
        'rpc/get_pre_user_public_intake_summary',
        userAuth.access_token,
        { target_pre_user_id: preUser.id }
      ),
      'Normal user should not read pre-user public intake summary.'
    );

    await expectForbidden(
      requestWithToken(
        'POST',
        'rpc/get_pre_user_public_submission_detail',
        userAuth.access_token,
        { target_pre_user_id: preUser.id }
      ),
      'Normal user should not read pre-user public intake submission detail.'
    );

    await requestWithToken(
      'POST',
      'rpc/revoke_public_intake_invite',
      managerAuth.access_token,
      {
        target_invite_id: inviteIssueResult.invite_id,
        reason: runId,
      }
    );

    const revokedSummary = await requestWithToken(
      'POST',
      'rpc/get_pre_user_public_intake_summary',
      managerAuth.access_token,
      { target_pre_user_id: preUser.id }
    );
    assert(
      revokedSummary?.invite?.id === inviteIssueResult.invite_id
        && revokedSummary?.invite?.status === 'revoked',
      'Failed to verify public intake revoke flow.'
    );

    await requestWithToken(
      'POST',
      'rpc/map_pre_user_to_account',
      managerAuth.access_token,
      {
        target_pre_user_id: preUser.id,
        target_user_id: userId,
        reason: runId,
      }
    );

    const mappedPreUserRows = await requestWithToken(
      'GET',
      `pre_users?select=id,status,mapped_user_id&id=eq.${preUser.id}&limit=1`,
      managerAuth.access_token
    );
    assert(
      Array.isArray(mappedPreUserRows)
        && mappedPreUserRows.length === 1
        && mappedPreUserRows[0].status === 'mapped'
        && mappedPreUserRows[0].mapped_user_id === userId,
      'Failed to map pre-user to account as admin.'
    );

    const preMapHistoryRows = await requestWithToken(
      'GET',
      `pre_user_mapping_history?select=id,pre_user_id,mapped_user_id,reason&pre_user_id=eq.${preUser.id}&reason=eq.${runId}&limit=1`,
      managerAuth.access_token
    );
    assert(
      Array.isArray(preMapHistoryRows) && preMapHistoryRows.length === 1,
      'Failed to verify pre-user mapping history flow.'
    );

    const userPatchRows = await requestWithToken(
      'PATCH',
      `profiles?id=eq.${userId}`,
      managerAuth.access_token,
      { status: 'inactive' },
      { Prefer: 'return=representation' }
    );
    const patchedUser = Array.isArray(userPatchRows) && userPatchRows.length ? userPatchRows[0] : null;
    assert(patchedUser?.status === 'inactive', 'Failed to update user status as admin.');

    await requestWithToken('POST', 'rpc/apply_matrix_approve', managerAuth.access_token, {
      target_user_id: userId,
      reason: runId,
    });

    const auditRows = await requestWithToken(
      'GET',
      `admin_audit_log?select=id,action,target_id,reason&action=eq.approve&target_id=eq.${userId}&reason=eq.${runId}&limit=1`,
      managerAuth.access_token
    );
    assert(Array.isArray(auditRows) && auditRows.length === 1, 'Failed to verify admin audit log flow.');

    await expectForbiddenOrEmpty(
      requestWithToken(
        'GET',
        `admin_audit_log?select=id,target_id,reason&reason=eq.${runId}&target_id=eq.${userId}&limit=1`,
        userAuth.access_token
      ),
      'Normal user should not read admin audit logs.'
    );

    await expectForbidden(
      requestWithToken(
        'POST',
        'rpc/recompute_team_synergy_report',
        userAuth.access_token,
        { target_team_id: team.id, reason: runId }
      ),
      'Normal user should not recompute team synergy report.'
    );

    console.log('Admin console smoke tests passed.');
  } finally {
    await setProfileStatus(userId, prevUserStatus);
    await setProfileRole(userId, prevUserRole);
    await setProfileRole(managerId, prevManagerRole);
    await cleanupData({ teamId, targetUserId: userId, reason: runId });
  }
}

main().catch((err) => {
  console.error('Admin console smoke tests failed.');
  console.error(err.body || err.message || err);
  process.exit(1);
});
