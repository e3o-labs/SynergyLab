# Survey Deployment Verification (2026-05-14)

## Result

- Overall status: PASS
- Vercel deployment: `https://synergylab-demo.vercel.app`
- Public intake page base: `https://synergylab-demo.vercel.app/public/intake`
- Supabase project: `wyvjoxxuwykdxrkcbkgg`
- Supabase status: `ACTIVE_HEALTHY`
- Git status at verification start: `main...origin/main`

## Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npx supabase projects list --output json` | PASS | Linked `SynergyLab` project is `ACTIVE_HEALTHY`. |
| `npx vercel project ls` | PASS | `synergylab-demo` latest production URL is `https://synergylab-demo.vercel.app`. |
| `PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake npm --prefix demo run qa:public-intake-preflight` | PASS | SPA rewrite with and without trailing slash, CORS, and JWT-free Edge Function resolve passed. |
| `npm --prefix demo run qa:public-intake` | PASS | Public intake issue/open/submit/admin summary-detail smoke passed. |
| `npm --prefix demo run qa:smoke` | PASS | `qa:fast`, `qa:rls`, and `qa:admin` passed. RLS schema ensure used marker checks because local `psql` is not available. |
| `npx vercel env ls production` | PASS | Production env contains `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`, and `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`. |

## Survey Delivery Scope

Implemented:

- Admin can issue a public intake invite for a selected pre-user.
- The system builds a participant-facing app URL using `VITE_PUBLIC_INTAKE_PAGE_BASE_URL` or the current app origin.
- The issued plain token is shown only immediately after invite creation.
- Admin can copy the generated public survey link to the clipboard.
- Admin can revoke an issued public intake invite.
- Public link opens the deployed SPA route and resolves through the JWT-free Edge Function.

Not implemented:

- Automatic email delivery.
- Automatic SMS/Kakao/Slack delivery.
- Bulk participant dispatch.
- Delivery receipt tracking outside invite open/submission state.

Operational implication:

- For the current closed human pilot, survey delivery is a manual link-sharing workflow. The administrator issues the link, copies it, and sends it through an external approved channel.
- Do not send or store raw invite tokens in committed files.
- Record only pseudonymous participant references in shared pilot templates.

## Evaluation And Verification Boundary

Normal:

- Public intake responses, skill inputs, and AX self-observations are collected as staging/admin-review evidence.
- Manager/admin review can inspect invite status and latest raw submission details.
- QA covers route deployment, Edge Function public token access, submission path, admin review path, RLS/admin smoke, lint, and production build.

Boundary:

- Public intake outputs are not operational `matrix_scores`.
- Closed human pilot data is not algorithm accuracy evidence.
- Manager/PM ratings are observed-behavior evidence only and must not be used for HR, compensation, hiring, disciplinary decisions, or automatic selection.

## Next Action

Proceed to closed human pilot roster preparation:

- assign `p01`-`p10` pseudonymous participant refs
- confirm consent and advisory-use briefing
- confirm rater availability and observation opportunity
- confirm whether project/TFT outcome context exists
- issue links one participant at a time and copy/send through an external approved channel
