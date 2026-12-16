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
PUBLIC_INTAKE_BASE_URL=... # optional, default: ${SUPABASE_URL}/functions/v1/public-intake
PUBLIC_INTAKE_PAGE_BASE_URL=... # required for deployment preflight, public SPA base /public/intake
VITE_PUBLIC_INTAKE_PAGE_BASE_URL=... # optional, app-issued survey page URL base
AGENT_PILOT_PERSONA_COUNT=... # optional, default: all built-in synthetic personas
AGENT_PILOT_KEEP_DATA=false # optional, true keeps synthetic pre-users for admin review
SMOKE_CLEANUP=true
```

Notes:
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` are auto-loaded from `demo/.env` when absent.
- `SUPABASE_SERVICE_ROLE_KEY` and test account vars can be set in `scripts/smoke/.env`.
- DB schema 자동 적용은 아래 둘 중 하나로 동작합니다.
  - `SUPABASE_DB_URL` (or `DATABASE_URL`) 직접 제공
  - `SUPABASE_DB_PASSWORD` 제공 (+ 선택: `SUPABASE_DB_HOST/PORT/USER/NAME`)
  - `SUPABASE_DB_HOST` 미지정 시 `SUPABASE_URL`에서 project ref를 추출해 `db.<project-ref>.supabase.co`를 기본값으로 사용
- 자동 적용 대상 SQL:
  - `docs/specs/schema-migration-log-update-2026-03-01.sql`
  - `docs/specs/schema-migration-log-rls-update-2026-03-04.sql`
  - `docs/specs/pre-user-update-2026-02-26.sql`
  - `docs/specs/public-intake-update-2026-04-06.sql`
  - `docs/specs/public-intake-alias-update-2026-07-13.sql`
  - `docs/specs/display-mode-update-2026-02-27.sql`
  - `docs/specs/display-mode-aggregation-update-2026-02-27.sql`
  - `docs/specs/matrix-score-sync-update-2026-02-27.sql`
  - `docs/specs/team-synergy-report-update-2026-02-28.sql`
- 적용 이력은 `public.schema_migration_log`에 파일 경로 + SHA-256으로 기록됩니다.
- DB 연결 정보가 없으면 REST 마커(테이블/RPC 및 `trait_questions.prompt_text` 표시 메타데이터 존재 여부)만 확인합니다.
- Start by copying `scripts/smoke/.env.example` to `scripts/smoke/.env` and filling values.

## Run
```
node scripts/smoke/rls-smoke.mjs
node scripts/smoke/admin-console-smoke.mjs
node scripts/smoke/public-intake-smoke.mjs
node scripts/smoke/public-intake-deploy-preflight.mjs
node scripts/smoke/agent-public-intake-pilot.mjs
node scripts/smoke/ensure-pre-user-schema.mjs
npm --prefix demo run qa:ensure-db
npm --prefix demo run qa:public-intake
npm --prefix demo run qa:public-intake-preflight
npm --prefix demo run qa:agent-pilot
```

Recommended (from repo root):
```
npm --prefix demo run qa:smoke
```

## CI (GitHub Actions)
- Workflow: `.github/workflows/qa-gate.yml`, job `Local Stack Smoke`.
- The job starts a fresh local Supabase stack in the runner (`supabase start`, which also serves both Edge Functions), runs `npm --prefix demo run local:bootstrap` to create throwaway admin/manager/user accounts and write the env files, then runs `qa:rls`, `qa:admin`, `qa:public-intake` and `qa:account-access`.
- No repository secrets are used, so pull requests from forks and Dependabot get the same check. CI never connects to the hosted pilot; run `qa:smoke` against the pilot yourself before deploying schema or function changes there.
- Mail sent during the run (the account-access invite) goes to the local stack's Mailpit, never to a real address.

## Notes
- The script creates two teams and assigns one user to team A only.
- Manager role is set on the manager user profile.
- The RLS smoke covers pre-user role boundaries and mapping RPC exception checks.
- The admin smoke covers pre-user admin flow (create/map/history), public intake invite issue/revoke/summary/detail, and normal-user forbidden paths.
- The public-intake smoke covers the deployed Edge Function path (`GET /public-intake/{token}`, `POST /public-intake/{token}/submit`) including respondent name, survey `prompt_text` metadata, skill/raw detail, and AX self-observation verification. Run it after applying the public-intake SQL and deploying `public-intake`.
- The public-intake deployment preflight issues a real invite, verifies the deployed SPA route `/public/intake/{token}` and `/public/intake/{token}/` return the app HTML, and verifies the Edge Function resolves the invite without auth. Run it before closed human pilot invites.
- The agent pilot creates synthetic personas, issues real public intake links, submits through the deployed Edge Function, and verifies admin summary/detail. It is a flow and wording stress test, not evidence of algorithm accuracy. Set `AGENT_PILOT_KEEP_DATA=true` if you want to inspect generated pre-users in the admin console.
- The demo app issues message-safe page URLs as `/public/intake/{token}`; the backend function base remains `${SUPABASE_URL}/functions/v1/public-intake` unless overridden.
- The account-access smoke covers the deployed `account-access` Edge Function and `signup_allowlist` (invalid email 400, neutral 200 for non-allowlisted addresses with no account created, request history + 60s cooldown for allowlisted addresses, and anon/non-admin access blocked). It tries to send one invite mail to a temporary `@example.com` address, so it is excluded from `qa:smoke`, which can point at the hosted pilot with real SMTP. On a local stack the mail lands in Mailpit, and CI runs it there. Against a hosted project, run it after applying `docs/specs/account-access-update-2026-12-07.sql` and deploying `account-access`.
- `qa:rls` first runs DB schema ensure (`qa:ensure-db`) and then executes RLS smoke.
- `qa:public-intake` is separate from `qa:smoke` because a hosted target needs the Edge Function deployed first. CI runs it against the local stack.
- `qa:public-intake-preflight` is intentionally separate from `qa:smoke` because it requires a deployed app page base URL and confirms production-style routing.
- Marker-only mode limitation: without DB connection, object existence is verified but in-function logic changes are not fully guaranteed.
- By default, test data is cleaned up (set `SMOKE_CLEANUP=false` to keep).
