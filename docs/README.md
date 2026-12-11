# SynergyLab documentation index

Start with the top-level [README](../README.md) for what SynergyLab is and how to run it. This page lists the design, specification, planning and evidence documents. Most documents are written in Korean.

| Folder | What is in it |
|---|---|
| `concepts/` | Product concept and theory background (start with `skill-trait-synergy.md`) |
| `specs/` | Data model, API contract, access control, metric formulas, and the SQL files that the hosted pilot has applied (`supabase/migrations/` is generated from these) |
| `plans/` | Phase plans, rollout runbooks, release and QA processes |
| `reviews/` | Theory/measurement reviews and reviewer worksheets (CSV templates) |
| `reports/` | Dated QA reports, pilot results, audits and session handoffs (historical records) |

Key starting points:
- Concept: `concepts/skill-trait-synergy.md`
- Data model and API: `specs/data-model.md`, `specs/api-contract-v0.md`, `specs/access-control.md`
- Team synergy formula: `specs/team-synergy-metrics.md`
- Public survey (non-member intake): `specs/public-intake-survey.md`
- Evidence and validation baseline: `plans/algorithm-evidence-baseline-2026-04-21.md`

## Concepts
- [`skill-trait-synergy.md`](concepts/skill-trait-synergy.md)
- [`fde-role-model-synergylab-v1.md`](concepts/fde-role-model-synergylab-v1.md)

## Specs
- [`data-model.md`](specs/data-model.md)
- [`api-contract-v0.md`](specs/api-contract-v0.md)
- [`admin-features-plan.md`](specs/admin-features-plan.md)
- [`supabase-schema.sql`](specs/supabase-schema.sql)
- [`access-control.md`](specs/access-control.md)
- [`phase-2-input-spec.md`](specs/phase-2-input-spec.md)
- [`survey-seed-2026-01-29.sql`](specs/survey-seed-2026-01-29.sql)
- [`survey-seed-llm-2026-01-29.sql`](specs/survey-seed-llm-2026-01-29.sql)
- [`survey-llm-framework.md`](specs/survey-llm-framework.md)
- [`survey-llm-generated-2026-01-29.json`](specs/survey-llm-generated-2026-01-29.json)
- [`survey-ui-map-template.json`](specs/survey-ui-map-template.json)
- [`survey-ui-map-8c2a2d7e-2026-01-29.json`](specs/survey-ui-map-8c2a2d7e-2026-01-29.json)
- [`team-synergy-metrics.md`](specs/team-synergy-metrics.md)
- [`evaluation-input-policy.md`](specs/evaluation-input-policy.md)
- [`member-card-foundation.md`](specs/member-card-foundation.md)
- [`member-card-update-2026-02-24.sql`](specs/member-card-update-2026-02-24.sql)
- [`pre-user-update-2026-02-26.sql`](specs/pre-user-update-2026-02-26.sql)
- [`public-intake-update-2026-04-06.sql`](specs/public-intake-update-2026-04-06.sql)
- [`public-intake-alias-update-2026-07-13.sql`](specs/public-intake-alias-update-2026-07-13.sql)
- [`account-access-update-2026-12-07.sql`](specs/account-access-update-2026-12-07.sql)
- [`public-intake-survey.md`](specs/public-intake-survey.md)
- [`display-mode-update-2026-02-27.sql`](specs/display-mode-update-2026-02-27.sql)
- [`display-mode-aggregation-update-2026-02-27.sql`](specs/display-mode-aggregation-update-2026-02-27.sql)
- [`matrix-score-sync-update-2026-02-27.sql`](specs/matrix-score-sync-update-2026-02-27.sql)
- [`team-synergy-report-update-2026-02-28.sql`](specs/team-synergy-report-update-2026-02-28.sql)
- [`algorithm-evidence-baseline-draft-2026-04-21.sql`](specs/algorithm-evidence-baseline-draft-2026-04-21.sql)
- [`algorithm-evidence-measurement-model-v1.md`](specs/algorithm-evidence-measurement-model-v1.md)
- [`algorithm-evidence-item-bank-v1-2.md`](specs/algorithm-evidence-item-bank-v1-2.md)
- [`algorithm-evidence-item-review-log-v1.md`](specs/algorithm-evidence-item-review-log-v1.md)
- [`algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`](specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md)
- [`algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`](specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql)
- [`team-contribution-balance-model-v1.md`](specs/team-contribution-balance-model-v1.md)
- [`team-contribution-balance-mapping-v1.md`](specs/team-contribution-balance-mapping-v1.md)
- [`team-contribution-behavior-rating-scale-v1.md`](specs/team-contribution-behavior-rating-scale-v1.md)
- [`ax-capability-model-v1.md`](specs/ax-capability-model-v1.md)
- [`ax-capability-team-contribution-crosswalk-v1.md`](specs/ax-capability-team-contribution-crosswalk-v1.md)
- [`ax-behavior-rating-scale-v1.md`](specs/ax-behavior-rating-scale-v1.md)
- [`ax-validation-outcome-schema-v1.md`](specs/ax-validation-outcome-schema-v1.md)
- [`ax-evidence-validation-draft-2026-04-28.sql`](specs/ax-evidence-validation-draft-2026-04-28.sql)
- [`fde-role-fit-assessment-framework-v1.md`](specs/fde-role-fit-assessment-framework-v1.md)
- [`project-role-deployment-matrix-v1.md`](specs/project-role-deployment-matrix-v1.md)
- [`project-type-classification-checklist-v1.md`](specs/project-type-classification-checklist-v1.md)
- [`fde-admin-advisory-runtime-v0-2026-05-19.md`](specs/fde-admin-advisory-runtime-v0-2026-05-19.md)

