# SynergyLab

SynergyLab is a team capability and work-trait analytics system based on a Skill-Trait matrix. This repository contains the demo UI and the agent governance framework for ongoing development.

## Quick start (local, no cloud account needed)

Requirements: Node.js 20+, Docker (Docker Desktop or compatible), about 3 GB of disk for the Supabase images.

```bash
npm --prefix demo ci
npx supabase start                      # local Postgres/Auth/API/Edge runtime + all migrations
npm --prefix demo run local:bootstrap   # local admin/manager/user accounts + demo/.env + scripts/smoke/.env
npx supabase functions serve            # optional: public survey links and account e-mail (separate terminal)
npm --prefix demo run dev               # http://localhost:5173
```

- `local:bootstrap` prints the three local accounts (`admin@synergylab.local`, `manager@…`, `user@…`) with fresh passwords; rerun it any time to reset them. It never touches a non-local Supabase, and it leaves an existing `demo/.env` / `scripts/smoke/.env` that it did not create alone unless you pass `-- --write-env` (the old file is backed up).
- Mail sent by the local stack (account invites, password resets) lands in Mailpit at http://127.0.0.1:54324.
- Reset the database to a clean state: `npx supabase db reset`, then rerun `local:bootstrap`.
- Smoke tests against the local stack: `npm --prefix demo run qa:smoke`.
- Stop everything: `npx supabase stop`.

How the schema is organized: the SQL that production has applied lives in `docs/specs/*.sql`; `supabase/migrations/` is generated from it in dependency order by `node scripts/ops/sync-local-migrations.mjs` (`qa:fast` fails if the two drift). Edit the `docs/specs` file, then rerun the sync script. Draft SQL (`*-draft-*`, `algorithm-evidence-*`, `ax-evidence-*`) is intentionally not part of the migrations.

### First admin on a hosted Supabase project
1. Apply the migrations to a **new, empty** project: `npx supabase link --project-ref <ref>` then `npx supabase db push`. Do not run `db push` against a project whose schema was built from `docs/specs` by hand (such as the existing SynergyLab pilot project): it has no migration history and would re-run everything. Keep using `npm --prefix demo run qa:ensure-db` there.
2. Create your account in the Supabase dashboard (Authentication > Users > Add user).
3. Promote it: `SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/ops/set-app-role.mjs you@example.com admin`.
4. Turn off self sign-up and set the Edge Function secret `ACCOUNT_ACCESS_REDIRECT_ORIGINS` to your site origin (see `docs/plans/account-access-rollout-2026-12-07.md`).

Public intake route:
- App page: `/public/intake/{token}`
- Backend validation/write path: `SUPABASE_URL/functions/v1/public-intake/{token}`
- Optional env: `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`
- Current scope: respondent name, Y-axis survey with respondent-facing `prompt_text`, X-axis skills, and AX self-observation are stored in staging/admin review; operational `matrix_scores` are not auto-updated.
- Account access: people who need to log in (admins, managers, registered members) get an account through email verification inside the app — the admin registers allowed emails (Admin console > "계정 허용 이메일"), the person requests a verification mail on the login screen, opens the link, and sets a password. New accounts are always role `user`. Rollout steps (including the required Supabase Auth settings): `docs/plans/account-access-rollout-2026-12-07.md`. Non-member pseudonymous survey participants never need an account.
- Respondent alias: an admin can attach a pseudonymous alias when issuing an invite (`respondent_alias`); the intake page then pre-fills the alias so participants never type identifying values (`docs/specs/public-intake-alias-update-2026-07-13.sql`).

Admin FDE advisory preview:
- Surface: admin console actual-team management panel
- Current scope: project Type A-F classification, required/support role coverage, and role-gap preview from selected team members.
- Guardrail: preview-only; no DB persistence, public-intake expansion, participant-facing FDE labels, automatic assignment, or operational `matrix_scores` sync.

Vercel deployment for public intake:
- Current pilot deployment: `https://synergylab-demo.vercel.app`
- Public intake page base for preflight: `PUBLIC_INTAKE_PAGE_BASE_URL=https://synergylab-demo.vercel.app/public/intake`
- Initial one-time Vercel project setup uses project root `demo` (build `npm run build`, output `dist`).
- Set Production env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_INTAKE_PAGE_BASE_URL=https://<vercel-domain>/public/intake`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL=https://<supabase-project>.supabase.co/functions/v1/public-intake`.
- `demo/vercel.json` rewrites `/public/intake/{token}` to the SPA entry so message links can be opened directly.
- Deploys: the Vercel project is connected to this GitHub repository (Root Directory `demo`), so merging to `main` deploys production. For a manual deploy run the Vercel CLI from the repository root (not from `demo/`), and keep project identifiers out of git (`demo/.vercel/` is ignored).
- Deploy the Supabase Edge Function separately: `supabase functions deploy public-intake --no-verify-jwt`.
- Deployment preflight: `npm --prefix demo run qa:public-intake-preflight` verifies the deployed SPA rewrite and JWT-free Edge Function access before human pilot invites.
- Synthetic agent pilot: `npm --prefix demo run qa:agent-pilot` validates public intake flow/admin review with built-in personas; it is not algorithm accuracy evidence.
- Closed human pilot prep: `docs/plans/closed-human-pilot-prep-2026-05-03.md` defines the 5-10 participant collection workflow and separated evidence templates.

Survey delivery scope:
- Implemented delivery is manual link sharing: admin issues a public intake invite, copies the generated app URL, and sends it through an external approved channel.
- Automatic email/SMS/Kakao/Slack delivery and bulk dispatch are not implemented.

