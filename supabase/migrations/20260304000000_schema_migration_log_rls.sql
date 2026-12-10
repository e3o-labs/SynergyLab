-- GENERATED FILE — do not edit. Source: docs/specs/schema-migration-log-rls-update-2026-03-04.sql
-- Edit the source file, then run: node scripts/ops/sync-local-migrations.mjs

-- Schema migration log RLS hardening update (additive)
-- Generated: 2026-03-04
-- Prerequisite:
--   - docs/specs/schema-migration-log-update-2026-03-01.sql applied

begin;

alter table public.schema_migration_log enable row level security;

drop policy if exists "schema_migration_log_select_manager" on public.schema_migration_log;
create policy "schema_migration_log_select_manager"
  on public.schema_migration_log
  for select
  to authenticated
  using (public.is_manager());

revoke all on table public.schema_migration_log from public;
revoke all on table public.schema_migration_log from anon;
revoke all on table public.schema_migration_log from authenticated;
grant select on table public.schema_migration_log to authenticated;

commit;
