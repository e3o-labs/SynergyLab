import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { MIGRATION_MANIFEST, migrationFileName, renderMigration } from './sync-local-migrations.mjs';
import { assertLocalUrl, parseEnvOutput, LOCAL_ACCOUNTS } from './bootstrap-local.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('migration manifest versions are unique and strictly increasing', () => {
  const versions = MIGRATION_MANIFEST.map((m) => m.version);
  assert.deepEqual([...versions].sort(), versions);
  assert.equal(new Set(versions).size, versions.length);
});

test('migration manifest sources exist and exclude drafts and demo seeds', () => {
  for (const entry of MIGRATION_MANIFEST) {
    assert.ok(fs.existsSync(path.join(repoRoot, entry.source)), entry.source);
    assert.doesNotMatch(entry.source, /draft|demo-target-seed/);
  }
});

test('every applied SQL the hosted schema check uses is in the manifest', () => {
  const ensure = fs.readFileSync(path.join(repoRoot, 'scripts/smoke/ensure-pre-user-schema.mjs'), 'utf8');
  const sources = new Set(MIGRATION_MANIFEST.map((m) => m.source));
  const referenced = [...ensure.matchAll(/'(docs\/specs\/[^']+\.sql)'/g)].map((m) => m[1]);
  assert.ok(referenced.length > 0);
  for (const file of referenced) assert.ok(sources.has(file), `${file} missing from manifest`);
});

test('generated migration keeps the source verbatim after a header', () => {
  const entry = { version: '1', name: 'x', source: 'docs/specs/x.sql' };
  assert.equal(migrationFileName(entry), '1_x.sql');
  const out = renderMigration(entry, 'select 1;\n');
  assert.match(out, /^-- GENERATED FILE/);
  assert.ok(out.endsWith('\nselect 1;\n'));
});

test('parseEnvOutput reads KEY=value and KEY="value" lines', () => {
  const env = parseEnvOutput('API_URL="http://127.0.0.1:54321"\nANON_KEY=abc\nnoise line\n');
  assert.equal(env.API_URL, 'http://127.0.0.1:54321');
  assert.equal(env.ANON_KEY, 'abc');
});

test('assertLocalUrl accepts only local hosts', () => {
  assert.doesNotThrow(() => assertLocalUrl('http://127.0.0.1:54321'));
  assert.doesNotThrow(() => assertLocalUrl('http://localhost:54321'));
  assert.throws(() => assertLocalUrl('https://abcd.supabase.co'), /non-local/);
});

test('local accounts cover admin, manager and user with .local emails', () => {
  assert.deepEqual(LOCAL_ACCOUNTS.map((a) => a.appRole), ['admin', 'manager', 'user']);
  for (const a of LOCAL_ACCOUNTS) assert.match(a.email, /@synergylab\.local$/);
});

test('env backups written by bootstrap-local --write-env are git-ignored', async () => {
  const { execFileSync } = await import('node:child_process');
  for (const rel of ['demo/.env.backup-2026-01-01T00-00-00-000Z', 'scripts/smoke/.env.backup-2026-01-01T00-00-00-000Z']) {
    // exits non-zero (throws) when the path is NOT ignored
    assert.doesNotThrow(() => execFileSync('git', ['check-ignore', '-q', rel], { cwd: repoRoot }), `${rel} is not ignored`);
  }
});

test('supabase CLI env drops the npm prefix that `npm --prefix demo` exports', async () => {
  const { supabaseCliEnv } = await import('./bootstrap-local.mjs');
  const env = supabaseCliEnv({ PATH: '/bin', npm_config_prefix: 'demo', NPM_CONFIG_PREFIX: 'demo', HOME: '/h' });
  assert.deepEqual(env, { PATH: '/bin', HOME: '/h' });
});
