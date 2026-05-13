# Public Intake Deployment Preflight Report (2026-05-11)

## Result

- Gate: PASS for closed human pilot deployment preflight
- Scope: public intake deployment preflight and related smoke readiness
- Evidence boundary: deployment readiness only; not algorithm accuracy or scientific validity evidence
- Update: Supabase project reactivation completed on 2026-05-11. At that point, the remaining preflight blocker was the missing deployed app page base URL.
- Update: Vercel deployment and preflight PASS completed on 2026-05-13.

## Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm --prefix demo run qa:public-intake-preflight` | FAIL | Missing `PUBLIC_INTAKE_PAGE_BASE_URL` or `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`. |
| `npm --prefix demo run qa:public-intake` | FAIL | `fetch failed`; DNS lookup for the configured Supabase API host returned `ENOTFOUND`. |
| `npx supabase projects list --output json` | PASS | Linked project `SynergyLab` (`wyvjoxxuwykdxrkcbkgg`) is present but has status `INACTIVE`. |
| `npm --prefix demo run qa:fast` | PASS | Lint and production build completed. |
| Management API `POST /v1/projects/wyvjoxxuwykdxrkcbkgg/restore` | PASS | Restore request accepted. |
| `npx supabase projects list --output json` | PASS | Linked project `SynergyLab` reached `ACTIVE_HEALTHY`. |
| `npm --prefix demo run qa:public-intake` | PASS | Public intake Edge Function, submission, admin summary/detail smoke passed after project restore. |
| `npm --prefix demo run qa:public-intake-preflight` | FAIL | Still missing `PUBLIC_INTAKE_PAGE_BASE_URL` or `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`. |
| `npx vercel project add synergylab-demo` | PASS | Created Vercel project under `redsunjins-projects`. |
| `npx vercel link --yes --project synergylab-demo` | PASS | Linked `demo` to Vercel project `synergylab-demo`. |
| `npx vercel deploy --prod --yes ...` | PASS | Production deployment ready at `https://synergylab-demo.vercel.app`. |
| `npx vercel env add ... production` | PASS | Stored Vite public Supabase and public intake base env vars for future production deployments. |
| `npx vercel deploy --prod --yes` | PASS | Re-deployed from stored Vercel production env and re-aliased `https://synergylab-demo.vercel.app`. |
| `PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake npm --prefix demo run qa:public-intake-preflight` | PASS | SPA rewrite with and without trailing slash, CORS, and JWT-free Edge Function resolve passed. |
| `npm --prefix demo run qa:public-intake` | PASS | Public intake Edge Function smoke still passes after deployment. |
| `npm --prefix demo run qa:fast` | PASS | Lint and production build still pass. |

## Environment Findings

- `scripts/smoke/.env` has the smoke service role and test account variables set.
- `demo/.env` has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set.
- Initially, no deployed app page base URL was configured locally through `PUBLIC_INTAKE_PAGE_BASE_URL` or `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`.
- The configured Supabase project ref is `wyvjoxxuwykdxrkcbkgg`.
- Supabase CLI initially reported the linked `SynergyLab` project status as `INACTIVE`.
- DNS lookup for `wyvjoxxuwykdxrkcbkgg.supabase.co` initially failed while the project was inactive.
- After restore, Supabase CLI reports `SynergyLab` as `ACTIVE_HEALTHY`.
- After restore, `npm --prefix demo run qa:public-intake` passes.
- Vercel project `synergylab-demo` is deployed at `https://synergylab-demo.vercel.app`.
- Public intake page base for deployment preflight is `https://synergylab-demo.vercel.app/public/intake`.
- Vercel production env now has `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`, and `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`.

## Interpretation

The preflight automation is present and now passes against the current pilot deployment. There were two external readiness blockers:

1. The linked Supabase project must be active so the REST/Auth/Edge Function domains resolve. This is now resolved.
2. The deployed app page base URL must be configured as `PUBLIC_INTAKE_PAGE_BASE_URL` or `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`. This is now resolved for the current run by using `https://synergylab-demo.vercel.app/public/intake`.

Closed human pilot participants can be invited only within the evidence-boundary and consent rules in `docs/plans/closed-human-pilot-prep-2026-05-03.md`.

## Required Next Actions

1. Use `PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake` when re-running deployment preflight.
2. Start the closed human pilot with 5-10 invited participants.
3. Keep self-report, manager/PM behavior rating, project/TFT outcome notes, and wording/misuse-risk feedback as separate evidence streams.
4. Re-run `npm --prefix demo run qa:public-intake-preflight` if Vercel, Supabase, Edge Function deployment, or public intake routing changes.
