# FDE Admin Advisory Runtime v0

Date: 2026-05-19

## Status

Implemented as an admin-only preview in the demo app. This is not a persisted decision system and does not update operational scoring data.

## Scope

The first functional application of the FDE document set is `project classification + role deployment advisory` inside the admin console team-management surface.

Runtime v0 reads:
- six project context axes: requirement volatility, customer touch frequency, operational sensitivity, technical complexity, AI/automation potential, delivery pressure
- selected team members' `role_in_team`, `role`, or profile role signals

Runtime v0 returns:
- primary Type A-F project classification
- secondary Type A-F signal and confidence level
- required FDE role set
- recommended support roles
- missing required/support role gaps
- current team role signal counts

## Product Guardrails

The runtime v0 result remains advisory only.

Explicitly disabled:
- automatic role assignment
- public-intake question expansion
- participant-facing FDE labels
- operational `matrix_scores` synchronization
- hiring, compensation, performance review, or HR use
- database persistence of FDE advisory output

## Implementation

- UI surface: `demo/src/SynergyLabDashboard.jsx`
- Classification and role coverage logic: `demo/src/lib/fdeRoleAdvisory.js`
- Regression test: `demo/src/lib/fdeRoleAdvisory.test.mjs`
- Local command: `npm --prefix demo run test:fde`
- Fast QA gate: `npm --prefix demo run qa:fast`

## Review Gate

Before expanding beyond this preview, complete the FDE human/domain review cycle:
- at least two reviewers
- Type A-F disagreement summary
- role-fit observation summary
- high/critical misuse-risk removal
- Phase FDE-2 decision on persistence, public-intake impact, and any operational score linkage
