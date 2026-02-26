# RLS Smoke Test

Quick smoke tests to verify RLS behavior using Supabase REST API.

## Requirements
- Node.js 18+ (fetch is required)
- Supabase project with schema + RLS applied
- Pre-user SQL applied: `docs/specs/pre-user-update-2026-02-26.sql`

## Env vars
```
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
TEST_USER_EMAIL=...
TEST_USER_PASSWORD=...
TEST_MANAGER_EMAIL=...
TEST_MANAGER_PASSWORD=...
SMOKE_CLEANUP=true
```

Notes:
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` are auto-loaded from `demo/.env` when absent.
- `SUPABASE_SERVICE_ROLE_KEY` and test account vars can be set in `scripts/smoke/.env`.
- Start by copying `scripts/smoke/.env.example` to `scripts/smoke/.env` and filling values.

## Run
```
node scripts/smoke/rls-smoke.mjs
node scripts/smoke/admin-console-smoke.mjs
```

Recommended (from repo root):
```
npm --prefix demo run qa:smoke
```

## Notes
- The script creates two teams and assigns one user to team A only.
- Manager role is set on the manager user profile.
- The script verifies `pre_users` 권한 경계 (`user` 차단, `registrar` 등록 허용, `manager` 매핑 RPC 허용).
- The script verifies mapping RPC 예외 시나리오 (`pre user already mapped`, `pre user not found`, `target user not found`).
- The script temporarily updates test user roles (`user -> registrar -> user`) and restores original roles after execution.
- By default, test data is cleaned up (set `SMOKE_CLEANUP=false` to keep).
