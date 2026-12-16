#!/usr/bin/env node
// 배포된 account-access Edge Function + signup_allowlist 동작 검증.
// 주의: 허용 목록에 넣은 임시 주소(@example.com)로 초대 메일 발송을 1회 시도한다(SMTP 설정 시 실제 발송 시도).
// qa:smoke(운영 파일럿 대상일 수 있음)에는 포함하지 않는다. CI는 로컬 스택(메일은 Mailpit)에서 실행한다.
// 수동 실행: `npm --prefix demo run qa:account-access`.

import crypto from 'node:crypto';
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
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing env vars:', missing.join(', '));
  process.exit(1);
}

const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const functionUrl = (process.env.ACCOUNT_ACCESS_FUNCTION_URL || `${baseUrl}/functions/v1/account-access`).replace(/\/$/, '');
const restBase = `${baseUrl}/rest/v1`;
const authBase = `${baseUrl}/auth/v1`;

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
};
const anonHeaders = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  'Content-Type': 'application/json',
};

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function call(method, url, headers, body) {
  const res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

const runId = crypto.randomBytes(4).toString('hex');
const allowedEmail = `smoke_access_${runId}@example.com`;
const strangerEmail = `smoke_stranger_${runId}@example.com`;
const createdEmails = [allowedEmail, strangerEmail];

async function findAuthUser(email) {
  const res = await call('GET', `${authBase}/admin/users?per_page=1000`, serviceHeaders);
  assert(res.ok, `Failed to list auth users (HTTP ${res.status}).`);
  return (res.data?.users || []).find((u) => String(u.email || '').toLowerCase() === email.toLowerCase()) || null;
}

async function getAllowlistRow(email) {
  const res = await call(
    'GET',
    `${restBase}/signup_allowlist?select=email,request_count,last_request_at&email=eq.${encodeURIComponent(email)}`,
    serviceHeaders,
  );
  assert(res.ok, `Failed to read signup_allowlist (HTTP ${res.status}). Apply docs/specs/account-access-update-2026-12-07.sql first.`);
  return res.data?.[0] || null;
}

async function cleanup() {
  for (const email of createdEmails) {
    await call('DELETE', `${restBase}/signup_allowlist?email=eq.${encodeURIComponent(email)}`, serviceHeaders);
    try {
      const user = await findAuthUser(email);
      if (user?.id) {
        await call('DELETE', `${authBase}/admin/users/${user.id}`, serviceHeaders);
      }
    } catch {
      // best-effort cleanup
    }
  }
}

async function main() {
  // 0) 테이블 존재 확인
  await getAllowlistRow(allowedEmail);

  // 1) 잘못된 이메일 형식은 400
  const invalid = await call('POST', functionUrl, anonHeaders, { email: 'not-an-email' });
  assert(invalid.status === 400, `Invalid email should be 400, got ${invalid.status}.`);

  // 2) 허용되지 않은 이메일: 응답은 동일(200), 허용 목록/계정 모두 생성되지 않음
  const stranger = await call('POST', functionUrl, anonHeaders, { email: strangerEmail });
  assert(stranger.status === 200 && stranger.data?.ok === true, `Non-allowlisted email should get the neutral 200, got ${stranger.status}.`);
  assert((await getAllowlistRow(strangerEmail)) === null, 'Non-allowlisted email must not be added to the allowlist.');
  assert((await findAuthUser(strangerEmail)) === null, 'Non-allowlisted email must not create an auth user.');

  // 3) 허용된 이메일(대소문자 섞어서 요청): 요청 이력이 1회로 기록됨
  const insert = await call('POST', `${restBase}/signup_allowlist`, { ...serviceHeaders, Prefer: 'return=representation' }, {
    email: allowedEmail,
    note: 'smoke',
  });
  assert(insert.ok, `Failed to insert allowlist row (HTTP ${insert.status}).`);
  const first = await call('POST', functionUrl, anonHeaders, { email: allowedEmail.toUpperCase() });
  assert(first.status === 200 && first.data?.ok === true, `Allowlisted email should get 200, got ${first.status}.`);
  const afterFirst = await getAllowlistRow(allowedEmail);
  assert(afterFirst?.request_count === 1, `request_count should be 1 after the first request, got ${afterFirst?.request_count}.`);

  // 4) 쿨다운: 곧바로 다시 요청해도 횟수는 늘지 않음(메일 폭주 방지)
  const second = await call('POST', functionUrl, anonHeaders, { email: allowedEmail });
  assert(second.status === 200, `Repeated request should still get 200, got ${second.status}.`);
  const afterSecond = await getAllowlistRow(allowedEmail);
  assert(afterSecond?.request_count === 1, `Cooldown should keep request_count at 1, got ${afterSecond?.request_count}.`);

  // 5) 접근 통제: anon / 일반 사용자는 허용 목록을 볼 수 없고, claim RPC도 호출할 수 없다
  const anonRead = await call('GET', `${restBase}/signup_allowlist?select=email&email=eq.${encodeURIComponent(allowedEmail)}`, anonHeaders);
  assert(!anonRead.ok || (Array.isArray(anonRead.data) && anonRead.data.length === 0), 'anon must not read signup_allowlist rows.');

  const login = await call('POST', `${authBase}/token?grant_type=password`, { apikey: anonKey, 'Content-Type': 'application/json' }, {
    email: process.env.TEST_USER_EMAIL,
    password: process.env.TEST_USER_PASSWORD,
  });
  assert(login.ok && login.data?.access_token, `Test user login failed (HTTP ${login.status}).`);
  const userRead = await call(
    'GET',
    `${restBase}/signup_allowlist?select=email&email=eq.${encodeURIComponent(allowedEmail)}`,
    { apikey: anonKey, Authorization: `Bearer ${login.data.access_token}`, 'Content-Type': 'application/json' },
  );
  assert(!userRead.ok || (Array.isArray(userRead.data) && userRead.data.length === 0), 'Non-admin user must not read signup_allowlist rows.');

  const anonClaim = await call('POST', `${restBase}/rpc/claim_signup_request`, anonHeaders, { target_email: allowedEmail });
  assert(!anonClaim.ok, 'anon must not be able to call claim_signup_request.');

  console.log('Account access smoke tests passed.');
}

let failed = false;
try {
  await main();
} catch (err) {
  failed = true;
  console.error('Account access smoke tests failed.');
  console.error(err?.message || err);
} finally {
  if ((process.env.SMOKE_CLEANUP || 'true').toLowerCase() !== 'false') {
    await cleanup();
  }
}
process.exit(failed ? 1 : 0);
