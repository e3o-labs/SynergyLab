#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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

function resolvePsqlCommand() {
  return process.platform === 'win32' ? 'psql.exe' : 'psql';
}

function runPsql(args, { captureOutput = false } = {}) {
  const result = spawnSync(resolvePsqlCommand(), args, {
    stdio: captureOutput ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    encoding: captureOutput ? 'utf8' : undefined,
  });
  if (result.error) {
    throw new Error(
      `Failed to execute psql. Ensure PostgreSQL client is installed and available in PATH. (${result.error.message})`
    );
  }
  if (result.status !== 0) {
    const stderr = captureOutput ? String(result.stderr || '').trim() : '';
    throw new Error(`psql exited with status ${result.status}.${stderr ? ` ${stderr}` : ''}`);
  }
  return captureOutput ? String(result.stdout || '').trim() : '';
}

function isPsqlMissingError(err) {
  return String(err?.message || err).includes('Failed to execute psql');
}

function runPsqlQuery(dbUrl, sql) {
  return runPsql(['-v', 'ON_ERROR_STOP=1', '-d', dbUrl, '-t', '-A', '-c', sql], {
    captureOutput: true,
  });
}

function toSqlLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function normalizeRelPath(relPath) {
  return relPath.replace(/\\/g, '/');
}

function computeSha256(filePath) {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(content).digest('hex');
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
const restBase = `${baseUrl}/rest/v1`;
const migrationLogTable = 'public.schema_migration_log';
const advisoryLockKey = '91827645';

const migrations = [
  'docs/specs/schema-migration-log-update-2026-03-01.sql',
  'docs/specs/schema-migration-log-rls-update-2026-03-04.sql',
  'docs/specs/pre-user-update-2026-02-26.sql',
  'docs/specs/public-intake-update-2026-04-06.sql',
  'docs/specs/public-intake-alias-update-2026-07-13.sql',
  'docs/specs/account-access-update-2026-12-07.sql',
  'docs/specs/display-mode-update-2026-02-27.sql',
  'docs/specs/display-mode-aggregation-update-2026-02-27.sql',
  'docs/specs/matrix-score-sync-update-2026-02-27.sql',
  'docs/specs/team-synergy-report-update-2026-02-28.sql',
];

const precheckTargetUserId = '00000000-0000-0000-0000-000000000000';
const precheckTargetTeamId = '00000000-0000-0000-0000-000000000000';

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
};

async function request(method, url, headers = {}, body = null) {
  const finalHeaders = {
    ...headers,
    ...(body ? { 'Content-Type': 'application/json' } : {}),
  };
  const res = await fetch(url, {
    method,
    headers: finalHeaders,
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

async function hasPreUserSchemaMarker() {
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

async function hasMatrixRpcMarker() {
  try {
    await request('POST', `${restBase}/rpc/get_matrix_view`, serviceHeaders, {
      display_mode: 'self_only',
    });
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST202') {
      return false;
    }
    throw err;
  }
}

async function hasPublicIntakeSchemaMarker() {
  try {
    await request('GET', `${restBase}/public_intake_invites?select=id&limit=1`, serviceHeaders);
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST205') {
      return false;
    }
    throw err;
  }
}

async function hasTraitQuestionPromptMetadataMarker() {
  try {
    await request('GET', `${restBase}/trait_questions?select=id,prompt_text,interpretation_note&limit=1`, serviceHeaders);
    return true;
  } catch (err) {
    if (err?.status === 400 || err?.body?.code === 'PGRST204' || err?.body?.code === 'PGRST205') {
      return false;
    }
    throw err;
  }
}

async function hasPublicIntakeSummaryRpcMarker() {
  try {
    await request('POST', `${restBase}/rpc/get_pre_user_public_intake_summary`, serviceHeaders, {
      target_pre_user_id: precheckTargetUserId,
    });
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST202') {
      return false;
    }
    throw err;
  }
}

async function hasSyncRpcMarker() {
  try {
    await request('POST', `${restBase}/rpc/sync_matrix_scores_from_display`, serviceHeaders, {
      target_mode: 'weighted_mix',
      target_user_id: precheckTargetUserId,
    });
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST202') {
      return false;
    }
    const message = String(err?.body?.message || '').toLowerCase();
    if (message.includes('permission denied')) {
      return true;
    }
    throw err;
  }
}

async function hasTeamSynergyRpcMarker() {
  try {
    await request('POST', `${restBase}/rpc/recompute_team_synergy_report`, serviceHeaders, {
      target_team_id: precheckTargetTeamId,
      reason: 'schema_marker_probe',
    });
    return true;
  } catch (err) {
    if (err?.body?.code === 'PGRST202') {
      return false;
    }
    const message = String(err?.body?.message || '').toLowerCase();
    if (message.includes('team not found') || message.includes('permission denied')) {
      return true;
    }
    throw err;
  }
}

