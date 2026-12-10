# Contributing Guide

## Prerequisites
- Node.js 20+
- npm
- Docker (for the local Supabase stack used by the smoke tests)

## Local Setup
Requires Docker. No cloud account is needed:
```bash
npm --prefix demo ci
npx supabase start
npm --prefix demo run local:bootstrap
npm --prefix demo run dev
```
See "Quick start" in `README.md`. Schema changes go in `docs/specs/*.sql`, followed by `node scripts/ops/sync-local-migrations.mjs` (add new files to its manifest); `qa:fast` fails if `supabase/migrations/` drifts.

## Branching and Worktree Rules
1. Do not develop directly on `main`.
2. Use feature branches and, when needed, isolated git worktrees.
3. Follow runbook: `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`.
4. Keep shared files (`README.md`, `ROADMAP.md`, `task.md`, `CHANGELOG.md`) synchronized by the Integrator role.

## Required QA Before Merge
```bash
npm --prefix demo run qa:fast
npm --prefix demo run qa:rls
npm --prefix demo run qa:admin
npm --prefix demo run qa:smoke
```

If external blockers prevent full smoke execution, document failure cause and next action in a QA report under `docs/reports/`.

## Documentation Expectations
For behavior or process changes, update related docs:
- specs: `docs/specs/*`
- plans/runbooks: `docs/plans/*`
- operations/reporting: `docs/reports/*`, `task.md`, `CHANGELOG.md`

## Commit Guidelines
- Use concise, imperative commit messages.
- Group related changes in one commit.
- Avoid mixing refactors and behavior changes without clear reason.

## Pull Request Checklist
- [ ] Scope and motivation are clear
- [ ] QA commands run (or blockers documented)
- [ ] Docs updated
- [ ] No secret files or credentials included
- [ ] Backward compatibility impact noted
