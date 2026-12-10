#!/usr/bin/env node
// Generates supabase/migrations/*.sql from the applied SQL files in docs/specs/.
//
// docs/specs/*.sql stay the source of truth (the hosted project and
// scripts/smoke/ensure-pre-user-schema.mjs apply them from there). This script
// copies them, in dependency order, into the layout the Supabase CLI expects so
// that `npx supabase start` / `npx supabase db reset` builds a complete local
// database. Draft SQL (algorithm-evidence-*, ax-evidence-*, *-draft-*) and demo
// seeds are intentionally NOT included: they are not applied in production.
//
// Usage:
//   node scripts/ops/sync-local-migrations.mjs          # write/refresh files
//   node scripts/ops/sync-local-migrations.mjs --check  # fail if out of sync (CI)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');
const migrationsDir = path.join(repoRoot, 'supabase', 'migrations');

// Order matters: each file assumes the ones before it were applied.
export const MIGRATION_MANIFEST = [
  { version: '20260128000000', name: 'core_schema', source: 'docs/specs/supabase-schema.sql' },
  { version: '20260128000100', name: 'rls_access_control', source: 'docs/specs/rls-update-2026-01-28.sql' },
  { version: '20260129000000', name: 'trait_survey_seed', source: 'docs/specs/survey-seed-2026-01-29.sql' },
  { version: '20260130000000', name: 'rls_input_policies', source: 'docs/specs/rls-update-2026-01-30.sql' },
  { version: '20260224000000', name: 'member_cards', source: 'docs/specs/member-card-update-2026-02-24.sql' },
  { version: '20260226000000', name: 'pre_users', source: 'docs/specs/pre-user-update-2026-02-26.sql' },
  { version: '20260227000000', name: 'display_mode', source: 'docs/specs/display-mode-update-2026-02-27.sql' },
  { version: '20260227000100', name: 'display_mode_aggregation', source: 'docs/specs/display-mode-aggregation-update-2026-02-27.sql' },
  { version: '20260227000200', name: 'matrix_score_sync', source: 'docs/specs/matrix-score-sync-update-2026-02-27.sql' },
  { version: '20260228000000', name: 'team_synergy_report', source: 'docs/specs/team-synergy-report-update-2026-02-28.sql' },
  { version: '20260301000000', name: 'schema_migration_log', source: 'docs/specs/schema-migration-log-update-2026-03-01.sql' },
  { version: '20260304000000', name: 'schema_migration_log_rls', source: 'docs/specs/schema-migration-log-rls-update-2026-03-04.sql' },
  { version: '20260406000000', name: 'public_intake', source: 'docs/specs/public-intake-update-2026-04-06.sql' },
  { version: '20260713000000', name: 'public_intake_alias', source: 'docs/specs/public-intake-alias-update-2026-07-13.sql' },
  { version: '20261207000000', name: 'account_access', source: 'docs/specs/account-access-update-2026-12-07.sql' },
];

export function migrationFileName(entry) {
  return `${entry.version}_${entry.name}.sql`;
}

export function renderMigration(entry, sourceText) {
  const header = [
    `-- GENERATED FILE — do not edit. Source: ${entry.source}`,
    '-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs',
    '',
  ].join('\n');
  return `${header}\n${sourceText}`;
}

function expectedFiles() {
  return MIGRATION_MANIFEST.map((entry) => {
    const sourcePath = path.join(repoRoot, entry.source);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Manifest source not found: ${entry.source}`);
    }
    return {
      file: migrationFileName(entry),
      content: renderMigration(entry, fs.readFileSync(sourcePath, 'utf8')),
    };
  });
}

function main() {
  const check = process.argv.includes('--check');
  const expected = expectedFiles();
  const expectedNames = new Set(expected.map((e) => e.file));
  const existing = fs.existsSync(migrationsDir)
    ? fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql'))
    : [];

  const problems = [];
  for (const { file, content } of expected) {
    const target = path.join(migrationsDir, file);
    const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (current === content) continue;
    if (check) {
      problems.push(current === null ? `missing: ${file}` : `out of date: ${file}`);
    } else {
      fs.mkdirSync(migrationsDir, { recursive: true });
      fs.writeFileSync(target, content);
      console.log(`${current === null ? 'created' : 'updated'} supabase/migrations/${file}`);
    }
  }
  for (const file of existing) {
    if (expectedNames.has(file)) continue;
    if (check) {
      problems.push(`not in manifest: ${file}`);
    } else {
      fs.rmSync(path.join(migrationsDir, file));
      console.log(`removed supabase/migrations/${file}`);
    }
  }

  if (check) {
    if (problems.length) {
      console.error('supabase/migrations is out of sync with docs/specs:');
      for (const p of problems) console.error(`  - ${p}`);
      console.error('Run: node scripts/ops/sync-local-migrations.mjs');
      process.exit(1);
    }
    console.log(`supabase/migrations in sync (${expected.length} files).`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
