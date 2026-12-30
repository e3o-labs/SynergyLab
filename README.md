# SynergyLab

SynergyLab helps a team lead or PM look at **how a team is put together**, not at how good each person is. Each member becomes a point on a two-axis matrix: X is job skill (Junior to Master), Y is work style (Guardian/stable to Explorer/exploratory). From that distribution SynergyLab reports quadrant balance, role diversity and trait spread, and warns when a team leans heavily one way.

> **Status: research prototype, not validated.** The scores and formulas have not yet been checked against real team outcomes. Treat every result as a prompt for discussion, never as a decision. Do **not** use SynergyLab for hiring, pay, performance reviews or automatic role assignment. The code enforces this: survey results go to a staging area for human review and are never written straight into the official scores.

The UI is in Korean. Most design documents are in Korean too; this README and the contributor guide are in English.

## Features

- **Skill-Trait matrix**: a scatter plot of team members, with a radar chart for each person. Three display modes: self-reported, weighted mix, or manager-assessed.
- **Input**: a nine-item work-style survey and a skill self-assessment. Managers can correct or approve scores, and a reason is required for every correction.
- **Team synergy report**: quadrant balance, role diversity, trait spread, an overall score and warnings, saved with history. The dashboard simulator lets you try different team compositions; reports export as JSON.
- **Non-member survey links**: an admin issues a one-time, expiring link, with an optional pseudonym. The respondent needs no account, and answers wait in staging for admin review.
- **Admin console**: users and roles (`user` / `registrar` / `manager` / `admin`), teams and members, non-member records and mapping them to accounts, an audit log, and an email allowlist for account sign-up.
- **Account access without open sign-up**: only allowlisted emails get an invite or password-reset mail.
- **Role-gap preview (experimental)**: classifies a project into Type A–F and shows which roles the selected team is missing. Nothing is saved, and it never assigns anyone.

**Not implemented yet:** sending survey links automatically by email or messenger, editing surveys in the UI, configurable formula weights, multiple organizations in one install, and deleting a participant's data.

## Quick start (local, no cloud account needed)

Requirements: Node.js 20+, Docker (Docker Desktop or compatible), about 3 GB of disk for the Supabase images.

```bash
npm --prefix demo ci
npx supabase start                      # local Postgres/Auth/API/Edge runtime + all migrations
npm --prefix demo run local:bootstrap   # local admin/manager/user accounts + demo/.env + scripts/smoke/.env
npm --prefix demo run dev               # http://localhost:5173
```

- `local:bootstrap` prints three local accounts (`admin@synergylab.local`, `manager@…`, `user@…`) with fresh passwords. Rerun it any time to reset them.
  - It only ever talks to a local Supabase.
  - It won't overwrite a `demo/.env` or `scripts/smoke/.env` it didn't create. Pass `-- --write-env` to replace them; the old file is first backed up as an ignored `.env.backup-*`.
- Mail from the local stack (invites, password resets) shows up in Mailpit at http://127.0.0.1:54324.
- To reset the database, run `npx supabase db reset`, then `local:bootstrap` again.

**Sample data (optional).** A fresh install has nobody on the matrix. To see a populated matrix, radar charts and team synergy reports right away, load a small fictional sample team:

```bash
npm --prefix demo run local:seed-demo
```

Sign in as the local admin or manager and open the dashboard. It adds 10 invented people (names end in "(샘플)") with self and manager answers, so the three display modes differ. It also adds two teams: "[샘플] 균형 팀" spreads across all four quadrants, and "[샘플] 쏠림 팀" sits in one quadrant so the warnings show. The people and numbers are made up and say nothing about real people. Like `local:bootstrap`, it only talks to a local stack. Rerun it to reset the sample data, or remove it with `npm --prefix demo run local:seed-demo -- --remove`.
- To stop the stack, run `npx supabase stop`.

## Deploy your own

SynergyLab is a static React app (`demo/`) plus a Supabase project (Postgres with row-level security, Auth, and two Edge Functions).

1. **Database.** Create a new Supabase project, then apply the migrations:
   ```bash
   npx supabase link --project-ref <your-project-ref>
   ```
   ```bash
   npx supabase db push
   ```
   Run `db push` only on a **new, empty** project.
2. **Auth settings** (dashboard → Authentication):
   - Turn off "Allow new users to sign up". Accounts come from the allowlist.
   - Set Site URL and Redirect URLs to your site's address.
   - Connect your own SMTP server, because the built-in mailer has very low limits.
