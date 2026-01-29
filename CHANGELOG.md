# CHANGELOG

## 2026-01-29
- Applied survey seed data in Supabase (trait_surveys/trait_questions).
- Added survey seed SQL and mapped survey IDs in demo input (`docs/specs/survey-seed-2026-01-29.sql`, `demo/src/SynergyLabDashboard.jsx`).
- Refined Phase 2 scope to minimal delivery and dashboard display.
- Added matrix data fetch fallback in demo input/dashboard (`demo/src/SynergyLabDashboard.jsx`).
- Added Phase 2 plan and input system spec (`docs/plans/phase-2-plan.md`, `docs/specs/phase-2-input-spec.md`).
- Added QA plan alignment report (`docs/reports/qa-plan-2026-01-29.md`).
- Implemented Phase 2 input UI and API scaffolds (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).

## 2026-01-28
- Added Supabase schema draft with RLS policies and auth/profile bootstrap trigger (`docs/specs/supabase-schema.sql`).
- Updated short-term tasks to reflect Supabase setup, RLS scope, and CRUD implementation focus.
- Added Phase 1 QA report and updated progress report (`docs/reports/qa-report-2026-01-28.md`, `docs/reports/progress-report-2026-01-28.md`).
- Finalized access control scope and aligned RLS spec (`docs/specs/access-control.md`, `docs/specs/supabase-schema.sql`).
- Added RLS policy update script for Access Control v1.0 (`docs/specs/rls-update-2026-01-28.sql`).
- Added test automation plan and updated QA workflow automation timing (`docs/plans/test-automation-plan.md`, `.agent/workflows/qa_workflow.md`).
- Added RLS smoke test script for automated policy checks (`scripts/smoke/rls-smoke.mjs`).

## 2026-01-27
- Initialized agent governance framework (`.agent/agent.md`, `.agent/workflows/qa_workflow.md`).
- Created standard docs structure under `docs/` and copied existing planning/spec files into it.
- Added `README.md`, `ROADMAP.md`, and `task.md` scaffolding.
- Consolidated concept/theory documents into `docs/concepts/skill-trait-synergy.md` and removed duplicates.
- Reflected team synergy metrics in `docs/specs/data-model.md` and `docs/specs/admin-features-plan.md`.
- Detailed ROADMAP and added expert review report.
- Added team/synergy endpoints to `docs/specs/api-contract-v0.md` and localized regression test plan.