## Documentation
- Concepts: `docs/concepts/skill-trait-synergy.md`
- Concepts: `docs/concepts/fde-role-model-synergylab-v1.md`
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
- Specs: `docs/specs/public-intake-alias-update-2026-07-13.sql`
- Specs: `docs/specs/account-access-update-2026-12-07.sql`
- Specs: `docs/specs/public-intake-survey.md`
- Specs: `docs/specs/display-mode-update-2026-02-27.sql`
- Specs: `docs/specs/display-mode-aggregation-update-2026-02-27.sql`
- Specs: `docs/specs/matrix-score-sync-update-2026-02-27.sql`
- Specs: `docs/specs/team-synergy-report-update-2026-02-28.sql`
- Specs: `docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`
- Specs: `docs/specs/algorithm-evidence-measurement-model-v1.md`
- Specs: `docs/specs/algorithm-evidence-item-bank-v1-2.md`
- Specs: `docs/specs/algorithm-evidence-item-review-log-v1.md`
- Specs: `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`
- Specs: `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`
- Specs: `docs/specs/team-contribution-balance-model-v1.md`
- Specs: `docs/specs/team-contribution-balance-mapping-v1.md`
- Specs: `docs/specs/team-contribution-behavior-rating-scale-v1.md`
- Specs: `docs/specs/ax-capability-model-v1.md`
- Specs: `docs/specs/ax-capability-team-contribution-crosswalk-v1.md`
- Specs: `docs/specs/ax-behavior-rating-scale-v1.md`
- Specs: `docs/specs/ax-validation-outcome-schema-v1.md`
- Specs: `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`
- Specs: `docs/specs/fde-role-fit-assessment-framework-v1.md`
- Specs: `docs/specs/project-role-deployment-matrix-v1.md`
- Specs: `docs/specs/project-type-classification-checklist-v1.md`
- Specs: `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`
- Plans: `docs/plans/algorithm-evidence-baseline-2026-04-21.md`
- Plans: `docs/plans/saas-evidence-validation-plan-2026-04-21.md`
- Plans: `docs/plans/fde-adoption-roadmap-v1.md`
- Plans: `docs/plans/fde-project-application-analysis-2026-05-18.md`
- Plans: `docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`
- Plans: `docs/plans/agent-public-intake-pilot-runbook-2026-04-29.md`
- Plans: `docs/plans/closed-human-pilot-prep-2026-05-03.md`
- Plans: `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`
- Plans: `docs/plans/account-access-rollout-2026-12-07.md`
- Reports: `docs/reports/survey-deployment-verification-2026-05-14.md`
- Reviews: `docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`
- Reviews: `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`
- Reviews: `docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`
- Reviews: `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`
- Reviews: `docs/reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md`
- Reviews: `docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`
- Reviews: `docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`
- Reviews: `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`
- Reviews: `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`
- Reviews: `docs/reviews/ax-organization-fit-review-2026-04-26.md`
- Reviews: `docs/reviews/ax-capability-theory-background-review-2026-04-26.md`
- Reviews: `docs/reviews/ax-evidence-peer-review-2026-04-28.md`
- Reviews: `docs/reviews/fde-role-deployment-review-packet-v1-2026-05-18.md`
- Reviews: `docs/reviews/fde-project-classification-template-v1-2026-05-18.csv`
- Reviews: `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`
- Reviews: `docs/reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv`
- Reviews: `docs/reviews/fde-project-classification-review-v1-2026-05-18.csv`
- Reviews: `docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`
- Reviews: `docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`
- Reviews: `docs/reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv`
- Reviews: `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`
- Reviews: `docs/reviews/fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv`
- Reviews: `docs/reviews/fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv`
- Reviews: `docs/reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md`
- Reviews: `docs/reviews/survey-theory-scoring-review-2026-04-21.md`
- Reviews: `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv`
- Reviews: `docs/reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv`
- Reviews: `docs/reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv`
- Reviews: `docs/reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv`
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
- Reports: `docs/reports/agent-public-intake-pilot-result-2026-04-29.md`
- Plans: `docs/plans/internal-beta-test-01-2026-06-30.md`
- Plans: `docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`
- Reports: `docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`
- Reports: `docs/reports/fde-internal-mvp-gate-automation-verification-2026-06-30.md`
- Reports: `service-comprehensive-evaluation-2026-07-09.md` (저장소 루트)
- Reviews: `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md` (+ `.csv`, `.jsonl`, `-personas-2026-07-10.json`)
- Reports: `docs/reports/team-synergy-threshold-simulation-sample-2026-07-10.json`
- Reports: `docs/reports/internal-beta-01-d0-readiness-2026-07-10.md`
- Reports: `docs/reports/next-session-handoff-2026-07-10.md`
- Reports: `docs/reports/final-session-audit-2026-07-13.md`

## Agent Governance
- Policy: `.agent/agent.md`
- QA workflow: `.agent/workflows/qa_workflow.md`
- CI gate workflow: `.github/workflows/qa-gate.yml` (fast QA + smoke + smoke-guard + secret scan)
- Release gate workflow (manual): `.github/workflows/release-gate.yml` (FDE reliability gate `--fail-on-no-go`)
- Supabase functions: `supabase/functions/README.md`
- Release docs: `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`

## Status
See `ROADMAP.md` and `task.md` for current milestones and short-term work items.
Latest session handoff: `docs/reports/next-session-handoff-2026-07-10.md`.
