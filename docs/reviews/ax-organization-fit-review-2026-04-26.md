# AX Organization Fit Review (2026-04-26)

## 1. Review Question

질문: 현재 SynergyLab AEB와 `team_contribution_balance` 작업이 "AI-native/AX 환경에 대응하는 조직에서, 조직 특성에 맞게 사람의 기여 가능성과 역할 배치를 검토한다"는 실제 제품 목적에 맞게 사용할 수 있는가?

검토 결론:

- 현재 AEB는 측정/검증/근거 관리의 기반으로 적합하다.
- `team_contribution_balance`는 팀 내 기여 신호 모델로 유지할 가치가 있다.
- 다만 현재 모델만으로는 AX/AI-native 조직 목적이 충분히 전면화되지 않는다.
- 따라서 AEB 위에 별도 `AX Capability Model`을 추가해야 한다.
- 제품 표현은 "AI-native 조직에 어울리는 사람을 찾아낸다"보다 "AX 역할 배치와 팀 구성 의사결정 보조"로 제한해야 한다.

## 2. Product Reframing

기존 방향:

```text
업무 성향과 팀 기여 신호를 기반으로 팀 구성 의사결정을 보조한다.
```

AX 관점에서 보강한 방향:

```text
SynergyLab은 AI-native/AX 환경에서 조직별 업무 방식, AI 활용 수준, 팀 운영 방식에 맞춰
구성원의 기여 가능성, 보완 필요 영역, 역할 배치 후보를 검토하는 의사결정 보조 시스템이다.
```

중요 제한:

- 개인을 자동 선별하지 않는다.
- 채용/보상/성과평가 자동 판단으로 사용하지 않는다.
- AI 도구 사용 능력만으로 AX 역량을 판단하지 않는다.
- 조직별 AX 성숙도와 업무 맥락을 함께 본다.

## 3. Why Current AEB Still Fits

현재 AEB가 유지되어야 하는 이유:

- 검증되지 않은 알고리즘을 운영 `matrix_scores`에 자동 반영하지 않는 구조가 이미 잡혀 있다.
- public intake, staging write, admin review 흐름이 실제 데이터 수집과 human-in-the-loop 검토에 적합하다.
- team-local calibration은 조직별 AX 성숙도와 업무 방식을 반영하는 데 필요하다.
- manager/PM behavior rating과 project outcome 구조는 실제 AX 역할 배치 효과를 검증하는 데 필요하다.
- evidence level 구조는 제품 표현 과장을 막는 안전장치로 작동한다.

따라서 새 아키텍처로 갈아엎지 않고, AX capability layer를 AEB의 하위 모델로 추가하는 것이 맞다.

## 4. Gap Analysis

| Current asset | Useful for AX? | Gap |
| --- | --- | --- |
| AEB measurement model | Yes | AI-native 업무 역량 축이 아직 없음 |
| v1.2 item bank | Partial | 기술/협업/실행 경향은 있으나 AI workflow 문항 부족 |
| team contribution balance | Yes | 팀 기여 모델이지만 AX 역할 배치 모델은 아님 |
| external trait observations | Yes | Big Five/AI review/manager rating 분리 저장 가능 |
| manager/PM behavior rating | Yes | AX 행동 anchor가 별도 필요 |
| project outcome specs | Yes | AI adoption, automation quality, AI risk event outcome 추가 필요 |

## 5. Theoretical Background To Add

### 5-1. Human-AI Complementarity

AI-native 조직의 핵심은 AI가 사람을 단순 대체하는 것이 아니라, 사람과 AI가 서로 다른 강점을 결합하는 방식이다. Jarrahi(2018)는 AI가 복잡한 정보처리를 확장할 수 있지만, 불확실성과 애매함을 다루는 통합적 판단은 사람이 계속 중요하다고 설명한다.

SynergyLab 적용:

- AX 역량은 AI 사용 빈도보다 "AI 결과를 언제 신뢰하고, 언제 의심하고, 어떻게 업무 판단으로 연결하는가"를 본다.
- `automation_judgment`, `ai_output_evaluation`, `domain_judgment`가 핵심 축이 된다.

### 5-2. Human-AI Interaction Quality