## Plans
- [`algorithm-evidence-baseline-2026-04-21.md`](plans/algorithm-evidence-baseline-2026-04-21.md)
- [`saas-evidence-validation-plan-2026-04-21.md`](plans/saas-evidence-validation-plan-2026-04-21.md)
- [`fde-adoption-roadmap-v1.md`](plans/fde-adoption-roadmap-v1.md)
- [`fde-project-application-analysis-2026-05-18.md`](plans/fde-project-application-analysis-2026-05-18.md)
- [`fde-closed-human-pilot-linkage-decision-2026-05-18.md`](plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md)
- [`agent-public-intake-pilot-runbook-2026-04-29.md`](plans/agent-public-intake-pilot-runbook-2026-04-29.md)
- [`closed-human-pilot-prep-2026-05-03.md`](plans/closed-human-pilot-prep-2026-05-03.md)
- [`closed-human-pilot-execution-runbook-2026-05-13.md`](plans/closed-human-pilot-execution-runbook-2026-05-13.md)
- [`account-access-rollout-2026-12-07.md`](plans/account-access-rollout-2026-12-07.md)
- [`branch-protection-qa-gate-guide-2026-02-27.md`](plans/branch-protection-qa-gate-guide-2026-02-27.md)
- [`mvp-roadmap.md`](plans/mvp-roadmap.md)
- [`progress-framework.md`](plans/progress-framework.md)
- [`test-automation-plan.md`](plans/test-automation-plan.md)
- [`phase-2-plan.md`](plans/phase-2-plan.md)
- [`automation-execution-plan-2026-02-24.md`](plans/automation-execution-plan-2026-02-24.md)
- [`worktree-parallel-agent-runbook-2026-02-24.md`](plans/worktree-parallel-agent-runbook-2026-02-24.md)
- [`multi-agent-go-no-go-checklist-2026-02-26.md`](plans/multi-agent-go-no-go-checklist-2026-02-26.md)
- [`public-release-process.md`](plans/public-release-process.md)
- [`wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`](plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md)
- [`project-complete-uat-checklist-2026-03-03.md`](plans/project-complete-uat-checklist-2026-03-03.md)
- [`internal-beta-test-01-2026-06-30.md`](plans/internal-beta-test-01-2026-06-30.md)
- [`internal-member-mvp-reliability-gate-2026-06-30.md`](plans/internal-member-mvp-reliability-gate-2026-06-30.md)

