# CHANGELOG

## 2026-12-30 (dashboard split, part 3)
- Moved the input tab and the sign-in state out of `demo/src/SynergyLabDashboard.jsx` (2,958 → ~2,320 lines):
  - **Components** (`demo/src/components/`): `SessionPanel`, `SurveyForm`, `SkillForm`, `SubmittedTrendPanel` and `MatrixReviewPanel`. The markup is unchanged.
  - **Hooks** (`demo/src/hooks/`): `useAuthSession` (account, role, sign-in form), `useSelfAssessment` (survey and skill forms, submission) and `useMatrixReview` (score override and approval).
  - **Pure logic** (`demo/src/lib/selfAssessment.js`): the checks that run before a submission. Unit tests: 102 (5 new).
- Fixed: signing out, or signing in as someone else in the same tab, now also clears the input tab: e-mail and password fields, user id, survey answers, skill rows, the submitted-result card, and the override draft. The previous account's role is no longer used while the new one loads.
- The e-mail and password fields are also cleared after a successful sign-in.
- Verified in the browser on a local stack: failed and successful sign-in, survey and skill submit, validation messages, override and approval as admin, state kept across tab switches, and nothing left over after sign-out, signing in as a regular user, or switching to the manager account without signing out. No console errors; `qa:rls`/`qa:admin` pass.

## 2026-12-30
- Updated the transitive dependency `es-toolkit` from 1.44.0 to 1.54.0 in `demo/package-lock.json` to resolve Dependabot alert 51 (high: code injection in `compat/template`, fixed in 1.53.1). It comes in through `recharts@3.7.0`, whose `^1.39.3` range already allows the new version, so no `overrides` entry was needed and no other package changed. recharts does not import `template`, so real exposure was low. `qa:fast` passes (97 tests), and the matrix scatter (points, tooltip, display-mode switch) and the radar chart render correctly on a local stack with `local:seed-demo` data.

## 2026-12-22 (dashboard split, part 2)
- Moved the dashboard tab out of `demo/src/SynergyLabDashboard.jsx` (3,587 → ~2,960 lines):
  - **Components** (`demo/src/components/`): `MatrixPanel`, `PersonDetailPanel`, `TeamSimulatorPanel` and `TeamSynergySummary`. The markup is unchanged.
  - **Hooks** (new `demo/src/hooks/`): `useMatrix` owns the people list, display mode and selected person. `useTeamSimulator` owns the team sandbox and its load/save calls.
  - **Pure logic** (`demo/src/lib/teamSimulator.js`): score updates, save validation, and the plan of which members a save adds, keeps or deactivates. Unit tests: 97 (7 new).
- Fixed: signing out, or signing in as someone else in the same tab, now clears the simulated team, the selected person, the people list and the chosen display mode. Before, the next person to sign in still saw the previous user's team members by name.
- Verified in the browser on a local stack with `local:seed-demo` data:
  - **As admin:** the three display modes, picking people on the matrix, loading a sample team (56), adding/removing members, the save validation messages, creating and updating a real team (checked in the database: the removed member was deactivated), a score override, a skill submit, and a profile edit showing up in the detail panel.
  - **As a regular user:** self-only mode and no team management.
  - **Account change:** nothing left on screen after sign-out, after signing in as a regular user, or after switching from admin to manager without signing out.
  - No console errors; `qa:rls`/`qa:admin` pass.

## 2026-12-16 (dashboard split, part 1)
- First step in breaking up `demo/src/SynergyLabDashboard.jsx` (4,074 → ~3,590 lines). No behavior change is intended.
  - The pure logic moved to `demo/src/lib/` with unit tests:
    - `dashboardModel.js`: radar stats, row normalisation, team-from-members, skill score, score tone, survey butterfly rows, formatters.
    - `adminConsoleModel.js`: option lists, edit drafts, and one `filterRowsByQuery` that replaces four copies of the admin list search.
    - `teamSynergyFeedback.js`: warning summary, operator feedback log, v1.2 tuning hints, and the report/feedback-log JSON export payloads and file names.
  - The browser download is now `lib/downloadJson.js`.
  - `ButterflyTraitRow`, `MatrixTooltip` and `AuditLogPanel` (which now owns its own search state) moved to `demo/src/components/`.
  - Unit tests: 90 (24 new).
- Verified on a local stack with `local:seed-demo` data, signed in as the local admin:
  - **Input tab:** survey and skill submit, butterfly rows, skill score.
  - **Dashboard:** matrix tooltip, radar axes, loading a sample team (source message, score 56 in amber, quadrant warning).
  - **Admin console:** user, team and audit-log search, and the team synergy report (warnings high 1 / medium 1, metric values, tuning hint).
  - No console errors; `qa:rls`/`qa:admin` pass. The JSON export buttons were not clicked: their payloads and file names are covered by unit tests.

## 2026-12-16 (local demo seed)
- Added `npm --prefix demo run local:seed-demo` (`scripts/ops/seed-local-demo.mjs`), so a fresh local install has something on the matrix. It adds 10 fictional sample people to a local stack: names end in "(샘플)", e-mails are on `@sample.synergylab.local`, and passwords are random and never printed. Each has self and manager survey answers and skill ratings, so the self/weighted/manager display modes differ. It also adds two sample teams with computed synergy reports: "[샘플] 균형 팀" covers all four quadrants (score 87), and "[샘플] 쏠림 팀" sits in one quadrant (score 56, quadrant warning). The answers are generated to reproduce each target score under the same formula `get_matrix_view` uses. Rerunning resets the data, `--remove` deletes it, and the script refuses non-local URLs (it reuses `readLocalStatus` from `bootstrap-local.mjs`). Unit tests: 65 (`scripts/ops/seed-local-demo.test.mjs`: score round-trip, sample marking, team composition checked with `computeTeamSynergy`). Verified on a local stack: seeding twice, `--remove`, the dashboard as the local admin (sample names, team load, report and warning), and all four smoke suites with sample data present.
- README quick start, CONTRIBUTING and `scripts/ops/README.md` describe the sample data. The older `docs/specs/demo-target-seed-2026-03-13.sql` is marked as the hosted-pilot showcase seed.

## 2026-12-16
- CI smoke now runs against a local Supabase stack started inside the GitHub Actions runner instead of the hosted pilot. The new `Local Stack Smoke` job in `.github/workflows/qa-gate.yml` runs `supabase start` (CLI pinned to 3.6.0; Studio, storage, realtime, analytics and the pooler are left out), `local:bootstrap`, then `qa:rls`, `qa:admin`, `qa:public-intake` and `qa:account-access`. Pull requests from forks and Dependabot now get the full check without repository secrets, and `public-intake`/`account-access` are covered by CI for the first time. The secret-gated `smoke` job, `check-secrets` and `smoke-guard` were removed, along with the job's dependence on the `SUPABASE_*`/`TEST_*` repository secrets. CI no longer touches the pilot DB; maintainers run `qa:smoke` against the pilot before deploying there. Verified locally in a worktree with no env files: all four suites pass, including the `psql` schema-ensure path CI takes (10 spec files re-applied cleanly on the migrated DB), and `qa:fast` passes (60 tests).
- `local:bootstrap` now uses a `supabase` CLI on `PATH` first and calls `npx supabase` without the `npm_config_prefix=demo` that `npm --prefix demo run` exports. That variable made the nested npx look for a global install under `demo/lib`, which failed in the first CI run because the runner has the CLI as a binary, not in the npx cache (regression test in `local-setup.test.mjs`, 61 unit tests).
- `npx supabase start` already serves both Edge Functions, so the quick start no longer lists `npx supabase functions serve` (it is only needed for hot reload). README, CONTRIBUTING and `scripts/smoke/README.md` describe the new CI check.

