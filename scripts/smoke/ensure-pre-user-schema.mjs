#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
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
if (!process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.VITE_SUPABASE_SERVICE_ROLE_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;
}

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing env vars:', missing.join(', '));
  process.exit(1);
}

const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const sqlPath = path.join(repoRoot, 'docs', 'specs', 'pre-user-update-2026-02-26.sql');
const restBase = `${baseUrl}/rest/v1`;

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
};

async function request(method, url, headers = {}) {
  const res = await fetch(url, { method, headers });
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

async function hasPreUserSchema() {
  try {
    await request('GET', `${restBase}/pre_users?select=id&limit=1`, serviceHeaders);
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST205') {
      return false;
    }
    throw err;
  }
}

function resolvePsqlCommand() {
  return process.platform === 'win32' ? 'psql.exe' : 'psql';
}

function applyPreUserSql() {
  if (!fs.existsSync(sqlPath)) {
    throw new Error(`SQL file not found: ${sqlPath}`);
  }
  const dbUrl = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error(
      'Schema is missing and SUPABASE_DB_URL/DATABASE_URL is not set. Set DB URL for auto-apply or apply docs/specs/pre-user-update-2026-02-26.sql manually.'
    );
  }
  const cmd = resolvePsqlCommand();
  const args = ['-v', 'ON_ERROR_STOP=1', '-d', dbUrl, '-f', sqlPath];
  const result = spawnSync(cmd, args, { stdio: 'inherit' });
  if (result.error) {
    throw new Error(
      `Failed to execute psql. Ensure PostgreSQL client is installed and available in PATH. (${result.error.message})`
    );
  }
  if (result.status !== 0) {
    throw new Error(`psql exited with status ${result.status}.`);
  }
}

async function main() {
  const exists = await hasPreUserSchema();
  if (exists) {
    console.log('Pre-user schema is already present.');
    return;
  }

  console.log('Pre-user schema is missing. Applying docs/specs/pre-user-update-2026-02-26.sql ...');
  applyPreUserSql();

  const afterApply = await hasPreUserSchema();
  if (!afterApply) {
    throw new Error(
      'Pre-user schema is still missing after SQL apply. Refresh Supabase schema cache and verify DB target.'
    );
  }
  console.log('Pre-user schema apply completed.');
}

main().catch((err) => {
  console.error(err.body || err.message || err);
  process.exit(1);
});
