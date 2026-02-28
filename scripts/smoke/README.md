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
SUPABASE_DB_URL=... # optional, preferred for auto SQL apply
DATABASE_URL=... # optional, alias for SUPABASE_DB_URL
SUPABASE_DB_PASSWORD=... # optional fallback when DB URL is unavailable
SUPABASE_DB_HOST=... # optional with SUPABASE_DB_PASSWORD (default: db.<project-ref>.supabase.co)
SUPABASE_DB_PORT=5432
SUPABASE_DB_USER=postgres
SUPABASE_DB_NAME=postgres
TEST_USER_EMAIL=...
TEST_USER_PASSWORD=...
TEST_MANAGER_EMAIL=...
TEST_MANAGER_PASSWORD=...
SMOKE_CLEANUP=true
```

Notes:
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` are auto-loaded from `demo/.env` when absent.
- `SUPABASE_SERVICE_ROLE_KEY` and test account vars can be set in `scripts/smoke/.env`.
- pre-user 자동 SQL 적용은 아래 둘 중 하나로 동작합니다.
  - `SUPABASE_DB_URL` (or `DATABASE_URL`) 직접 제공
  - `SUPABASE_DB_PASSWORD` 제공 (+ 선택: `SUPABASE_DB_HOST/PORT/USER/NAME`)
  - `SUPABASE_DB_HOST` 미지정 시 `SUPABASE_URL`에서 project ref를 추출해 `db.<project-ref>.supabase.co`를 기본값으로 사용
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
  - `DATABASE_URL`
  - or `SUPABASE_DB_PASSWORD` (+ optional `SUPABASE_DB_HOST/PORT/USER/NAME`)

## Notes
- The script creates two teams and assigns one user to team A only.
- Manager role is set on the manager user profile.
- The RLS smoke covers pre-user role boundaries and mapping RPC exception checks.
- The admin smoke covers pre-user admin flow (create/map/history) and normal-user forbidden path.
- `qa:rls` first runs pre-user schema preflight and auto-applies SQL when DB URL is configured.
- By default, test data is cleaned up (set `SMOKE_CLEANUP=false` to keep).
