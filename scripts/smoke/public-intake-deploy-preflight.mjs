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

const missing = required.filter((key) => !process.env[key]);
const publicPageBase = (
  process.env.PUBLIC_INTAKE_PAGE_BASE_URL
  || process.env.VITE_PUBLIC_INTAKE_PAGE_BASE_URL
  || ''
).replace(/\/$/, '');

if (!publicPageBase) {
  missing.push('PUBLIC_INTAKE_PAGE_BASE_URL or VITE_PUBLIC_INTAKE_PAGE_BASE_URL');
}

if (missing.length) {
  console.error('Missing env vars:', missing.join(', '));
  process.exit(1);
}

const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const cleanup = (process.env.SMOKE_CLEANUP || 'true').toLowerCase() !== 'false';
const publicFunctionBase = (
  process.env.PUBLIC_INTAKE_BASE_URL
  || process.env.VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL
  || process.env.VITE_PUBLIC_INTAKE_BASE_URL
  || `${baseUrl}/functions/v1/public-intake`
).replace(/\/$/, '');

const restBase = `${baseUrl}/rest/v1`;
const authBase = `${baseUrl}/auth/v1`;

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

function firstRow(data) {
  return Array.isArray(data) ? (data[0] ?? null) : data;
}

function validateVercelRewriteConfig() {
  const vercelConfigPath = path.join(repoRoot, 'demo', 'vercel.json');
  assert(fs.existsSync(vercelConfigPath), 'Missing demo/vercel.json.');

  const parsed = JSON.parse(fs.readFileSync(vercelConfigPath, 'utf8'));
  const rewrites = Array.isArray(parsed.rewrites) ? parsed.rewrites : [];
  const requiredRewrites = [
    { source: '/public/intake/:token', destination: '/index.html' },
    { source: '/public/intake/:token/', destination: '/index.html' },
  ];

  for (const expected of requiredRewrites) {
    assert(
      rewrites.some((rewrite) => (
        rewrite?.source === expected.source
        && rewrite?.destination === expected.destination
      )),
      `Missing Vercel rewrite ${expected.source} -> ${expected.destination}.`
    );
  }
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
  return { status: res.status, headers: res.headers, data, text };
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

async function assertSpaRewrite(pageUrl) {
  const result = await request('GET', pageUrl, {
    allowStatuses: [404, 410],
  });
  const contentType = result.headers.get('content-type') || '';
  const body = String(result.text || '');

  assert(
    result.status === 200,
    `Public intake page did not return HTTP 200 (${result.status}). Check the deployed SPA rewrite.`
  );
  assert(
    contentType.includes('text/html') || body.includes('<div id="root"'),
    'Public intake page did not return the SPA HTML entry.'
  );
  assert(
    body.includes('<div id="root"') || body.includes('/assets/'),
    'Public intake page HTML does not look like the built Vite app entry.'
  );
}

async function assertFunctionNoJwt(functionUrl, inviteId) {
  const result = await request('GET', functionUrl, {
    allowStatuses: [401, 403],
  });
  if (result.status === 401 || result.status === 403) {
    throw new Error(
      `Public intake Edge Function returned HTTP ${result.status} without auth. Deploy with: supabase functions deploy public-intake --no-verify-jwt`
    );
  }
  assert(
    result.status === 200,
    `Public intake Edge Function did not return HTTP 200 (${result.status}).`
  );
  assert(
    result.data?.invite?.id === inviteId,
    'Public intake Edge Function did not resolve the issued invite without auth.'
  );
  assert(
    Array.isArray(result.data?.survey?.questions) && result.data.survey.questions.length > 0,
    'Public intake Edge Function did not return survey questions without auth.'
  );
}

async function assertFunctionCorsPreflight(functionUrl) {
  const result = await request('OPTIONS', functionUrl);
  assert(result.status === 200, `Public intake OPTIONS did not return HTTP 200 (${result.status}).`);
  assert(
    (result.headers.get('access-control-allow-origin') || '') === '*',
    'Public intake OPTIONS did not return the expected CORS allow-origin header.'
  );
}

async function main() {
  validateVercelRewriteConfig();

  const runId = `public_intake_preflight_${Date.now()}`;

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
        display_name: `preflight_${runId}`,
        status: 'staged',
        external_ref: runId,
        created_by: managerId,
      },
      { Prefer: 'return=representation' }
    ));
    assert(preUser?.id, 'Failed to create pre-user for public intake preflight.');

    const issuedInvite = firstRow(await requestWithToken(
      'POST',
      'rpc/issue_public_intake_invite',
      managerAuth.access_token,
      {
        target_pre_user_id: preUser.id,
        expires_in_hours: 2,
        max_submission_count: 1,
      }
    ));
    assert(
      issuedInvite?.invite_id && issuedInvite?.plain_token,
      'Failed to issue public intake invite for deployment preflight.'
    );

    const encodedToken = encodeURIComponent(issuedInvite.plain_token);
    const pageUrl = `${publicPageBase}/${encodedToken}`;
    const functionUrl = `${publicFunctionBase}/${encodedToken}`;

    await assertSpaRewrite(pageUrl);
    await assertSpaRewrite(`${pageUrl}/`);
    await assertFunctionCorsPreflight(functionUrl);
    await assertFunctionNoJwt(functionUrl, issuedInvite.invite_id);

    console.log('Public intake deployment preflight passed.');
    console.log(`Checked SPA base: ${publicPageBase}`);
    console.log(`Checked function base: ${publicFunctionBase}`);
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
  console.error('Public intake deployment preflight failed.');
  console.error(formatError(err));
  process.exit(1);
});
