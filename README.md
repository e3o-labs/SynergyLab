# SynergyLab

SynergyLab is a team capability and work-trait analytics system based on a Skill-Trait matrix. This repository contains the demo UI and the agent governance framework for ongoing development.

## Demo
```bash
cd demo
npm install
npm run dev
```

Public intake route:
- App page: `/public/intake/{token}`
- Backend validation/write path: `SUPABASE_URL/functions/v1/public-intake/{token}`
- Optional env: `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`

Vercel deployment for public intake:
- Import this repository into Vercel with project root `demo`.
- Use Vite defaults: build command `npm run build`, output directory `dist`.
- Set Production env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_INTAKE_PAGE_BASE_URL=https://<vercel-domain>/public/intake`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL=https://<supabase-project>.supabase.co/functions/v1/public-intake`.
- `demo/vercel.json` rewrites `/public/intake/{token}` to the SPA entry so message links can be opened directly.
- Deploy the Supabase Edge Function separately: `supabase functions deploy public-intake --no-verify-jwt`.

## Documentation
- Concepts: `docs/concepts/skill-trait-synergy.md`
- Specs: `docs/specs/data-model.md`
- Specs: `docs/specs/api-contract-v0.md`
- Specs: `docs/specs/admin-features-plan.md`
- Specs: `docs/specs/supabase-schema.sql`
- Specs: `docs/specs/access-control.md`
- Specs: `docs/specs/phase-2-input-spec.md`
- Specs: `docs/specs/survey-seed-2026-01-29.sql`
- Specs: `docs/specs/survey-seed-llm-2026-01-29.sql`
- Specs: `docs/specs/survey-llm-framework.md`
- Specs: `docs/specs/survey-llm-generated-2026-01-29.json`
- Specs: `docs/specs/survey-ui-map-template.json`
- Specs: `docs/specs/survey-ui-map-8c2a2d7e-2026-01-29.json`
- Specs: `docs/specs/team-synergy-metrics.md`
- Specs: `docs/specs/evaluation-input-policy.md`
- Specs: `docs/specs/member-card-foundation.md`
- Specs: `docs/specs/member-card-update-2026-02-24.sql`
- Specs: `docs/specs/pre-user-update-2026-02-26.sql`
- Specs: `docs/specs/public-intake-update-2026-04-06.sql`
- Specs: `docs/specs/public-intake-survey.md`
- Specs: `docs/specs/display-mode-update-2026-02-27.sql`
- Specs: `docs/specs/display-mode-aggregation-update-2026-02-27.sql`
- Specs: `docs/specs/matrix-score-sync-update-2026-02-27.sql`
- Specs: `docs/specs/team-synergy-report-update-2026-02-28.sql`
- Plans: `docs/plans/branch-protection-qa-gate-guide-2026-02-27.md`
- Plans: `docs/plans/mvp-roadmap.md`
- Plans: `docs/plans/progress-framework.md`
- Plans: `docs/plans/test-automation-plan.md`
- Plans: `docs/plans/phase-2-plan.md`
- Plans: `docs/plans/automation-execution-plan-2026-02-24.md`
- Plans: `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`
- Plans: `docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`
- Plans: `docs/plans/public-release-process.md`
- Plans: `docs/plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`
- Plans: `docs/plans/project-complete-uat-checklist-2026-03-03.md`
- Reports: `docs/reports/project-complete-user-journey-2026-03-03.md`
- Reports: `docs/reports/project-complete-uat-execution-2026-03-03.md`

## Agent Governance
- Policy: `.agent/agent.md`
- QA workflow: `.agent/workflows/qa_workflow.md`
- CI gate workflow: `.github/workflows/qa-gate.yml`
- Supabase functions: `supabase/functions/README.md`
- Release docs: `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`

## Status
See `ROADMAP.md` and `task.md` for current milestones and short-term work items.
Latest session handoff: `docs/reports/next-session-handoff-2026-02-26.md`.
