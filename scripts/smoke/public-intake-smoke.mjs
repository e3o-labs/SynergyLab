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
const publicIntakeBase = (
  process.env.PUBLIC_INTAKE_BASE_URL
  || `${baseUrl}/functions/v1/public-intake`
).replace(/\/$/, '');

const restBase = `${baseUrl}/rest/v1`;
const authBase = `${baseUrl}/auth/v1`;

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
};

const publicHeaders = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  'Content-Type': 'application/json',
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function firstRow(data) {
  return Array.isArray(data) ? (data[0] ?? null) : data;
}

async function request(method, url, { headers, body, allowStatuses } = {}) {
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
  if (!res.ok && !allowStatuses?.includes(res.status)) {
    const err = new Error(`HTTP ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return { status: res.status, data };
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
  const { data } = await request(method, `${restBase}/${pathName}`, {
    headers: authHeaders(token, extraHeaders),
    body,
  });
  return data;
}

async function adminCreateUser(email, password) {
  try {
    const { data } = await request('POST', `${authBase}/admin/users`, {
      headers: serviceHeaders,
      body: { email, password, email_confirm: true },
    });
    return data;
  } catch (err) {
    if (err.status === 422) return null;
    throw err;
  }
}

async function signIn(email, password) {
  const { data } = await request('POST', `${authBase}/token?grant_type=password`, {
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: { email, password },
  });
  return data;
}

async function getProfileById(userId) {
  const { data } = await request('GET', `${restBase}/profiles?select=id,app_role&id=eq.${userId}`, {
    headers: serviceHeaders,
  });
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function setProfileRole(userId, appRole) {
  await request('PATCH', `${restBase}/profiles?id=eq.${userId}`, {
    headers: serviceHeaders,
    body: { app_role: appRole },
  });
}

async function cleanupData(reason) {
  if (!cleanup) return;
  await request('DELETE', `${restBase}/admin_audit_log?reason=eq.${encodeURIComponent(reason)}`, {
    headers: serviceHeaders,
    allowStatuses: [404],
  });
  await request('DELETE', `${restBase}/pre_users?external_ref=eq.${encodeURIComponent(reason)}`, {
    headers: serviceHeaders,
  });
}

function buildSmokeSkills(runId) {
  const suffix = runId.slice(-6);
  return [
    { tag: `analysis${suffix}`, proficiency: 7 },
    { tag: `facil${suffix}`, proficiency: 8 },
    { tag: `delivery${suffix}`, proficiency: 6 },
  ];
}

function buildSmokeAxObservations(runId) {
  const suffix = runId.slice(-6);
  return [
    {
      capability_key: 'ai_workflow_fluency',
      prompt_text: 'AI 도구를 업무 흐름에 맞게 선택하고 결과물을 실제 산출물로 연결한다.',
      value: 4,
      evidence_note: `smoke workflow ${suffix}`,
      source: 'self_report',
      model_version: 'ax-capability-v1',
    },
    {
      capability_key: 'automation_judgment',
      prompt_text: '반복 업무를 자동화할 때 비용, 위험, 사람 검토 필요성을 함께 판단한다.',
      value: 3,
      evidence_note: `smoke automation ${suffix}`,
      source: 'self_report',
      model_version: 'ax-capability-v1',
    },
    {
      capability_key: 'ai_output_evaluation',
      prompt_text: 'AI 결과를 그대로 쓰지 않고 근거, 오류, 보안/품질 위험을 확인한다.',
      value: 5,
      evidence_note: `smoke review ${suffix}`,
      source: 'self_report',
      model_version: 'ax-capability-v1',
    },
  ];
}

async function main() {
  const runId = `public_intake_smoke_${Date.now()}`;
  const respondentName = `Responder ${runId.slice(-6)}`;

  await adminCreateUser(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);
  const managerAuth = await signIn(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);
  const managerId = managerAuth.user?.id;
  assert(managerId, 'Failed to resolve manager id from auth response.');

  const managerProfile = await getProfileById(managerId);
  assert(managerProfile, 'Manager profile not found.');

  const prevManagerRole = managerProfile.app_role || 'manager';
  await setProfileRole(managerId, 'admin');

  try {
    const preUser = firstRow(await requestWithToken(
      'POST',
      'pre_users',
      managerAuth.access_token,
      {
        display_name: `public_${runId}`,
        status: 'staged',
        external_ref: runId,
        created_by: managerId,
      },
      { Prefer: 'return=representation' }
    ));
    assert(preUser?.id, 'Failed to create pre-user for public intake smoke.');

    const issuedInvite = firstRow(await requestWithToken(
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
      issuedInvite?.invite_id && issuedInvite?.plain_token,
      'Failed to issue public intake invite.'
    );

    const publicUrl = `${publicIntakeBase}/${encodeURIComponent(issuedInvite.plain_token)}`;
    const linkResult = await request('GET', publicUrl, {
      headers: publicHeaders,
    });
    const questions = Array.isArray(linkResult.data?.survey?.questions)
      ? linkResult.data.survey.questions
      : [];
    assert(linkResult.data?.invite?.id === issuedInvite.invite_id, 'Public link resolve returned unexpected invite.');
    assert(questions.length > 0, 'Public link resolve returned no survey questions.');
    assert(
      questions.every((question) => question.prompt_text && question.prompt_left && question.prompt_right),
      'Public link resolve did not expose respondent-facing question prompts.'
    );
    assert(
      questions.every((question) => (
        Object.prototype.hasOwnProperty.call(question, 'construct_key')
        && Object.prototype.hasOwnProperty.call(question, 'interpretation_note')
      )),
      'Public link resolve did not expose AEB question metadata fields.'
    );

    const responses = questions.map((question, index) => ({
      question_id: question.id,
      value: (index % 5) + 1,
    }));
    const axObservations = buildSmokeAxObservations(runId);

    const submitResult = await request('POST', `${publicUrl}/submit`, {
      headers: {
        ...publicHeaders,
        'user-agent': 'public-intake-smoke',
      },
      body: {
        respondent_name: respondentName,
        responses,
        skills: buildSmokeSkills(runId),
        ax_observations: axObservations,
        consent_version: 'smoke-v1',
      },
    });
    assert(
      submitResult.status === 201
        && submitResult.data?.accepted === true
        && submitResult.data?.invite_id === issuedInvite.invite_id,
      'Public intake submit did not return the expected acceptance payload.'
    );

    const summary = await requestWithToken(
      'POST',
      'rpc/get_pre_user_public_intake_summary',
      managerAuth.access_token,
      { target_pre_user_id: preUser.id }
    );
    assert(
      summary?.invite?.id === issuedInvite.invite_id
        && summary?.invite?.status === 'submitted'
        && summary?.submission_count_total === 1,
      'Public intake summary did not reflect submitted invite state.'
    );
    assert(
      summary?.latest_submission?.id === submitResult.data?.submission_id
        && summary?.latest_submission?.respondent_name === respondentName
        && summary?.latest_submission?.ax_observation_count === axObservations.length
        && summary?.latest_self_scores?.submission_id === submitResult.data?.submission_id,
      'Public intake summary did not expose the accepted submission preview.'
    );

    const detail = await requestWithToken(
      'POST',
      'rpc/get_pre_user_public_submission_detail',
      managerAuth.access_token,
      { target_pre_user_id: preUser.id }
    );
    assert(
      detail?.submission?.id === submitResult.data?.submission_id
        && detail?.submission?.respondent_name === respondentName,
      'Public intake detail did not expose the accepted submission metadata.'
    );
    assert(
      Array.isArray(detail?.responses) && detail.responses.length === questions.length,
      'Public intake detail did not expose the accepted survey response set.'
    );
    assert(
      detail.responses.every((response) => response.prompt_text && response.prompt_left && response.prompt_right),
      'Public intake detail did not expose respondent-facing question prompt metadata.'
    );
    assert(
      Array.isArray(detail?.skills) && detail.skills.length === 3,
      'Public intake detail did not expose the accepted skill items.'
    );
    assert(
      detail?.submission?.ax_observation_count === axObservations.length
        && Array.isArray(detail?.ax_observations)
        && detail.ax_observations.length === axObservations.length,
      'Public intake detail did not expose the accepted AX observations.'
    );

    const closedLinkResult = await request('GET', publicUrl, {
      headers: publicHeaders,
      allowStatuses: [410],
    });
    assert(
      closedLinkResult.status === 410
        && closedLinkResult.data?.error?.code === 'submitted',
      'Submitted public link did not close as expected.'
    );

    console.log('Public intake smoke tests passed.');
  } finally {
    await setProfileRole(managerId, prevManagerRole);
    await cleanupData(runId);
  }
}

function formatError(err) {
  if (err?.body) return err.body;
  if (err?.cause) return `${err.message || 'Error'}: ${err.cause.message || err.cause}`;
  return err?.message || err;
}

main().catch((err) => {
  console.error('Public intake smoke tests failed.');
  console.error(formatError(err));
  process.exit(1);
});