async function verifySchemaMarkersViaRest() {
  const checks = [
    { name: 'table public.pre_users', fn: hasPreUserSchemaMarker },
    { name: 'table public.public_intake_invites', fn: hasPublicIntakeSchemaMarker },
    { name: 'columns trait_questions.prompt_text/interpretation_note', fn: hasTraitQuestionPromptMetadataMarker },
    { name: 'rpc get_pre_user_public_intake_summary', fn: hasPublicIntakeSummaryRpcMarker },
    { name: 'rpc get_matrix_view', fn: hasMatrixRpcMarker },
    { name: 'rpc sync_matrix_scores_from_display', fn: hasSyncRpcMarker },
    { name: 'rpc recompute_team_synergy_report', fn: hasTeamSynergyRpcMarker },
  ];
  const missingChecks = [];
  for (const check of checks) {
    const ok = await check.fn();
    if (!ok) {
      missingChecks.push(check.name);
    }
  }
  return missingChecks;
}

function ensureMigrationLogTable(dbUrl) {
  const sql = `
create table if not exists ${migrationLogTable} (
  id bigserial primary key,
  file_path text not null,
  checksum_sha256 text not null,
  applied_at timestamptz not null default now(),
  applied_by text not null default current_user,
  tool_name text not null default 'scripts/smoke/ensure-pre-user-schema.mjs',
  unique (file_path, checksum_sha256)
);`;
  runPsql(['-v', 'ON_ERROR_STOP=1', '-d', dbUrl, '-c', sql]);
}

function hasMigrationApplied(dbUrl, relPath, checksum) {
  const sql = `
select exists (
  select 1
  from ${migrationLogTable}
  where file_path = ${toSqlLiteral(relPath)}
    and checksum_sha256 = ${toSqlLiteral(checksum)}
)::text;`;
  return runPsqlQuery(dbUrl, sql) === 't';
}

function recordMigrationApplied(dbUrl, relPath, checksum) {
  const sql = `
insert into ${migrationLogTable} (file_path, checksum_sha256)
values (${toSqlLiteral(relPath)}, ${toSqlLiteral(checksum)})
on conflict (file_path, checksum_sha256) do nothing;`;
  runPsql(['-v', 'ON_ERROR_STOP=1', '-d', dbUrl, '-c', sql]);
}

function applyMigrationFile(dbUrl, relPath) {
  const normalizedRelPath = normalizeRelPath(relPath);
  const absPath = path.join(repoRoot, normalizedRelPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`SQL file not found: ${normalizedRelPath}`);
  }

  const checksum = computeSha256(absPath);
  if (hasMigrationApplied(dbUrl, normalizedRelPath, checksum)) {
    console.log(`- Skip (already applied): ${normalizedRelPath}`);
    return 'skipped';
  }

  console.log(`- Apply: ${normalizedRelPath}`);
  runPsql(['-v', 'ON_ERROR_STOP=1', '-d', dbUrl, '-f', absPath]);
  recordMigrationApplied(dbUrl, normalizedRelPath, checksum);
  return 'applied';
}

function applyAllMigrations(dbUrl) {
  ensureMigrationLogTable(dbUrl);
  runPsqlQuery(dbUrl, `select pg_advisory_lock(${advisoryLockKey});`);
  try {
    let appliedCount = 0;
    let skippedCount = 0;
    for (const relPath of migrations) {
      const result = applyMigrationFile(dbUrl, relPath);
      if (result === 'applied') appliedCount += 1;
      if (result === 'skipped') skippedCount += 1;
    }
    console.log(`Schema ensure completed. applied=${appliedCount}, skipped=${skippedCount}`);
  } finally {
    try {
      runPsqlQuery(dbUrl, `select pg_advisory_unlock(${advisoryLockKey});`);
    } catch (unlockErr) {
      console.error('Warning: failed to release advisory lock.', unlockErr?.message || unlockErr);
    }
  }
}

async function main() {
  const resolved = resolveDbConnection();
  if (resolved?.dbUrl) {
    console.log(`Using DB connection source: ${resolved.source}`);
    try {
      applyAllMigrations(resolved.dbUrl);
    } catch (err) {
      if (!isPsqlMissingError(err)) {
        throw err;
      }
      console.log('PostgreSQL client is not available. Falling back to REST schema marker checks.');
      const missingMarkers = await verifySchemaMarkersViaRest();
      if (missingMarkers.length === 0) {
        console.log('Required schema markers are present, skipping local psql auto-apply.');
        console.log(
          'Note: Without psql, content-level migration differences cannot be fully verified; marker checks only validate object presence.'
        );
        return;
      }
      throw new Error(
        `Required schema markers are missing (${missingMarkers.join(', ')}). Install PostgreSQL client (psql), run the SQL manually in Supabase SQL Editor, or apply it with "npx supabase db query --linked -f <file>".`
      );
    }
    return;
  }

  const missingMarkers = await verifySchemaMarkersViaRest();
  if (missingMarkers.length === 0) {
    console.log('DB connection is not configured. Required schema markers are present, skipping auto-apply.');
    console.log(
      'Note: Without DB connection, content-level migration differences cannot be fully verified; marker checks only validate object presence.'
    );
    return;
  }

  throw new Error(
    `Required schema markers are missing (${missingMarkers.join(', ')}). Set SUPABASE_DB_URL (or DATABASE_URL), or set SUPABASE_DB_PASSWORD with optional SUPABASE_DB_HOST/PORT/USER/NAME to allow automatic SQL apply.`
  );
}

main().catch((err) => {
  console.error(err.body || err.message || err);
  process.exit(1);
});
