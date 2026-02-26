# RLS Smoke Test

Quick smoke tests to verify RLS behavior using Supabase REST API.

## Requirements
- Node.js 18+ (fetch is required)
- Supabase project with schema + RLS applied

## Env vars
```
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_DB_URL=... # optional, for auto SQL apply
TEST_USER_EMAIL=...
TEST_USER_PASSWORD=...
TEST_MANAGER_EMAIL=...
TEST_MANAGER_PASSWORD=...
SMOKE_CLEANUP=true
```

Notes:
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` are auto-loaded from `demo/.env` when absent.
- `SUPABASE_SERVICE_ROLE_KEY` and test account vars can be set in `scripts/smoke/.env`.
- `SUPABASE_DB_URL` (or `DATABASE_URL`)을 설정하면 pre-user 스키마 미적용 시 SQL을 자동 적용합니다.
- Start by copying `scripts/smoke/.env.example` to `scripts/smoke/.env` and filling values.

## Run
```
node scripts/smoke/rls-smoke.mjs
node scripts/smoke/admin-console-smoke.mjs
node scripts/smoke/ensure-pre-user-schema.mjs
```

Recommended (from repo root):
```
npm --prefix demo run qa:smoke
```

## CI (GitHub Actions)
- Workflow: `.github/workflows/qa-gate.yml`
- Required secrets for smoke job:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `TEST_USER_EMAIL`
  - `TEST_USER_PASSWORD`
  - `TEST_MANAGER_EMAIL`
  - `TEST_MANAGER_PASSWORD`
- Optional for auto SQL apply:
  - `SUPABASE_DB_URL`

## Notes
- The script creates two teams and assigns one user to team A only.
- Manager role is set on the manager user profile.
- The RLS smoke covers pre-user role boundaries and mapping RPC exception checks.
- `qa:rls` first runs pre-user schema preflight and auto-applies SQL when DB URL is configured.
- By default, test data is cleaned up (set `SMOKE_CLEANUP=false` to keep).
