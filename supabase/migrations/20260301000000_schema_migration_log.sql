-- GENERATED FILE — do not edit. Source: docs/specs/schema-migration-log-update-2026-03-01.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Schema migration log table update (additive)
-- Generated: 2026-03-01
-- Purpose:
--   - Track applied SQL files (path + checksum) for automation safety.
-- Follow-up:
--   - docs/specs/schema-migration-log-rls-update-2026-03-04.sql

begin;

create table if not exists public.schema_migration_log (
  id bigserial primary key,
  file_path text not null,
  checksum_sha256 text not null,
  applied_at timestamptz not null default now(),
  applied_by text not null default current_user,
  tool_name text not null default 'scripts/smoke/ensure-pre-user-schema.mjs'
);

create unique index if not exists uq_schema_migration_log_file_checksum
  on public.schema_migration_log (file_path, checksum_sha256);

create index if not exists idx_schema_migration_log_applied_at
  on public.schema_migration_log (applied_at);

commit;
