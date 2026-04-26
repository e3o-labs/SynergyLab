# AX Capability And Team Contribution Crosswalk v1 (AEB Draft, 2026-04-26)

## 1. Purpose

본 문서는 `AX Capability Model`과 `team_contribution_balance`를 연결하는 초기 crosswalk다. 목적은 AI-native 조직에서 필요한 AX 행동 역량과 팀 내 기여 신호를 함께 해석하기 위한 것이다.

이 문서는 운영 산식이 아니다.

- AX capability를 team role로 자동 변환하지 않는다.
- 낮은 신호를 개인 결함으로 해석하지 않는다.
- 조직별 AX 성숙도와 업무 맥락 없이 결과를 확정하지 않는다.

## 2. Crosswalk Matrix

| AX capability | Strongly related contribution keys | Secondary contribution keys | Interpretation |
| --- | --- | --- | --- |
| `ai_workflow_fluency` | `implementation_structure`, `quality_completion` | `coordination`, `specialist_depth` | AI 사용 지점을 업무 흐름과 산출물 품질에 연결하는 신호 |
| `automation_judgment` | `critical_evaluation`, `implementation_structure` | `quality_completion`, `domain_judgment` | 자동화 가능성과 사람 판단 필요 영역을 구분하는 신호 |
| `context_engineering` | `specialist_depth`, `implementation_structure` | `idea_generation`, `critical_evaluation` | AI에게 필요한 목표, 자료, 제약, 평가 기준을 구조화하는 신호 |
| `human_ai_collaboration` | `coordination`, `relationship_support` | `implementation_structure`, `idea_generation` | AI 산출물을 팀 협업과 의사결정으로 연결하는 신호 |
| `ai_output_evaluation` | `critical_evaluation`, `quality_completion` | `specialist_depth`, `domain_judgment` | AI 결과의 오류, 누락, 편향, 업무 적합성을 검토하는 신호 |
| `risk_governance_awareness` | `critical_evaluation`, `quality_completion` | `coordination`, `implementation_structure` | AI 사용의 보안, 개인정보, 책임, 규정 리스크를 확인하는 신호 |
| `learning_velocity` | `external_exploration`, `idea_generation` | `specialist_depth`, `execution_drive` | 새 AI 도구와 방식을 빠르게 실험하고 학습하는 신호 |
| `domain_judgment` | `specialist_depth`, `critical_evaluation` | `quality_completion`, `coordination` | AI 결과를 고객/산업/업무 맥락으로 판단하는 신호 |
| `change_enablement` | `coordination`, `execution_drive` | `relationship_support`, `implementation_structure` | AI 도입으로 바뀌는 업무 방식을 팀에 정착시키는 신호 |

## 3. Team Archetype Interpretation

아래 archetype은 제품 분류명이 아니라 내부 해석 보조 용어다.

| AX team need | High-signal capabilities | Contribution support |
| --- | --- | --- |
| AI exploration team | `learning_velocity`, `context_engineering`, `ai_workflow_fluency` | `idea_generation`, `external_exploration`, `specialist_depth` |
| AI implementation team | `ai_workflow_fluency`, `automation_judgment`, `change_enablement` | `implementation_structure`, `execution_drive`, `coordination` |
| AI quality/risk team | `ai_output_evaluation`, `risk_governance_awareness`, `domain_judgment` | `critical_evaluation`, `quality_completion`, `specialist_depth` |
| AI adoption/change team | `human_ai_collaboration`, `change_enablement`, `learning_velocity` | `coordination`, `relationship_support`, `execution_drive` |
| Regulated AI operation team | `risk_governance_awareness`, `domain_judgment`, `automation_judgment` | `critical_evaluation`, `quality_completion`, `implementation_structure` |

## 4. Role Placement Guidance

권장 리포트 방식:

- "역할 후보"로 표현한다.
- "보완 필요 영역"을 함께 표시한다.
- team-local calibration과 organization AX maturity를 함께 표시한다.
- source와 confidence를 반드시 표시한다.

예시:

```text
이 구성원은 현재 관찰 근거 기준으로 AI 결과 검토, 도메인 판단, 완성도 점검 신호가 함께 나타납니다.
규제/품질 민감도가 높은 AI 운영팀에서는 결과 검증 또는 품질 보강 역할 후보로 검토할 수 있습니다.
다만 자동화 기회 발굴 신호는 추가 관찰이 필요합니다.
```

## 5. Evidence Requirements

AX role placement guidance를 표시하려면 최소한 아래가 필요하다.

| Evidence | Minimum |
| --- | --- |
| self-report AX items | capability 관련 2개 이상 문항 |
| manager/PM rating | 최근 프로젝트/TFT 기준 1개 이상 관찰 로그 |
| team context | AX maturity 또는 AI use policy 기록 |
| confidence | source별 confidence 표시 |
| review state | human/domain review 또는 pre-review state 표시 |

## 6. Next Work

1. AX behavior rating scale 작성.
2. AX item bank v1.3 후보 문항 작성.
3. AI synthetic reviewer로 crosswalk 문구 stress test.
4. team contribution review packet에 AX crosswalk review section 추가.
