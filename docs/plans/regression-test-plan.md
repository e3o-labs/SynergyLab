# Regression Test Plan (Phase-based)

This plan defines phase-by-phase regression checks so we can validate core behavior after each change.

## Phase 1: Data & Scoring
- Survey input -> Y score normalization
- Skill input -> X score normalization
- Matrix score persistence and history

## Phase 2: Dashboard
- /matrix fetch renders scatter plot
- User selection -> radar chart renders
- Team add/remove -> stats update

## Phase 3: Team Synergy
- Team composition change -> synergy score recompute
- Quadrant balance indicator updates
- Scenario comparison (if enabled)

## Phase 4: Admin
- User CRUD
- Audit log entries on admin actions
- Score override + reason logged

## Smoke Checks
- App boot (demo)
- Admin route access control