## 2026-12-11
- Relicensed the project under the Apache License 2.0, replacing "all rights reserved" (maintainer decision). Added the canonical license text in `LICENSE`, a `NOTICE` file, and `"license": "Apache-2.0"` in `demo/package.json` and its lockfile. README and CONTRIBUTING now say contributions are accepted under Apache-2.0 (inbound = outbound, section 5). The README is explicit that the advisory-only guardrail is a project request the license does not enforce. Every commit in the history is from the maintainer or from agents the maintainer ran, so no outside contributor consent was needed.
- Rewrote `README.md` for people outside the team: what SynergyLab is, the advisory-only guardrail up front, the feature list and what is not implemented, the local quick start, a "Deploy your own" guide (Supabase + any static host, env var table, first admin), the repository layout, and the development commands. The 108-line document list and the hosted pilot's operating notes moved to the new `docs/README.md` index, with relative links checked.
- Rewrote `CONTRIBUTING.md` for outside contributors: local setup, the check matrix (including that fork PRs can't run the smoke tests in CI), where code goes (pure logic in `demo/src/lib/` with tests, no new code in the dashboard god-component, schema changes through `docs/specs` and the migration manifest), what docs to touch, and a maintainers section that keeps the `.agent/` governance and the pilot "never `db push`" rule. The license line states the code is still all rights reserved and asks contributors to open an issue before contributing code.
- Added GitHub PR and issue templates (bug, feature with a guardrail question, security contact link) (`.github/`).
- Ignored `.env.backup-*`: the `scripts/smoke/.env` backup written by `local:bootstrap --write-env` held cloud credentials and was not covered by any ignore rule (review finding on PR #10). A regression test is in `scripts/ops/local-setup.test.mjs` (60 unit tests).

## 2026-12-10
- Added a one-command local install path so the project runs without a cloud account: `npx supabase start` now builds the full database from `supabase/migrations/` (15 migrations), and `npm --prefix demo run local:bootstrap` creates local admin/manager/user accounts with fresh passwords and writes `demo/.env` / `scripts/smoke/.env` for the local stack (it refuses non-local URLs and leaves env files it did not create alone unless `--write-env` is given, backing them up). Self sign-up is off in `supabase/config.jsonc`, and `public-intake`/`account-access` run with `verify_jwt: false` like production (`supabase/config.jsonc`, `supabase/seed.sql`, `scripts/ops/bootstrap-local.mjs`).
- `supabase/migrations/` is generated from the applied `docs/specs/*.sql` files by `scripts/ops/sync-local-migrations.mjs`, which stays the single source of truth; `qa:fast` runs `check:migrations` and fails on drift. Draft and demo-seed SQL are excluded. Verified on a fresh local stack: all migrations apply in order, and `qa:ensure-db`, `qa:rls`, `qa:admin`, `qa:public-intake` and `qa:account-access` pass, plus a browser sign-in as the local admin with the nine seeded survey items loading.
- Added `scripts/ops/set-app-role.mjs` to promote the first admin of a new install (any Supabase project, service-role key read from the environment or `scripts/smoke/.env`).
- `account-access` no longer defaults to the pilot domain for redirects: without `ACCOUNT_ACCESS_REDIRECT_ORIGINS` only local dev origins are allowed, so another install's mails cannot point at this project's site. **The pilot deployment must set `ACCOUNT_ACCESS_REDIRECT_ORIGINS=https://synergylab-demo.vercel.app` when the function is deployed** (rollout doc step 4 updated).
- The dashboard's default survey id can be overridden with `VITE_DEFAULT_SURVEY_ID`.
- README: new local quick start and hosted first-admin steps; replaced the stale "no Git integration / manual deploy" note (the Vercel project deploys on merge to `main`). Unit tests: 59 (`scripts/ops/local-setup.test.mjs`).

## 2026-12-07
- Added email-verified account access for the people who need to log in (admins, managers, registered members), without any in-app sign-up that could bypass admin control. An admin registers allowed emails in the new "계정 허용 이메일" panel of the admin console; the person requests a verification mail from the login screen, which calls the new `account-access` Edge Function. For an allowlisted email it sends an invite mail (new account) or a password-reset mail (existing account); the link returns to the app, which opens the "입력" tab and asks for a new password. New accounts are always `user`; manager/admin promotion stays in "사용자 관리". Non-member pseudonymous survey participants are unaffected (no accounts). The code is on branch `feature/email-account-access-2026-12-07`; **DB SQL, Auth settings, function deploy, and the Vercel deploy are not applied yet** because the Supabase project is paused and the previous Personal Access Token was revoked (`docs/plans/account-access-rollout-2026-12-07.md`).
- Added the allowlist schema as additive SQL: `signup_allowlist` (email normalization trigger, admin-only RLS, audit-log trigger for admin changes) and `claim_signup_request` (atomic allowlist check + 60-second per-email cooldown, `service_role` only) (`docs/specs/account-access-update-2026-12-07.sql`, registered in the `qa:ensure-db` auto-apply list but intentionally not a hard schema marker so CI stays green before the SQL is applied).
- The `account-access` Edge Function returns the same neutral 200 for non-allowlisted, cooldown, existing-account and mail-failure cases so allowlist membership is not revealed, validates the email format (400 only for malformed input), and only honors redirect targets from an allowed-origin list (`supabase/functions/account-access/index.ts`).
- Login screen: replaced the "Supabase Auth 사용자" wording with plain language, added the verification-mail request card, the set-new-password panel for invite/recovery links, and a friendly message for expired or reused links; the originating link type is captured before the Supabase client clears the URL (`demo/src/AccountAccess.jsx`, `demo/src/lib/accountAccess.js`, `demo/src/lib/authLinkCapture.js`, `demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`, `demo/src/main.jsx`). Pure logic has 8 unit tests wired into `qa:fast` (50 tests total).
- Added `qa:account-access` (deployed-function and allowlist smoke, excluded from `qa:smoke` because it attempts one invite mail) and `scripts/ops/deploy-edge-function.mjs`, which deploys an Edge Function through the Management API for environments where the `supabase` CLI rejects new-format `sbp_v0_` tokens (`scripts/smoke/account-access-smoke.mjs`, `scripts/ops/deploy-edge-function.mjs`, `demo/package.json`).
- Documented the new endpoints, table, and access rules (`docs/specs/api-contract-v0.md` §7, `docs/specs/data-model.md` §21, `docs/specs/access-control.md`, `supabase/functions/README.md`, `scripts/smoke/README.md`, `README.md`).

## 2026-08-10
- Removed the hardcoded `SURVEY_QUESTIONS` array from the dashboard "입력" tab and switched it to reading `trait_questions` from the database, so the registered-member input screen and the public intake page now render the same nine items from one source. The stale array had frozen the short 2026-01-29 wording and never picked up the longer situational `prompt_text` added on 2026-04-06. No SQL or RLS change was needed: the existing `trait_questions_select_authenticated` policy already permits the logged-in member SELECT. Verified against the live database with a regular test-user JWT — the REST projection matches `resolve_public_intake_link` on id, prompt text, and both anchors for all nine items; `qa:fast` (42 tests), `qa:rls`, and `qa:admin` pass (`demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`).
- Extracted trait-question normalization and survey scoring into a pure module with unit tests in `qa:fast` as `test:trait-questions`. The score formula is now question-count agnostic and reproduces the legacy nine-item `((sum - 9) / 36) * 100` result exactly; display text falls back `prompt_text` → `category` → `성향 문항`, mirroring the public intake path (`demo/src/lib/traitSurveyQuestions.js`, `demo/src/lib/traitSurveyQuestions.test.mjs`, `demo/package.json`).
- Added loading, error, and empty states to the survey section (submit is disabled until items load) and dropped the `(X축)`/`(Y축)` suffixes from the "성향 설문"/"스킬 입력" headings; the matrix legend keeps its axis explanation. The skill input and submission flows are unchanged (`demo/src/SynergyLabDashboard.jsx`).
- Removed the unused repository-root `SynergyLabDashboard.jsx` (258 lines). It was a mock-data scaffold added in the initial commit `21cf984` ("Initialize agent governance and demo scaffolding") and never modified since; it shared only its filename with the actually-built `demo/src/SynergyLabDashboard.jsx` (4,052 lines). Verified unused before deletion: the sole import (`demo/src/App.jsx`) is the relative `./SynergyLabDashboard.jsx`, which resolves inside `demo/src/`, the Vite root is `demo/` so the build never reaches the repository root, and every other repository mention refers to the `demo/src/` path. `npm --prefix demo run qa:fast` passes.

## 2026-07-13
- Ran a pre-close three-axis audit (security, documentation currency, contract currency) at `db6638d`; verdict: no blockers for internal beta D1. Findings and same-session resolutions are recorded in `docs/reports/final-session-audit-2026-07-13.md`.
- Added the respondent-alias feature so admins assign the pseudonym instead of hardcoding examples: additive SQL adds `public_intake_invites.respondent_alias`, extends `issue_public_intake_invite` (optional alias param, old 4-arg signature dropped) and `get_public_intake_link` (plain alias in `subject`); the Edge Function exposes `subject.respondent_alias`, the admin console gains an alias input with a no-identifying-values warning, and the public intake page pre-fills the alias and no longer hardcodes `selim1` examples. Backward compatible: alias-less invites keep the manual-entry flow. Deployment (DB apply, function deploy, Vercel redeploy) is pending for the next session (`docs/specs/public-intake-alias-update-2026-07-13.sql`, `supabase/functions/public-intake/index.ts`, `demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`, `demo/src/PublicIntakePage.jsx`, `scripts/smoke/ensure-pre-user-schema.mjs`).
- Audit remediations: removed plaintext Vercel project/org ids from README and the 2026-07-10 handoff, pinned the gitleaks image to `v8.30.1`, fixed the README Vercel import-vs-manual-deploy contradiction, indexed 13 recent documents in README, marked the completed D0 readiness item in ROADMAP/task, and updated `api-contract-v0.md` with the alias contract plus the previously undocumented `POST /matrix_scores` self-upsert path.

## 2026-07-10
- Completed internal beta D0 operator readiness end-to-end and closed out all four remaining blockers found during the check: restored the paused Supabase project, generated a working `SUPABASE_SERVICE_ROLE_KEY` after the prior one had appeared in plaintext in a session transcript (rotated via a new `secret`-type API key, disabled legacy API keys project-wide, verified `qa:public-intake`/`qa:smoke` still pass), registered all 7 required `SUPABASE_*`/`TEST_*` repository secrets for CI via `gh secret set`, and discovered the Vercel project had no Git integration at all (`link: null`) so `main` pushes were never auto-deploying — redeployed production directly via `vercel deploy --prod` and confirmed the live bundle serves current wording.
- Created 6 pseudonymous internal beta participants (`selim1`-`selim6`, `pre_users.external_ref=internal_beta_01_2026_07`) with one-time public intake invites; token log kept only in the untracked `.private/` directory.
- Reworded public intake anonymity guidance so the consent copy and name field no longer imply a real name is expected, given the pseudonymous run (`demo/src/PublicIntakePage.jsx`).
- Consolidated two independently-drafted `next-session-handoff-2026-07-10.md` files (from concurrent sessions) into one, documenting the git/deployment/roster state and resolved blockers (`docs/reports/next-session-handoff-2026-07-10.md`).
- Executed the first AI synthetic pre-review run per protocol v1: a 5-persona panel (real `nvidia/Nemotron-Personas-Korea` records selected by role filter, model `claude-fable-5`, prompt `aeb-ai-reviewer-protocol-v1`) independently reviewed all 27 v1.2 item bank candidates (135 reviews). Aggregation classifies 2 candidates high-risk (both v1.0 legacy anchors), 7 needs-human-review, 7 revise-first, 11 low-risk (all v1.2 candidates), shrinking the human high-attention set from 27 to 9 items. Outputs are labeled AI-assisted pre-review only and do not replace human content validity evidence (`docs/reviews/algorithm-evidence-ai-pre-review-v1-2-2026-07-10.jsonl`, `.csv`, `-summary.md`, `docs/reviews/algorithm-evidence-ai-pre-review-personas-2026-07-10.json`).
- Added the AI pre-review aggregator implementing protocol sections 8-10 (schema/range/coverage validation, CSV/JSONL export, classification summary) with unit tests in `qa:fast` (`scripts/ops/aggregate-ai-prereview.mjs`, `scripts/ops/aggregate-ai-prereview.test.mjs`).
- Added a deterministic synthetic threshold sensitivity simulator that reuses the client `computeTeamSynergy` formula with threshold injection and compares warning trigger rates across baseline/conservative/aggressive profiles (1000 synthetic teams, seed 20260710: 64%/58%/73% any-warning). Labeled as engineering reference, not accuracy or validity evidence; unit tests in `qa:fast` (`scripts/ops/simulate-team-synergy-thresholds.mjs`, `docs/reports/team-synergy-threshold-simulation-sample-2026-07-10.json`).

## 2026-07-09
- Added a comprehensive service evaluation report covering theory, validation evidence, operating harness, and improvement-loop maturity as of 2026-07-09 (`service-comprehensive-evaluation-2026-07-09.md`).
- Aligned theory framing with existing review decisions: the concept doc now describes the Y axis as a self-defined work-preference indicator that references Big 5/HEXACO as background only, and clarifies that `psychological_safety_proxy` is a trait-cohesion estimate, not a direct psychological-safety measure. UI labels now show `성향 응집(추정)`; the JSON/DB key stays `psychological_safety_proxy` for applied v1.1 compatibility and renames to `trait_cohesion_proxy` with the v1.2 schema change (`docs/concepts/skill-trait-synergy.md`, `docs/specs/team-synergy-metrics.md`, `demo/src/SynergyLabDashboard.jsx`).
- Extracted the team synergy calculation from the dashboard component into a pure module with unit tests, so the spec formula, UI, and future smoke checks share one implementation. Dashboard behavior is unchanged; `qa:fast` now runs the new `test:synergy` suite (`demo/src/lib/teamSynergyMetrics.js`, `demo/src/lib/teamSynergyMetrics.test.mjs`, `demo/src/SynergyLabDashboard.jsx`, `demo/package.json`).
- Added the WG-3 loop-closing comparison script: it compares pre-change and post-change tuning recommendation reports and returns `improved`/`regressed`/`unchanged`/`insufficient_data` with rollback-review guidance, without applying any thresholds. CLI regression tests are included in `qa:fast` as `test:tuning-compare` (`scripts/ops/compare-team-synergy-tuning-windows.mjs`, `scripts/ops/compare-team-synergy-tuning-windows.test.mjs`, `scripts/ops/README.md`, `demo/package.json`).
- Hardened CI and fixed a latent QA Gate defect: the smoke job's job-level `if` referenced the `secrets` context, which GitHub Actions rejects at workflow validation ("Unrecognized named-value: secrets"), so the QA Gate workflow could never run in that form. Secret gating now uses a `check-secrets` job that exposes a `has-secrets` output from step-level env. Added a `smoke-guard` job that fails when smoke is skipped on push/workflow_dispatch due to missing secrets (pull_request runs — fork or Dependabot, which never receive repository Actions secrets — are exempt, and upstream `fast` failures are not misreported as secret problems); a `secret-scan` job running the MIT-licensed gitleaks CLI directly (gitleaks-action@v2 requires GITLEAKS_LICENSE for organization repos); and a manual `Release Gate` workflow wiring the FDE reliability gate `--fail-on-no-go` with report artifact upload (`.github/workflows/qa-gate.yml`, `.github/workflows/release-gate.yml`).

## 2026-06-30
- Set the next execution goal as `internal_beta_01_2026_07`: a 5-10 member internal evidence-collection beta with D0-D5 execution plan, entry gates, No-Go rules, private data boundaries, and explicit prohibition on public release, HR use, automatic assignment, or validated recommendation claims (`docs/plans/internal-beta-test-01-2026-06-30.md`, `task.md`, `ROADMAP.md`).
- Added a verification report for the FDE internal MVP gate automation: `test:fde-gate` PASS, `qa:fast` PASS, current real reviewer-data gate remains `no_go`, and `qa:smoke` is blocked at missing Supabase service env after fast QA passes (`docs/reports/fde-internal-mvp-gate-automation-verification-2026-06-30.md`).
- Added regression coverage for the FDE internal MVP reliability gate CLI and included the synthetic-fixture test in `qa:fast`, so `go_internal_advisory` and `no_go` decision paths are verified without fabricating real reviewer evidence (`scripts/ops/summarize-fde-review-gate.test.mjs`, `demo/package.json`, `scripts/ops/README.md`, `docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`).
- Added an internal-member MVP reliability gate for FDE role advisory work: a plan defining the fastest path from current review templates to trusted internal advisory use, plus a non-destructive ops script and current No-Go report that summarize project classification, misuse-risk, and role-fit observation CSVs into a Go/No-Go decision (`docs/plans/internal-member-mvp-reliability-gate-2026-06-30.md`, `scripts/ops/summarize-fde-review-gate.mjs`, `docs/reports/fde-internal-mvp-reliability-gate-current-2026-06-30.md`, `scripts/ops/README.md`).
- Tightened public/user-facing wording so public intake and self-submit results are framed as staging-only response-trend previews, not scores, grades, automatic fit judgments, or operational `matrix_scores` updates (`demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`, `task.md`, `ROADMAP.md`).

## 2026-05-19
- Prepared FDE L1 human/domain review execution working copies: reviewer A/B project classification CSVs, reviewer A/B misuse-risk CSVs, closed human pilot reviewer-only role-fit observation CSV with pseudonymous refs `p01`-`p10`, and a review summary template. These files are inputs for human review and do not contain completed reviewer judgments (`docs/reviews/fde-project-classification-reviewer-a-v1-2026-05-19.csv`, `docs/reviews/fde-role-fit-observation-review-v1-closed-human-pilot-2026-05-19.csv`, `docs/reviews/fde-role-deployment-review-summary-template-v1-2026-05-19.md`).
- Added the admin-only FDE `project classification + role deployment advisory` runtime v0. The demo admin team-management panel now previews Type A-F classification, required/support role coverage, and role gaps from six project axes plus selected team role signals; the output is not persisted and does not change public intake, participant-facing labels, automatic assignment, HR use, or operational `matrix_scores` (`demo/src/SynergyLabDashboard.jsx`, `demo/src/lib/fdeRoleAdvisory.js`, `docs/specs/fde-admin-advisory-runtime-v0-2026-05-19.md`).
- Added FDE classifier regression coverage and folded it into `qa:fast` before lint/build (`demo/src/lib/fdeRoleAdvisory.test.mjs`, `demo/package.json`).

## 2026-05-18
- Decided to link closed human pilot evidence collection with FDE role-fit observation only as a separated reviewer-only stream. The linkage decision prohibits participant-facing FDE labels, public-intake question expansion, operational `matrix_scores` sync, HR use, and automatic role assignment; the closed pilot prep/runbook now reference this boundary (`docs/plans/fde-closed-human-pilot-linkage-decision-2026-05-18.md`, `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`, `docs/plans/closed-human-pilot-prep-2026-05-03.md`).
- Added the first FDE Type A-F manual classification pass for five current/planned workstreams: closed human pilot, public intake operations, AEB v1.2 content validity review, FDE role deployment review, and the future admin-console advisory prototype. The admin runtime prototype remains blocked until FDE-L1 review summary, while public intake operations is treated as a Type B stability track (`docs/reviews/fde-project-classification-review-v1-2026-05-18.csv`, `docs/reviews/fde-project-classification-summary-v1-2026-05-18.md`).
- Added the FDE human/domain review packet plus project classification, role-fit observation, and misuse-risk feedback CSV templates. The packet defines reviewer roles, rubrics, disagreement rules, and FDE-L1 exit criteria before any runtime UI, public-intake expansion, or `matrix_scores` sync (`docs/reviews/fde-role-deployment-review-packet-v1-2026-05-18.md`, `docs/reviews/fde-project-classification-template-v1-2026-05-18.csv`, `docs/reviews/fde-role-fit-observation-template-v1-2026-05-18.csv`, `docs/reviews/fde-misuse-risk-feedback-template-v1-2026-05-18.csv`).
- Added FDE project application analysis that maps the new FDE role model, role-fit framework, project deployment matrix, checklist, and adoption roadmap onto the current public-intake/AEB/AX/team-synergy architecture. The recommended first product shape is `project classification + role deployment advisory`, not public-intake expansion or operational `matrix_scores` sync (`docs/plans/fde-project-application-analysis-2026-05-18.md`).
- Indexed the FDE documentation set in README, ROADMAP, and task tracking, including the application analysis, review packet, manual Type A-F classification outputs, and the later admin-console advisory prototype gate after pilot review.

## 2026-05-14
- Re-verified survey deployment and evaluation QA: Supabase `ACTIVE_HEALTHY`, Vercel production env present, `qa:public-intake-preflight`, `qa:public-intake`, and `qa:smoke` all passed. Clarified that current survey delivery is manual link issue/copy through admin plus external-channel sending, not automated email/SMS/Kakao/Slack or bulk dispatch (`docs/reports/survey-deployment-verification-2026-05-14.md`, `README.md`, `docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`, `task.md`, `ROADMAP.md`).

## 2026-05-13
- Deployed the `demo` app to Vercel as `synergylab-demo`, persisted the production Vite public env vars, confirmed Supabase remained `ACTIVE_HEALTHY`, and completed `qa:public-intake-preflight` PASS against `https://synergylab-demo.vercel.app/public/intake`. Closed human pilot invites are now blocked on participant execution logistics rather than deployment routing (`docs/reports/public-intake-preflight-report-2026-05-11.md`, `README.md`, `task.md`, `ROADMAP.md`).
- Added the closed human pilot execution runbook with the current deployment gate, participant briefing, invite execution steps, rater instructions, wording feedback prompts, completion summary, and execution No-Go rules (`docs/plans/closed-human-pilot-execution-runbook-2026-05-13.md`).

## 2026-05-11
- Recorded the public-intake deployment preflight attempt as No-Go because the deployed page base URL is not configured locally and the linked Supabase project is `INACTIVE`, while `qa:fast` still passes. Also improved public-intake smoke/preflight error output so network `cause` details such as DNS `ENOTFOUND` are visible (`docs/reports/public-intake-preflight-report-2026-05-11.md`, `scripts/smoke/public-intake-smoke.mjs`, `scripts/smoke/public-intake-deploy-preflight.mjs`).
- Restored the linked Supabase `SynergyLab` project through the Management API, confirmed it reached `ACTIVE_HEALTHY`, and re-ran `qa:public-intake` successfully. The deployment preflight remains blocked only on the missing deployed app page base URL (`docs/reports/public-intake-preflight-report-2026-05-11.md`).

## 2026-05-03
- Added a public-intake deployment preflight command that issues a temporary invite, checks the deployed SPA rewrite for `/public/intake/{token}` with and without a trailing slash, checks CORS, and verifies the Edge Function resolves the invite without auth before closed human pilot invites (`scripts/smoke/public-intake-deploy-preflight.mjs`, `demo/package.json`, `scripts/smoke/README.md`).
- Added a closed human pilot preparation package that converts the synthetic public-intake PASS into a 5-10 participant evidence-collection workflow while keeping self-report, manager/PM behavior ratings, project/TFT outcome notes, and wording/misuse-risk feedback as separate streams (`docs/plans/closed-human-pilot-prep-2026-05-03.md`, `docs/reviews/closed-human-pilot-participant-log-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-manager-rating-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-outcome-note-template-2026-05-03.csv`, `docs/reviews/closed-human-pilot-wording-feedback-template-2026-05-03.csv`).

## 2026-04-29
- Ran the synthetic agent public-intake pilot against the deployed flow with eight built-in personas, recorded PASS results, and tightened public-intake/admin/team-synergy wording so preview/staging signals are not presented as operational scores or confirmed fit (`docs/reports/agent-public-intake-pilot-result-2026-04-29.md`, `demo/src/PublicIntakePage.jsx`, `demo/src/SynergyLabDashboard.jsx`).
- Added synthetic agent public-intake pilot automation with built-in personas that issue real public links, submit survey/skill/AX observations through the deployed Edge Function, and verify admin summary/detail while keeping the result clearly outside algorithm-validity evidence (`scripts/smoke/agent-public-intake-pilot.mjs`, `demo/package.json`, `docs/plans/agent-public-intake-pilot-runbook-2026-04-29.md`).

## 2026-04-28
- Added public intake survey display metadata: `trait_questions.prompt_text` plus AEB display fields are returned through the Edge Function, shown on the public page/admin raw detail, and covered by public-intake smoke. This does not change operational `matrix_scores`.
- Added AX evidence peer review that treats the current theory/model as internal pilot-ready but not validated scoring, with major risks around construct overlap, self-report limits, outcome linkage, role opportunity bias, and product claim wording (`docs/reviews/ax-evidence-peer-review-2026-04-28.md`).
- Added AX behavior rating scale v1 for manager/PM observed evidence, including `not_observed`, opportunity level, confidence, behavior anchors, source agreement, and bias controls (`docs/specs/ax-behavior-rating-scale-v1.md`).
- Added AX validation outcome schema v1 and non-applied SQL draft for project context, role placement decisions, behavior ratings, outcomes, risk events, and recommendation feedback (`docs/specs/ax-validation-outcome-schema-v1.md`, `docs/specs/ax-evidence-validation-draft-2026-04-28.sql`).
- Updated README, ROADMAP, and task tracking to move AX work from theory-only review toward behavior/outcome validation design.

## 2026-04-26
- Added AX organization fit review to align AEB with SynergyLab's AI-native/AX role placement purpose, keeping the model as decision support rather than automatic selection (`docs/reviews/ax-organization-fit-review-2026-04-26.md`).
- Added AX Capability Model v1 with capability keys for AI workflow fluency, automation judgment, context engineering, human-AI collaboration, AI output evaluation, risk/governance awareness, learning velocity, domain judgment, and change enablement (`docs/specs/ax-capability-model-v1.md`).
- Added AX capability to team contribution crosswalk to connect AX behavior signals with `team_contribution_balance` without turning the crosswalk into an operating score (`docs/specs/ax-capability-team-contribution-crosswalk-v1.md`).
- Added AX capability theory background review covering human-AI complementarity, human-AI interaction, responsible AI governance, future skills, team-local calibration, and testing standards (`docs/reviews/ax-capability-theory-background-review-2026-04-26.md`).
- Added staging-only AX self-observation collection to public intake, including Edge Function/RPC payload support, admin raw detail display, and smoke validation expectations. Operational `matrix_scores` remain unchanged.
- Updated README, ROADMAP, and task tracking to show AX as an AEB extension layer.

## 2026-04-23
- Added AEB content validity review packet for item bank v1.2, including reviewer roles, independent scoring workflow, decision rules, disagreement handling, and L1 exit criteria (`docs/reviews/algorithm-evidence-content-validity-review-packet-v1-2-2026-04-23.md`).
- Added AEB item review log spec with reviewer-level and candidate-summary grains, derived decision rules, CSV headers, and product safety notes (`docs/specs/algorithm-evidence-item-review-log-v1.md`).
- Added human review execution templates for v1.2 item bank: reviewer-level CSV, candidate-summary CSV, and pre-review risk notes (`docs/reviews/algorithm-evidence-item-review-log-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-review-summary-template-v1-2026-04-23.csv`, `docs/reviews/algorithm-evidence-item-bank-pre-review-2026-04-23.md`).
- Added Nemotron-Personas-Korea fit review for AEB, concluding it is useful for AI-assisted synthetic pre-review but not sufficient to replace human content validity evidence (`docs/reviews/nemotron-personas-korea-aeb-fit-review-2026-04-23.md`).
- Added AI synthetic reviewer protocol v1 for AEB, covering Nemotron-Personas-Korea reviewer panel roles, prompt guardrails, JSON/CSV outputs, validation checks, and product safety constraints (`docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md`).
- Added Big Five/Belbin AEB fit review, limiting `big5_chat` to AI experiment/pre-review use, treating Big Five as optional external evidence, and avoiding direct Belbin implementation before license review (`docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md`).
- Added non-applied external trait observations SQL draft and SynergyLab-owned team contribution balance model candidate to keep Big Five/text-inferred/AI/manager evidence separate from operational `matrix_scores` (`docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`, `docs/specs/team-contribution-balance-model-v1.md`).
- Added team contribution balance mapping and manager/PM behavior rating scale drafts for AEB review, keeping all contribution signals advisory and non-operational (`docs/specs/team-contribution-balance-mapping-v1.md`, `docs/specs/team-contribution-behavior-rating-scale-v1.md`).
- Added team contribution balance review packet and CSV templates for mapping and behavior rating anchor review (`docs/reviews/team-contribution-balance-review-packet-v1-2026-04-23.md`, `docs/reviews/team-contribution-balance-mapping-review-template-v1-2026-04-23.csv`, `docs/reviews/team-contribution-behavior-rating-review-template-v1-2026-04-23.csv`).
- Updated README, ROADMAP, and task tracking to move v1.2 item bank from draft creation to content validity review execution.

## 2026-04-21
- Added Algorithm Evidence Baseline(AEB) phase plan to separate algorithm/theory/validation work from feature delivery, with Theory, Measurement, Team Calibration, and Validation model tracks (`docs/plans/algorithm-evidence-baseline-2026-04-21.md`).
- Added non-applied AEB SQL draft for survey metadata, team-local calibration surfaces, qualitative ratings, project outcomes, recommendation feedback, and validation run registry (`docs/specs/algorithm-evidence-baseline-draft-2026-04-21.sql`).
- Added AEB measurement model v1 with construct map, directional/intensity/domain/overall scoring, response quality, confidence, team-local calibration formula, and validation gates (`docs/specs/algorithm-evidence-measurement-model-v1.md`).
- Added AEB item bank v1.2 draft with 27 legacy/candidate items, bipolar work-situation anchors, content validity review rubric, and pilot form gates (`docs/specs/algorithm-evidence-item-bank-v1-2.md`).
- Added AEB survey theory/measurement review and SaaS evidence companion docs, keeping public intake/staging/admin review intact and prohibiting unvalidated automatic sync to operational `matrix_scores` (`docs/reviews/survey-theory-scoring-review-2026-04-21.md`, `docs/plans/saas-evidence-validation-plan-2026-04-21.md`).
- Updated README, ROADMAP, and task tracking to show AEB as a separate product baseline phase.

## 2026-04-06
- Added additive public-intake SQL scaffold for non-member self input: invite/submission staging tables, summary RPCs, admin invite issue/revoke RPCs, and source-preserving `map_pre_user_to_account` update (`docs/specs/public-intake-update-2026-04-06.sql`).
- Extended DB schema ensure markers/migration list and smoke docs to cover the new public-intake SQL (`scripts/smoke/ensure-pre-user-schema.mjs`, `scripts/smoke/README.md`).
- Updated API/doc index and roadmap/task references for public-intake Step 1 implementation (`docs/specs/api-contract-v0.md`, `docs/specs/public-intake-survey.md`, `README.md`, `ROADMAP.md`, `task.md`).
- Added Supabase Edge Function scaffold for public-intake token resolve and submit routes, backed by SQL helper RPCs (`supabase/functions/public-intake/index.ts`, `supabase/functions/README.md`).
- Added admin console/API client public-intake integration for invite issue/revoke, summary refresh, one-time link copy, and self preview display (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).
- Expanded smoke coverage with admin-side public-intake invite checks and a separate deployed Edge Function smoke script/command (`scripts/smoke/admin-console-smoke.mjs`, `scripts/smoke/public-intake-smoke.mjs`, `demo/package.json`, `scripts/smoke/README.md`).

## 2026-04-02
- Added concrete public-intake survey design for moving from demo seed data to real non-member self input, including invite token lifecycle, staging write path, source-preserving mapping changes, admin UI scope, and QA gates (`docs/specs/public-intake-survey.md`, `README.md`, `ROADMAP.md`, `task.md`).

## 2026-03-03
- Added non-applied conservative v1.2 SQL draft for team synergy report thresholds (`37/73/27`) with `report_version=v1.2-rc-conservative` and `computed_by=report_v1_2_rc_conservative` (`docs/specs/team-synergy-report-v1-2-conservative-draft-2026-03-03.sql`).
- Added end-state user journey report covering role-based flows (user/registrar/manager/admin/ops), integrated scenario, and remaining gaps (`docs/reports/project-complete-user-journey-2026-03-03.md`, `README.md`).
- Added project-complete UAT checklist with role-based test gates, end-to-end pass criteria, failure severity, and Go/No-Go decision template (`docs/plans/project-complete-uat-checklist-2026-03-03.md`, `README.md`, `task.md`).
- Executed project-complete UAT automation pass (`qa:smoke` + ops analysis/candidate scripts) and recorded execution report with pending manual UI verification (`docs/reports/project-complete-uat-execution-2026-03-03.md`, `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-03.json`, `docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-03.json`).

## 2026-03-02
- Added non-destructive WG-3 candidate generator to produce conservative/aggressive v1.2 threshold profiles with SQL target preview from recommendation reports (`scripts/ops/generate-team-synergy-v12-candidates.mjs`, `docs/reports/team-synergy-v12-candidate-proposal-sample-2026-03-02.json`).
- Added WG-3 safe-change plan for v1.2 rollout with freeze gates, staged apply flow, and rollback checklist (`docs/plans/wg3-v12-safe-change-plan-2026-03-02.md`).
- Added non-destructive WG-3 feedback-log analyzer that outputs recommendation JSON only (no auto-apply), with sample input/output artifacts (`scripts/ops/analyze-team-synergy-feedback-log.mjs`, `scripts/ops/README.md`, `docs/specs/team-synergy-feedback-log-sample-2026-03-02.json`, `docs/reports/team-synergy-tuning-recommendation-sample-2026-03-02.json`).
- Added WG-3 operations stabilization plan with execution scope, completion criteria, and risks for v1.2 preparation (`docs/plans/wg3-operations-stabilization-plan-2026-03-02.md`).
- Added admin-console feedback log loop for team synergy operations: local accumulation on report export, recent log rendering, feedback-log JSON export, and clear action (`demo/src/SynergyLabDashboard.jsx`).
- Expanded team synergy metrics spec with `team_synergy_feedback_log_v1` export format (`docs/specs/team-synergy-metrics.md`).
- Added WG-3 v1.2 tuning recommendation baseline on admin console using feedback-log rules (lookback/min samples/category ratio/false-positive/false-negative triggers) and documented the same thresholds (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`).
- Re-ran `npm --prefix demo run qa:smoke` and confirmed PASS after WG-3 feedback-loop integration.

## 2026-03-01
- WG-3 운영 고정 미세조정: 팀 시너지 경고 카드에 지표 라벨/현재값 표시, 심각도 한글 라벨/요약 카운트(high/medium) 노출 추가 (`demo/src/SynergyLabDashboard.jsx`).
- 팀 시너지 JSON 내보내기 포맷 확장: `team.member_count`, `summary.score_total`, `summary.warning_*` 메타를 추가해 운영 검토/공유 시 가독성 개선 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`).
- WG-3 실사용 피드백 수집 보강: 관리자 콘솔에 피드백 카테고리/메모 입력을 추가하고 JSON 내보내기 `operator_feedback` 메타로 동봉 (`demo/src/SynergyLabDashboard.jsx`, `docs/specs/team-synergy-metrics.md`).
- 변경 후 회귀 확인: `npm --prefix demo run qa:smoke` PASS.

## 2026-02-28
- Added WG-3 team synergy report v1 SQL spec with report/recompute RPC definitions (`docs/specs/team-synergy-report-update-2026-02-28.sql`).
- Added team synergy report API client methods for report fetch, recompute, and history retrieval (`demo/src/api/apiClient.js`).
- Added admin console "팀 시너지 리포트 v1" section with report display, recompute action, warning list, history panel, and JSON export (`demo/src/SynergyLabDashboard.jsx`).
- Updated API/spec docs and roadmap/task links for WG-3 execution progress (`docs/specs/api-contract-v0.md`, `docs/specs/team-synergy-metrics.md`, `docs/plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`, `task.md`, `ROADMAP.md`, `README.md`).
- Re-ran `npm --prefix demo run qa:smoke` after WG-3 integration and confirmed PASS.
- Fixed WG-3 SQL ambiguity (`member_count`) in `get_team_synergy_report` and re-applied migration safely via `create or replace`.
- Extended admin smoke permission helper to treat RPC `P0001 permission denied` as expected forbidden outcome and added WG-3 recompute negative-path validation (`scripts/smoke/admin-console-smoke.mjs`).
- Re-ran `npm --prefix demo run qa:admin` and `npm --prefix demo run qa:smoke` after Supabase SQL re-apply and confirmed PASS.
- Expanded `qa:rls` pre-user coverage for WG-2 role boundaries (user/registrar/manager) including `map_pre_user_to_account` flow and mapped-row protection checks (`scripts/smoke/rls-smoke.mjs`).
- Re-ran `npm --prefix demo run qa:rls` and `npm --prefix demo run qa:smoke` after WG-2 smoke expansion and confirmed PASS.
- Added pre-user staging API client methods (`getPreUsers`, `createPreUser`, `mapPreUserToAccount`, `getPreUserMappingHistory`) and integrated a minimal admin console panel for pre-user list/create/map/history flow (`demo/src/api/apiClient.js`, `demo/src/SynergyLabDashboard.jsx`).
- Expanded `qa:admin` with pre-user admin path checks (admin create/map success + normal user create forbidden) and confirmed `qa:admin`/`qa:smoke` PASS.
- Updated API contract with WG-2 pre-user staging endpoints and RPC mapping behavior (`docs/specs/api-contract-v0.md`).
- WG-3 운영 고정 v1.1: 팀 시너지 경고 `metric_key`를 `avg_y`로 정합화하고 `report_version`을 `v1.1`로 상향 (`docs/specs/team-synergy-report-update-2026-02-28.sql`, `docs/specs/team-synergy-metrics.md`).
- 운영 콘솔 팀 시너지 JSON 내보내기에 export 메타(`export_version`, `exported_at`, `team`)를 추가하고 파일명에 `report_version`을 반영 (`demo/src/SynergyLabDashboard.jsx`).
- v1.1 반영 후 `npm --prefix demo run qa:admin` 및 `npm --prefix demo run qa:smoke` 재검증 PASS.
- DB schema ensure 자동화를 다중 마이그레이션 기준으로 확장하고 적용 이력 로그(`public.schema_migration_log`)를 도입 (`scripts/smoke/ensure-pre-user-schema.mjs`, `demo/package.json`).
- `qa:ensure-db` 명령 추가 및 `qa:rls` 선행 단계로 연결, CI 단계명/스모크 문서를 DB schema ensure 기준으로 동기화 (`.github/workflows/qa-gate.yml`, `scripts/smoke/README.md`).
- DB 연결 미설정 시에는 REST 마커 기반 확인만 수행하도록 안전 모드 추가(객체 존재 확인, 내용 변경 검증 한계 명시).
- `schema_migration_log` 정의를 별도 SQL 스펙으로 분리하고 자동 적용 목록에 포함 (`docs/specs/schema-migration-log-update-2026-03-01.sql`, `scripts/smoke/ensure-pre-user-schema.mjs`).

## 2026-02-27
- Confirmed pre-user staging schema application on Supabase and re-ran QA gates to green: `npm --prefix demo run qa:rls` PASS, `npm --prefix demo run qa:smoke` PASS (`docs/reports/qa-report-2026-02-26.md`).
- Re-evaluated multi-agent readiness after blocker removal and updated decision from `No-Go` to `Go` (`docs/reports/multi-agent-decision-2026-02-26.md`, `task.md`).
- Finalized evaluation input/display policy spec v1.0 with default modes, weight rules, and role-based visibility (`docs/specs/evaluation-input-policy.md`).
- Added release baseline docs for controlled public-readiness (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`).
- Added WG-4 operations guide for applying Branch Protection with QA Gate required checks (`docs/plans/branch-protection-qa-gate-guide-2026-02-27.md`).
- Synchronized integrator documents for Phase B kickoff (`README.md`, `ROADMAP.md`, `task.md`, `docs/plans/next-session-execution-plan-2026-02-26.md`, `docs/reports/next-session-handoff-2026-02-26.md`, `docs/reports/next-session-prompt-2026-02-26.md`).
- Re-ran `npm --prefix demo run qa:smoke` after Phase B document integration and confirmed PASS with existing bundle-size warning retained.
- Added policy-driven `display_mode` scaffolding in dashboard/API client with role-based mode restrictions and request propagation hooks (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`, `docs/specs/api-contract-v0.md`).
- Re-ran `npm --prefix demo run qa:smoke` after `display_mode` integration and confirmed PASS.
- Added additive SQL spec for server-side display mode normalization and matrix read RPC (`docs/specs/display-mode-update-2026-02-27.sql`).
- Switched matrix read client path to RPC-first (`/rpc/get_matrix_view`) with legacy `matrix_scores` fallback for non-migrated environments (`demo/src/api/apiClient.js`).
- Re-ran `npm --prefix demo run qa:smoke` after server-side `display_mode` read-path update and confirmed PASS (bundle warning ~`799.26 kB` persists).
- Added follow-up SQL for mode-specific matrix aggregation from latest source records (`weighted_mix` 60/40, `manager_only` source-priority, operational fallback) (`docs/specs/display-mode-aggregation-update-2026-02-27.sql`).
- Updated roadmap/task/handoff to mark Branch Protection as conditional for current solo worktree workflow, with mandatory adoption at collaboration/deployment transition.
- Added manager RPC spec to sync policy-derived display scores into operational `matrix_scores` (`docs/specs/matrix-score-sync-update-2026-02-27.sql`, `docs/specs/api-contract-v0.md`, `docs/specs/evaluation-input-policy.md`).
- Removed legacy `matrix_scores` direct-read fallback from matrix client path and switched to RPC-only read (`demo/src/api/apiClient.js`).
- Relaxed `sync_matrix_scores_from_display` permission guard for SQL Editor/service contexts (`auth.uid()` null), while keeping manager/admin enforcement for authenticated user contexts (`docs/specs/matrix-score-sync-update-2026-02-27.sql`).
- Resolved bundle-size warning by applying Vite manual chunk splitting (vendor-core/recharts/supabase/icons) and confirmed `qa:smoke` PASS without >500 kB chunk warning (`demo/vite.config.js`).
- Added WG-3 completion execution plan for team synergy report v1 (DB/RPC, admin console render/save/export, QA/doc sync) (`docs/plans/wg3-team-synergy-report-v1-execution-plan-2026-02-28.md`).

## 2026-02-26
- Added multi-agent Go/No-Go decision checklist with required gates, scoring rules, and orchestration recording template (`docs/plans/multi-agent-go-no-go-checklist-2026-02-26.md`).
- Updated governance policy to define default `No-Go`, orchestration-owned decision flow, and mandatory decision logging (`.agent/agent.md`).
- Extended worktree runbook with pre-start Go/No-Go step and single-track fallback rule (`docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`).
- Linked the new decision policy from project docs and operating task queue (`README.md`, `ROADMAP.md`, `task.md`).
- Recorded first Go/No-Go evaluation for the current session and selected `No-Go` due to WG-2 external blocker (`docs/reports/multi-agent-decision-2026-02-26.md`).
- Expanded team synergy metrics spec with report v1 output template, warning rules, and admin-console linkage scope (`docs/specs/team-synergy-metrics.md`, `ROADMAP.md`, `task.md`).
- Added pre-user schema automation script and wired `qa:rls` to auto-check/apply SQL when DB URL is configured (`scripts/smoke/ensure-pre-user-schema.mjs`, `docs/specs/pre-user-update-2026-02-26.sql`, `demo/package.json`, `scripts/smoke/README.md`, `scripts/smoke/.env.example`).
- Added GitHub Actions QA gate workflow for PR/push automation (fast QA + conditional smoke QA) (`.github/workflows/qa-gate.yml`, `README.md`, `ROADMAP.md`, `task.md`).
- Added next-session execution artifacts (execution plan, handoff, start prompts) for immediate continuation (`docs/plans/next-session-execution-plan-2026-02-26.md`, `docs/reports/next-session-handoff-2026-02-26.md`, `docs/reports/next-session-prompt-2026-02-26.md`).
- Executed Phase A QA commands and recorded failure details caused by missing `SUPABASE_DB_URL`/`DATABASE_URL` during pre-user schema auto-apply (`docs/reports/qa-report-2026-02-26.md`).
- Re-evaluated multi-agent Go/No-Go after Phase A and kept `No-Go` with WG-2 external blocker unresolved (`docs/reports/multi-agent-decision-2026-02-26.md`, `task.md`).
- Added supplemental verification results showing `qa:admin` and standalone `rls-smoke` pass, isolating the blocker to pre-user schema ensure path (`docs/reports/qa-report-2026-02-26.md`, `docs/reports/multi-agent-decision-2026-02-26.md`, `task.md`).
- Hardened pre-user schema ensure DB connection resolution to support direct URL aliases and password-based fallback composition from Supabase project URL (`scripts/smoke/ensure-pre-user-schema.mjs`, `scripts/smoke/.env.example`, `scripts/smoke/README.md`, `.github/workflows/qa-gate.yml`).

## 2026-02-25
- Merged `int-member-card` into `main` and integrated WG-0/1/2 outputs in a single release line.
- Added QA gate command set and admin console smoke automation (`demo/package.json`, `scripts/smoke/admin-console-smoke.mjs`, `scripts/smoke/README.md`).
- Expanded admin console UX safety (검색/필터, 위험 액션 확인, 로딩 가드) and improved API error message formatting (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).
- Added member card foundation specs and additive SQL/RLS/RPC draft (`docs/specs/member-card-foundation.md`, `docs/specs/member-card-update-2026-02-24.sql`, `docs/specs/data-model.md`, `docs/specs/access-control.md`, `docs/specs/api-contract-v0.md`).
- Re-ran integrated QA on `main` and confirmed `npm --prefix demo run qa:smoke` PASS (lint/build/RLS/admin smoke). 
- Added MVP-gated public release process and linked it from roadmap/task/readme (`docs/plans/public-release-process.md`, `ROADMAP.md`, `task.md`, `README.md`).
- Hardened worktree runbook with mandatory safety rules, boot/shutdown steps, and lock-error handling (`docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`).
- Added next-session handoff doc for safe synchronization and worktree-based restart (`docs/reports/next-session-handoff-2026-02-25.md`).

## 2026-02-24
- Reviewed handoff/governance docs and re-synced project state (`docs/reports/session-handoff-2026-02-24.md`, `.agent/agent.md`, `README.md`, `ROADMAP.md`, `task.md`).
- Re-ran QA baseline and confirmed pass for lint/build/RLS smoke and preview HTTP response (`npm --prefix demo run lint`, `npm --prefix demo run build`, `node scripts/smoke/rls-smoke.mjs`, preview HTTP 200).
- Confirmed missing `demo` test script (`npm --prefix demo test`) and recorded the automation gap.
- Added session QA report and refreshed next-step task priorities (`docs/reports/qa-report-2026-02-24.md`, `task.md`).
- Added priority-group based automation execution plan aligned with `.agent` and QA workflow (`docs/plans/automation-execution-plan-2026-02-24.md`, `task.md`, `README.md`).
- Reviewed requirement for registrar-led account creation and admin data entry without user account, then added phased task items (`docs/reports/review-registration-admin-data-entry-2026-02-24.md`, `task.md`).
- Initialized parallel worktree branches and added expert-agent runbook (`.worktrees/*`, `docs/plans/worktree-parallel-agent-runbook-2026-02-24.md`, `README.md`, `task.md`).

## 2026-02-23
- Executed RLS smoke test and verified pass for manager override/approve and manager-sourced inputs (`scripts/smoke/rls-smoke.mjs`).
- Updated QA result and task status after smoke execution (`docs/reports/qa-report-2026-01-30.md`, `task.md`).
- Added local env ignore rules to prevent secret files from being committed (`.gitignore`).
- Verified demo UI smoke baseline via build and preview HTTP response (`demo`, `docs/reports/qa-report-2026-01-30.md`).
- Hid admin override panel for non-manager accounts and added role-based guard in handlers (`demo/src/SynergyLabDashboard.jsx`).
- Fixed lint issue by moving admin target initialization out of effect body (`demo/src/SynergyLabDashboard.jsx`).
- Fixed member detail panel to reflect updated user data by deriving radar stats from X/Y and resolving selected user from latest matrix state (`demo/src/SynergyLabDashboard.jsx`).
- Added admin console baseline with user management, team operations, and audit log viewer plus supporting API client methods (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).

## 2026-01-29
- Removed mock fallback; demo now requires Supabase config.
- Added Supabase env example and REST wiring for demo input (`demo/.env.example`, `demo/src/api/apiClient.js`).
- Applied survey seed data in Supabase (trait_surveys/trait_questions).
- Added survey seed SQL and mapped survey IDs in demo input (`docs/specs/survey-seed-2026-01-29.sql`, `demo/src/SynergyLabDashboard.jsx`).
- Refined Phase 2 scope to minimal delivery and dashboard display.
- Added matrix data fetch fallback in demo input/dashboard (`demo/src/SynergyLabDashboard.jsx`).
- Added Phase 2 plan and input system spec (`docs/plans/phase-2-plan.md`, `docs/specs/phase-2-input-spec.md`).
- Added QA plan alignment report (`docs/reports/qa-plan-2026-01-29.md`).
- Implemented Phase 2 input UI and API scaffolds (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).
- Allowed authenticated users to insert/update their own matrix scores (`docs/specs/rls-update-2026-01-28.sql`, `docs/specs/supabase-schema.sql`, `docs/specs/access-control.md`).
- Recorded Phase 2 smoke test results (`docs/reports/qa-report-2026-01-29.md`).
- Added LLM survey generation framework, sample set, and UI map template (`docs/specs/survey-llm-framework.md`, `docs/specs/survey-llm-generated-2026-01-29.json`, `docs/specs/survey-ui-map-template.json`).
- Added LLM-derived survey seed and mapped UI display texts (`docs/specs/survey-seed-llm-2026-01-29.sql`, `docs/specs/survey-ui-map-8c2a2d7e-2026-01-29.json`).

## 2026-01-30
- Updated progress report with Phase 2/3 status (`docs/reports/progress-report-2026-01-30.md`).
- Refreshed roadmap status and task list (`ROADMAP.md`, `task.md`).
- Defined admin correction/approval flow with RPC + RLS updates and spec alignment (`docs/specs/supabase-schema.sql`, `docs/specs/rls-update-2026-01-30.sql`, `docs/specs/access-control.md`, `docs/specs/phase-2-input-spec.md`, `docs/specs/api-contract-v0.md`, `docs/specs/data-model.md`, `docs/specs/admin-features-plan.md`).
- Added team synergy metrics spec and demo 계산/표시 (`docs/specs/team-synergy-metrics.md`, `demo/src/SynergyLabDashboard.jsx`).
- Added synergy metrics spec to README docs list (`README.md`).
- Added admin override/approve panel in demo input (`demo/src/SynergyLabDashboard.jsx`, `demo/src/api/apiClient.js`).
- Recorded QA report for admin override + synergy metrics (`docs/reports/qa-report-2026-01-30.md`).
- Extended RLS smoke test to cover manager override/approve + manager inputs (`scripts/smoke/rls-smoke.mjs`).
- Updated smoke test loader to reuse `demo/.env` (`scripts/smoke/rls-smoke.mjs`, `scripts/smoke/README.md`).
- Added smoke env template and local loader for required test credentials (`scripts/smoke/.env.example`, `scripts/smoke/rls-smoke.mjs`, `scripts/smoke/README.md`).
- Added Post-MVP plan for self/manager input split and display policy (`docs/plans/mvp-roadmap.md`).
- Refined Next planning items for input separation and display policy (`ROADMAP.md`).
- Added next task item for evaluation input separation/design (`task.md`).
- Added evaluation input/display policy spec template (`docs/specs/evaluation-input-policy.md`, `README.md`).
- Filled default display policy (self only) and weight baseline (60/40) (`docs/specs/evaluation-input-policy.md`).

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
