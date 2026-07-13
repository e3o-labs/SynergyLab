# Security Policy

## Scope
This policy applies to the SynergyLab repository and the demo/runtime surfaces described in `README.md`.

## Supported Versions
The project is in active MVP development. Security fixes are applied to the latest `main` branch first.

## Reporting a Vulnerability
1. Do not open a public GitHub issue for undisclosed vulnerabilities.
2. Send a private report to **redsunjin@gmail.com** (repo owner account; interim contact until a dedicated security alias is set up) with:
   - summary and impact,
   - reproduction steps,
   - affected files/endpoints,
   - suggested mitigation (if available).
3. If maintainers provide a dedicated private channel, use that channel as highest priority.

## Response Targets
- Initial acknowledgment: within 3 business days
- Triage decision: within 7 business days
- Remediation target:
  - Critical: as soon as possible, target 72 hours
  - High: target 14 days
  - Medium/Low: next planned release window

## Disclosure Guidelines
- Coordinated disclosure is preferred.
- Public disclosure should wait until a fix is available or a mitigation plan is published.

## Secrets and Data Handling
- Never commit secrets (`.env`, `demo/.env`, `scripts/smoke/.env`).
- Use test-only Supabase projects for smoke scripts.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and DB credentials outside tracked files.

## Out of Scope
- Vulnerabilities requiring physical device access
- Social engineering or credential stuffing not specific to this codebase
- Findings in third-party dependencies without a reproducible project impact
