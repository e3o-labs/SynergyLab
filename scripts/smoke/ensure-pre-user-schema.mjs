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

function firstNonEmpty(...values) {
  for (const value of values) {
    if (value && String(value).trim()) {
      return String(value).trim();
    }
  }
  return null;
}

function parseProjectRefFromUrl(baseUrl) {
  try {
    const parsed = new URL(baseUrl);
    const host = parsed.hostname || '';
    const firstLabel = host.split('.')[0];
    return firstLabel || null;
  } catch {
    return null;
  }
}

function resolveDbConnection() {
  const directDbUrl = firstNonEmpty(
    process.env.SUPABASE_DB_URL,
    process.env.DATABASE_URL,
    process.env.SUPABASE_DATABASE_URL
  );
  if (directDbUrl) {
    return {
      dbUrl: directDbUrl,
      source: 'SUPABASE_DB_URL/DATABASE_URL/SUPABASE_DATABASE_URL',
    };
  }

  const dbPassword = firstNonEmpty(
    process.env.SUPABASE_DB_PASSWORD,
    process.env.SUPABASE_DB_PASS,
    process.env.POSTGRES_PASSWORD,
    process.env.PGPASSWORD
  );
  if (!dbPassword) {
    return null;
  }

  const dbUser = firstNonEmpty(
    process.env.SUPABASE_DB_USER,
    process.env.POSTGRES_USER,
    process.env.PGUSER,
    'postgres'
  );
  const dbName = firstNonEmpty(
    process.env.SUPABASE_DB_NAME,
    process.env.POSTGRES_DB,
    process.env.PGDATABASE,
    'postgres'
  );
  const dbPort = firstNonEmpty(
    process.env.SUPABASE_DB_PORT,
    process.env.PGPORT,
    '5432'
  );
  const dbSslMode = firstNonEmpty(
    process.env.SUPABASE_DB_SSLMODE,
    process.env.PGSSLMODE,
    'require'
  );
  const refFromUrl = parseProjectRefFromUrl(process.env.SUPABASE_URL || '');
  const dbHost = firstNonEmpty(
    process.env.SUPABASE_DB_HOST,
    process.env.PGHOST,
    refFromUrl ? `db.${refFromUrl}.supabase.co` : null
  );

  if (!dbHost) {
    return null;
  }

  const hostWithPort = dbHost.includes(':') ? dbHost : `${dbHost}:${dbPort}`;
  const dbUrl = `postgresql://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPassword)}@${hostWithPort}/${encodeURIComponent(dbName)}?sslmode=${encodeURIComponent(dbSslMode)}`;
  return {
    dbUrl,
    source: 'SUPABASE_DB_PASSWORD (+ optional SUPABASE_DB_HOST/PORT/USER/NAME)',
  };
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
  const resolved = resolveDbConnection();
  if (!resolved?.dbUrl) {
    throw new Error(
      'Schema is missing and DB connection is not configured. Set SUPABASE_DB_URL (or DATABASE_URL), or set SUPABASE_DB_PASSWORD with optional SUPABASE_DB_HOST/PORT/USER/NAME. If omitted, host defaults to db.<project-ref>.supabase.co from SUPABASE_URL.'
    );
  }
  const dbUrl = resolved.dbUrl;
  console.log(`Using DB connection source: ${resolved.source}`);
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
