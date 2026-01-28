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
TEST_USER_EMAIL=...
TEST_USER_PASSWORD=...
TEST_MANAGER_EMAIL=...
TEST_MANAGER_PASSWORD=...
SMOKE_CLEANUP=true
```

## Run
```
node scripts/smoke/rls-smoke.mjs
```

## Notes
- The script creates two teams and assigns one user to team A only.
- Manager role is set on the manager user profile.
- By default, test data is cleaned up (set `SMOKE_CLEANUP=false` to keep).
