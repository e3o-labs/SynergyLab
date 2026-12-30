# Contributing to SynergyLab

Thanks for your interest. Bug reports, fixes, tests, docs and translations are welcome. Before you start, please note:

- **License:** SynergyLab is licensed under the [Apache License 2.0](LICENSE). Unless you say otherwise in the pull request, you submit your contribution under the same license (Apache-2.0, section 5). Only contribute code you wrote yourself or have the right to submit under that license.
- **Product guardrail:** SynergyLab is an *advisory, not-yet-validated* team-composition tool. We will not merge changes that use its results for hiring, pay, performance reviews or automatic role assignment. We also won't merge changes that write survey answers directly into the official `matrix_scores` without human review. If you're unsure, open an issue first.

## Getting set up

You need Node.js 20+ and Docker. You don't need a cloud account.

```bash
npm --prefix demo ci
npx supabase start
npm --prefix demo run local:bootstrap
npm --prefix demo run dev
```

The README's "Quick start" section explains each step. The local accounts the bootstrap prints exist only on your machine. For UI work, `npm --prefix demo run local:seed-demo` adds a fictional sample team so the matrix and synergy screens have something to show; keep sample data clearly fictional and marked "(샘플)" if you extend it.

## Making a change

1. Open an issue for anything bigger than a small fix, so we can agree on the approach before you write code.
2. Fork the repository and create a branch from `main`, for example `fix/survey-progress` or `feature/csv-export`.
3. Keep each pull request to one topic. Don't mix refactors with behavior changes.
4. Run the checks below, then open a pull request using the template.

### Checks

| Check | When | Command |
|---|---|---|
| Unit tests, schema sync, lint, build | every PR (CI runs it too) | `npm --prefix demo run qa:fast` |
| RLS and admin smoke tests | DB, RLS, API or admin-console changes | `npm --prefix demo run qa:smoke` against your local stack |
| Survey-link and account flows | changes to `public-intake` / `account-access` or their UI | `qa:public-intake` / `qa:account-access` against your local stack |

CI runs all of these on every pull request, forks included: it starts a fresh local Supabase stack in the runner, runs `local:bootstrap`, then `qa:rls`, `qa:admin`, `qa:public-intake` and `qa:account-access`. No repository secrets are involved. Running them locally first is still the fastest way to debug a failure.

## Where things go

- **Logic lives in `demo/src/lib/`** as pure functions with a `*.test.mjs` next to them (Node's built-in test runner). Add the new test file to `test:unit` in `demo/package.json`.
- **Don't grow `demo/src/SynergyLabDashboard.jsx`.** It is a ~3,000-line component we are breaking up. New UI goes in its own file under `demo/src/components/`, its state and API calls go in a hook under `demo/src/hooks/`, and its pure logic goes in `demo/src/lib/`. Moving existing panels out is a welcome contribution: give the panel its data and callbacks as props, keep state that only the panel uses inside it (see `AuditLogPanel.jsx`), and check the screen in the browser against a local stack with `local:seed-demo` data.
- **Database changes:** add a SQL file to `docs/specs/`, then add it to the manifest in `scripts/ops/sync-local-migrations.mjs` and run `node scripts/ops/sync-local-migrations.mjs`. Never edit `supabase/migrations/` by hand. Write SQL that can be re-run safely (`create … if not exists`, `create or replace`, `drop policy if exists` before `create policy`). Every new table needs row-level security and policies. Show that the access rules work with a smoke test in `scripts/smoke/`.
- **Edge Functions** (`supabase/functions/`) are Deno/TypeScript. Keep secrets in environment variables and never in code.
- **User-facing text** is Korean. Keep it plain, and never present a result as a verdict about a person.

## Documentation

- If your change affects how people install, deploy or use SynergyLab, update `README.md`.
- If it changes a spec (data model, API, access rules, formulas), update the matching file in `docs/specs/`.
- Add one line under today's date at the top of `CHANGELOG.md` saying what changed and why.
- Don't edit `ROADMAP.md`, `task.md` or `docs/reports/`. The maintainers keep those.

## Commits and pull requests

- Write commit messages in the imperative mood, with a short summary line (for example "Add CSV export for team reports").
- Never commit secrets: `.env` files, keys, tokens, or `.env.backup-*`. The CI secret scan will fail the PR.
- Large generated files and personal data don't belong in the repository. That includes real survey answers, even pseudonymous ones.

## Reporting bugs and security issues

- Bugs and feature ideas: open a GitHub issue using a template.
- Security problems: **don't open an issue.** Follow [SECURITY.md](SECURITY.md).

## For maintainers

The maintainers work with AI coding agents under the process in `.agent/agent.md` (a session sync routine, plan-first approval, and keeping `ROADMAP.md` / `task.md` / `CHANGELOG.md` up to date). Outside contributors don't need to follow it. CI smoke runs against a local stack only, so before deploying a schema or function change to the hosted pilot, maintainers also run `qa:smoke` against the pilot. Pilot-specific operations are in `docs/README.md`. Never run `supabase db push` against the pilot project: its schema was applied from `docs/specs` without migration history, so it stays on `npm --prefix demo run qa:ensure-db`.
