---
description: SynergyLab quality assurance workflow (Auditor -> QA -> Writer)
---

# Phase 1: Spec and logic audit (Auditor Persona)
> **Role**: Verify the implementation follows the agreed architecture (e.g., Manager-Worker) and security principles.

1. **Spec review**: Check `docs/specs/` and `.agent/agent.md` for architectural principles.
2. **Pattern checks**:
    - [ ] Architecture principles (Manager-Worker, Plan-Forward, Evaluation Loop) are followed.
    - [ ] Implementation satisfies all requirements in the specs.
3. **Report**: If violations exist, propose fixes; if clear, proceed to QA.

# Phase 2: Functional testing and validation (QA Persona)
> **Role**: Test primary scenarios in a production-like environment.

1. **Functional tests**: Validate core scenarios and expected inputs/outputs.
2. **Test scripts**:
   ```bash
   npm test
   ```
   // Replace with real test command when available.
3. **Automation cadence**: Run smoke tests per PR/commit, and full regression at phase gates.
   - Reference: `docs/plans/test-automation-plan.md`
4. **Plan Mode check**: Confirm state-changing work requires explicit user approval.

# Phase 3: Documentation updates (Writer Persona)
> **Role**: Update documentation to reflect changes from development.

1. **Docs update**:
    - [ ] `README.md`, `CHANGELOG.md`, `ROADMAP.md` are current.
2. **Final report**: Summarize all work and request user approval.