3. **Edge Functions:**
   ```bash
   npx supabase functions deploy public-intake --no-verify-jwt
   ```
   ```bash
   npx supabase functions deploy account-access --no-verify-jwt
   ```
   Then set the function secret `ACCOUNT_ACCESS_REDIRECT_ORIGINS` to your site's origin, for example `https://teams.example.com` (comma-separated; the first one is the default). Without it, account mails only link back to `http://localhost:5173`.
4. **Frontend.** Build `demo/` (`npm run build`, output `dist`) on any static host. Rewrite `/public/intake/*` to `index.html` (see `demo/vercel.json`). Set these environment variables:

   | Variable | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://<ref>.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | the project's anon / publishable key |
   | `VITE_PUBLIC_INTAKE_PAGE_BASE_URL` | `https://<your-site>/public/intake` |
   | `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL` | `https://<ref>.supabase.co/functions/v1/public-intake` |
   | `VITE_DEFAULT_SURVEY_ID` | optional; defaults to the survey the migrations create |

5. **First admin.** Create your user in the dashboard (Authentication → Users → Add user), then promote it from your machine. The service-role key never leaves it:
   ```bash
   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<key> node scripts/ops/set-app-role.mjs you@example.com admin
   ```
   After that, add other people through the admin console's email allowlist.

## Repository layout

```text
demo/                 React + Vite app (the whole UI)
  src/lib/            Pure logic with unit tests (synergy formula, survey scoring, role preview, account flow, dashboard/admin helpers)
  src/components/     Presentational pieces split out of the dashboard
  src/hooks/          State and API calls behind those pieces
  src/api/            Supabase REST/Auth client
supabase/
  migrations/         GENERATED from docs/specs/*.sql: do not edit by hand
  functions/          Edge Functions: public-intake, account-access
  config.jsonc        Local stack settings
scripts/
  smoke/              End-to-end checks against a running Supabase (RLS, admin, public intake, accounts)
  ops/                Local setup, schema sync, tuning and evidence-review tools
docs/                 Concepts, specs, plans, reviews, reports (index: docs/README.md)
.agent/               Maintainer workflow for AI-assisted development
```

## Development

| Command | What it does |
|---|---|
| `npm --prefix demo run dev` | Dev server |
| `npm --prefix demo run qa:fast` | Unit tests, migration sync check, lint, build. **Runs in CI on every PR** |
| `npm --prefix demo run qa:smoke` | `qa:fast`, then RLS and admin smoke tests against the Supabase in `scripts/smoke/.env` |
| `npm --prefix demo run qa:public-intake` | Survey-link flow (Edge Function `public-intake`) |
| `npm --prefix demo run qa:account-access` | Allowlist and account-mail flow (Edge Function `account-access`) |

CI (`.github/workflows/qa-gate.yml`) runs `qa:fast`, then starts a local Supabase stack in the runner and runs the RLS, admin, public-intake and account-access smoke tests against it. It needs no secrets, so pull requests from forks get the full check. `npx supabase start` also serves both Edge Functions; `npx supabase functions serve` is only needed for hot reload while you edit them.

**Changing the schema:** `docs/specs/*.sql` is the source of truth, because the hosted pilot applies those files. Add or edit a file there, register a new one in the manifest in `scripts/ops/sync-local-migrations.mjs`, then run `node scripts/ops/sync-local-migrations.mjs`. `qa:fast` fails when `supabase/migrations/` is out of sync. Draft SQL (`*-draft-*`, `algorithm-evidence-*`, `ax-evidence-*`) is deliberately left out.

See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Documentation

- [docs/README.md](docs/README.md): index of every concept, spec, plan, review and report, plus the hosted pilot's operating notes
- Concept and theory: `docs/concepts/skill-trait-synergy.md`
- Data model, API, access rules: `docs/specs/data-model.md`, `docs/specs/api-contract-v0.md`, `docs/specs/access-control.md`
- Team synergy formula: `docs/specs/team-synergy-metrics.md`
- Roadmap and current work: [ROADMAP.md](ROADMAP.md), [task.md](task.md), [CHANGELOG.md](CHANGELOG.md)

## Security and license

- Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), not in a public issue.
- **License:** [Apache License 2.0](LICENSE). Keep the [NOTICE](NOTICE) file when you redistribute. The license allows any use. The advisory-only guardrail above is the project's strong request, and the code is built to support it, but the license doesn't enforce it. If you deploy SynergyLab for real people, you are responsible for using it lawfully and fairly.
