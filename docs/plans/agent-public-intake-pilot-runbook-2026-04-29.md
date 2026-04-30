# Agent Public Intake Pilot Runbook (2026-04-29)

## Purpose

This runbook defines how to use synthetic agents before a human pilot.

The agent pilot is not scientific validation. It is a controlled stress test for:

- public intake link issue/open/submit flow
- respondent-facing question wording
- AX self-observation capture
- admin summary/detail review surfaces
- overclaiming risk in preview/report language

## Evidence Boundary

Allowed claims:

- "Synthetic agent pilot passed the public intake flow."
- "Admin review surfaces can display raw submission, preview scores, skill input, and AX observations."
- "The scenario is ready for closed human pilot preparation."

Not allowed:

- "The algorithm is accurate."
- "The model is scientifically validated."
- "Synthetic personas prove team-fit recommendations."

## Command

Default run cleans up generated data:

```bash
npm --prefix demo run qa:agent-pilot
```

Keep generated pre-users/submissions for admin console inspection:

```bash
AGENT_PILOT_KEEP_DATA=true npm --prefix demo run qa:agent-pilot
```

Run only the first N built-in personas:

```bash
AGENT_PILOT_PERSONA_COUNT=3 npm --prefix demo run qa:agent-pilot
```

Windows PowerShell equivalent:

```powershell
$env:AGENT_PILOT_KEEP_DATA='true'
npm --prefix demo run qa:agent-pilot
```

## Built-In Persona Coverage

The first script version includes eight synthetic personas:

- `rapid_prototyper`: fast prototype/customer feedback pattern
- `quality_sentinel`: quality/security/risk review pattern
- `automation_operator`: workflow automation/operator pattern
- `customer_bridge`: stakeholder/customer translation pattern
- `legacy_stabilizer`: stable legacy maintenance pattern
- `learning_scout`: new tool scouting/learning pattern
- `delivery_coordinator`: delivery coordination pattern
- `governance_reviewer`: AI governance/risk policy pattern

Each persona submits:

- respondent name
- v1.0 public intake survey responses
- at least three skills
- AX self-observation payload

## Acceptance Criteria

The agent pilot passes only when:

- every persona receives a valid public invite
- every public link returns survey questions with `prompt_text`
- every persona submits successfully through the Edge Function
- admin summary shows `submitted` status and latest preview scores
- admin detail returns raw survey responses, skills, and AX observations
- no write occurs to operational `matrix_scores` from this path

## Human Pilot Handoff

After this passes, the next useful step is a closed human pilot with 5-10 people.

For human pilot, keep these separate:

- self-report public intake
- manager/PM behavior rating
- project outcome note
- reviewer comments about wording and misuse risk

Synthetic results can guide wording fixes, but they must not be treated as validation samples.