Amershi et al.(2019)의 human-AI interaction guideline은 AI 시스템이 불확실성을 갖고, 사용자가 그 결과를 이해/통제/수정할 수 있어야 한다는 관점을 제공한다.

SynergyLab 적용:

- AX 조직 구성원은 AI output을 그대로 수용하는 사람이 아니라 검토/수정/책임 연결을 할 수 있어야 한다.
- `context_engineering`, `human_ai_collaboration`, `risk_governance_awareness`가 필요하다.

### 5-3. Responsible AI Governance

NIST AI RMF는 AI 위험 관리를 `Govern`, `Map`, `Measure`, `Manage` 기능으로 구조화한다. ISO/IEC 42001은 조직이 AI management system을 수립, 운영, 개선하는 관점을 제공한다.

SynergyLab 적용:

- AX 역량은 개인의 기술 숙련만이 아니라 governance awareness와 조직 운영 절차 이해를 포함해야 한다.
- 리포트에는 source, confidence, evidence level, intended use 제한이 포함되어야 한다.

### 5-4. Future Skills And Workforce Transformation

WEF Future of Jobs 2025는 AI/big data 같은 기술 역량과 함께 analytical thinking, resilience, leadership, collaboration, lifelong learning이 계속 중요하다고 본다.

SynergyLab 적용:

- AX 인재는 AI tool user가 아니라 문제정의, 판단, 협업, 학습 속도, 변화 실행을 함께 갖춘 사람이다.
- `learning_velocity`, `change_enablement`, `human_ai_collaboration`을 별도 축으로 둔다.

### 5-5. Team-Local Calibration

AI-native 조직의 "좋은 역할 배치"는 모든 회사에 동일하지 않다. 조직의 AX 성숙도, 산업 규제, 업무 자동화 수준, 팀의 리스크 허용도에 따라 필요한 조합이 달라진다.

SynergyLab 적용:

- global score보다 team-local calibration을 우선한다.
- 같은 사람도 스타트업 탐색팀, SI 구축팀, 보안/규제 조직에서 다르게 해석될 수 있다.

## 6. Proposed Product Model

AX 목적을 반영한 모델 구조:

```text
AEB foundation
  - measurement model
  - evidence level
  - validation gates

Team contribution balance
  - team role/contribution signals
  - manager/PM behavior rating
  - project outcome links

AX capability model
  - AI workflow fluency
  - automation judgment
  - context engineering
  - human-AI collaboration
  - AI output evaluation
  - risk/governance awareness
  - learning velocity
  - domain judgment
  - change enablement

Team-local calibration
  - organization baseline
  - AX maturity context
  - role placement guidance
```

## 7. Product Output Boundary

권장 출력:

```text
이 구성원은 현재 응답/관찰 근거 기준으로 AI 결과 검토와 도메인 판단 연결 신호가 강합니다.
반면 자동화 기회 발굴과 workflow 재설계 신호는 추가 관찰이 필요합니다.
이 팀에서는 AI 도구 탐색 역할보다 결과 검증/품질 보강 역할 후보로 검토할 수 있습니다.
```

금지 출력:

```text
이 사람은 AI-native 조직에 맞는 사람입니다.
이 사람은 AX 조직에 맞지 않습니다.
이 사람은 AI 시대에 도태될 위험이 큽니다.
```

## 8. Implementation Recommendation

다음 작업은 아래 순서로 진행한다.

1. `AX Capability Model v1` 스펙 작성.
2. AX capability와 `team_contribution_balance` crosswalk 작성.
3. AX manager/PM behavior rating scale 초안 작성.
4. public intake에는 scoring 문항이 아니라 staging-only AX self-observation payload로 먼저 연결한다.
5. AI synthetic reviewer로 AX 문항/리포트 문구를 먼저 pre-review한다.

## 9. References

- NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework
- NIST AI RMF Playbook: https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook
- ISO/IEC 42001:2023 AI management systems: https://www.iso.org/standard/81230.html
- WEF Future of Jobs Report 2025: https://www.weforum.org/publications/the-future-of-jobs-report-2025/
- Jarrahi, M. H. (2018), Human-AI symbiosis in organizational decision making: https://doi.org/10.1016/j.bushor.2018.03.007
- Amershi et al. (2019), Guidelines for Human-AI Interaction: https://doi.org/10.1145/3290605.3300233