## Reviews
- [`algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`](reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md)
- [`algorithm-evidence-item-bank-pre-review-2026-04-23.md`](reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md)
- [`algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`](reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv)
- [`algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`](reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv)
- [`nemotron-personas-korea-aeb-fit-review-2026-04-23.md`](reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md)
- [`big-five-belbin-aeb-fit-review-2026-04-23.md`](reviews/big-five-belbin-aeb-fit-review-2026-04-23.md)
- [`team-contribution-balance-review-packet-v1-2026-04-23.md`](reviews/team-contribution-balance-review-packet-v1-2026-04-23.md)
- [`team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`](reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv)
- [`team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`](reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv)
- [`ax-organization-fit-review-2026-04-26.md`](reviews/ax-organization-fit-review-2026-04-26.md)
- [`ax-capability-theory-background-review-2026-04-26.md`](reviews/ax-capability-theory-background-review-2026-04-26.md)
- [`ax-evidence-peer-review-2026-04-28.md`](reviews/ax-evidence-peer-review-2026-04-28.md)
- [`fde-role-deployment-review-packet-v1-2026-05-18.md`](reviews/fde-role-deployment-review-packet-v1-2026-05-18.md)
- [`fde-project-classification-template-v1-2026-05-18.csv`](reviews/fde-project-classification-template-v1-2026-05-18.csv)
- [`fde-role-fit-observation-template-v1-2026-05-18.csv`](reviews/fde-role-fit-observation-template-v1-2026-05-18.csv)
- [`fde-misuse-risk-feedback-template-v1-2026-05-18.csv`](reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv)
- [`fde-project-classification-review-v1-2026-05-18.csv`](reviews/fde-project-classification-review-v1-2026-05-18.csv)
- [`fde-project-classification-summary-v1-2026-05-18.md`](reviews/fde-project-classification-summary-v1-2026-05-18.md)
- [`fde-project-classification-reviewer-a-v1-2026-05-19.csv`](reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv)
- [`fde-project-classification-reviewer-b-v1-2026-05-19.csv`](reviews/fde-project-classification-reviewer-b-v1-2026-05-19.csv)
- [`fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`](reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv)
- [`fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv`](reviews/fde-misuse-risk-feedback-reviewer-a-v1-2026-05-19.csv)
- [`fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv`](reviews/fde-misuse-risk-feedback-reviewer-b-v1-2026-05-19.csv)
- [`fde-role-deployment-review-summary-template-v1-2026-05-19.md`](reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md)
- [`survey-theory-scoring-review-2026-04-21.md`](reviews/survey-theory-scoring-review-2026-04-21.md)
- [`closed-human-pilot-participant-log-template-2026-05-03.csv`](reviews/closed-human-pilot-participant-log-template-2026-05-03.csv)
- [`closed-human-pilot-manager-rating-template-2026-05-03.csv`](reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv)
- [`closed-human-pilot-outcome-note-template-2026-05-03.csv`](reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv)
- [`closed-human-pilot-wording-feedback-template-2026-05-03.csv`](reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv)
- [`algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md`](reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10-summary.md) (+ `.csv`, `.jsonl`, `-personas-2026-07-10.json`)

## Reports
- [`survey-deployment-verification-2026-05-14.md`](reports/survey-deployment-verification-2026-05-14.md)
- [`project-complete-user-journey-2026-03-03.md`](reports/project-complete-user-journey-2026-03-03.md)
- [`project-complete-uat-execution-2026-03-03.md`](reports/project-complete-uat-execution-2026-03-03.md)
- [`agent-public-intake-pilot-result-2026-04-29.md`](reports/agent-public-intake-pilot-result-2026-04-29.md)
- [`fde-internal-mvp-reliability-gate-current-2026-06-30.md`](reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md)
- [`fde-internal-mvp-gate-automation-verification-2026-06-30.md`](reports/fde-internal-mvp-gate-automation-verification-2026-06-30.md)
- [`service-comprehensive-evaluation-2026-07-09.md`](../service-comprehensive-evaluation-2026-07-09.md) (저장소 루트)
- [`team-synergy-threshold-simulation-sample-2026-07-10.json`](reports/team-synergy-threshold-simulation-sample-2026-07-10.json)
- [`internal-beta-01-d0-readiness-2026-07-10.md`](reports/internal-beta-01-d0-readiness-2026-07-10.md)
- [`next-session-handoff-2026-07-10.md`](reports/next-session-handoff-2026-07-10.md)
- [`final-session-audit-2026-07-13.md`](reports/final-session-audit-2026-07-13.md)

## Pilot deployment notes (maintainers)

Operational notes for the hosted pilot (`https://synergylab-demo.vercel.app`). Forks and self-hosted installs do not need these; see "Deploy your own" in the top-level README.

Public intake route:
- App page: `/public/intake/{token}`
- Backend validation/write path: `SUPABASE_URL/functions/v1/public-intake/{token}`
- Optional env: `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`, `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`
- Current scope: respondent name, Y-axis survey with respondent-facing `prompt_text`, X-axis skills, and AX self-observation are stored in staging/admin review; operational `matrix_scores` are not auto-updated.
- Account access: people who need to log in (admins, managers, registered members) get an account through email verification inside the app — the admin registers allowed emails (Admin console > "계정 허용 이메일"), the person requests a verification mail on the login screen, opens the link, and sets a password. New accounts are always role `user`. Rollout steps (including the required Supabase Auth settings): `plans/account-access-rollout-2026-12-07.md`. Non-member pseudonymous survey participants never need an account.
- Respondent alias: an admin can attach a pseudonymous alias when issuing an invite (`respondent_alias`); the intake page then pre-fills the alias so participants never type identifying values (`specs/public-intake-alias-update-2026-07-13.sql`).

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
- Closed human pilot prep: `plans/closed-human-pilot-prep-2026-05-03.md` defines the 5-10 participant collection workflow and separated evidence templates.

Survey delivery scope:
- Implemented delivery is manual link sharing: admin issues a public intake invite, copies the generated app URL, and sends it through an external approved channel.
- Automatic email/SMS/Kakao/Slack delivery and bulk dispatch are not implemented.

Agent/maintainer governance: `../.agent/agent.md`, `../.agent/workflows/qa_workflow.md`. Current milestones: `../ROADMAP.md`, `../task.md`.
