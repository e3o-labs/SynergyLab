# AX Capability Theory Background Review (2026-04-26)

## 1. Purpose

본 문서는 SynergyLab `AX Capability Model`의 이론적 배경을 별도 정리한 AEB review 문서다. 목적은 AI-native/AX 조직에서 사람을 자동 선별하는 것이 아니라, 조직 맥락에 맞는 역할 배치와 팀 구성 의사결정을 보조하기 위한 근거 구조를 명확히 하는 것이다.

핵심 주장:

- AX 역량은 AI 도구 사용 빈도가 아니다.
- AX 역량은 사람, AI 시스템, 업무 프로세스, 조직 거버넌스가 함께 작동하는 방식에서 관찰된다.
- 따라서 개인 설문만으로 확정하지 않고, manager/PM 행동평가, 프로젝트 outcome, 조직 AX 성숙도, 리스크 맥락을 함께 봐야 한다.

## 2. Theory Pillars

### 2-1. Socio-Technical Systems

AX 전환은 기술 도입만의 문제가 아니라 사람, 업무 설계, 프로세스, 조직 규칙의 공동 최적화 문제다.

SynergyLab 적용:

- `ai_workflow_fluency`는 도구 숙련이 아니라 workflow 안에서 AI 사용 지점을 배치하는 역량으로 본다.
- `change_enablement`는 개인 성향이 아니라 조직 변화 실행 행동으로 본다.
- 조직별 AX maturity context를 calibration에 포함한다.

Claim boundary:

- SynergyLab은 조직 컨설팅 평가를 대체하지 않는다.
- 개인의 AX 역량을 조직 성과로 직접 인과 주장하지 않는다.

### 2-2. Human-AI Complementarity

Jarrahi(2018)는 AI가 복잡한 정보처리를 확장할 수 있지만, 불확실성/애매함/맥락 판단에서는 인간의 통합적 판단이 중요하다고 본다.

SynergyLab 적용:

- `automation_judgment`: AI에 맡길 수 있는 일과 사람이 판단해야 하는 일을 구분.
- `domain_judgment`: AI 결과를 고객/산업/운영 맥락으로 평가.
- `ai_output_evaluation`: AI 결과의 오류와 누락을 검토.

Claim boundary:

- AI와 사람의 상호보완성을 근거로 삼되, 특정 개인이 항상 특정 역할에 적합하다고 단정하지 않는다.

### 2-3. Human-AI Interaction And Oversight

Amershi et al.(2019)는 AI 시스템 사용에서 사용자가 AI의 상태, 불확실성, 오류 가능성을 이해하고 개입할 수 있어야 함을 강조한다.

SynergyLab 적용:

- `context_engineering`: AI가 처리할 목표, 제약, 자료, 평가 기준을 구조화.
- `human_ai_collaboration`: AI 결과를 팀 협업과 의사결정 과정으로 연결.
- `risk_governance_awareness`: AI 사용의 책임, 보안, 개인정보, 편향 리스크 인식.

Claim boundary:

- UI guideline을 개인 역량 검사로 전환하지 않는다.
- AX capability는 관찰 가능한 업무 행동으로만 해석한다.

### 2-4. Responsible AI Governance

NIST AI RMF는 AI 위험 관리를 `Govern`, `Map`, `Measure`, `Manage` 기능으로 구조화한다. ISO/IEC 42001은 조직이 AI management system을 운영하고 개선하는 관점을 제공한다.

SynergyLab 적용:

- AX 역량에는 리스크/거버넌스 인식이 반드시 포함되어야 한다.
- 리포트에는 source, confidence, evidence level, intended use 제한을 표시한다.
- AI 사용 가능성뿐 아니라 안전한 적용 가능성을 함께 본다.

Claim boundary:

- SynergyLab은 NIST/ISO compliance 인증 도구가 아니다.
- AI governance 성숙도를 단일 개인 점수로 환원하지 않는다.

### 2-5. Future Skills And Workforce Transformation

WEF Future of Jobs 2025는 AI/big data 기술 역량과 함께 analytical thinking, resilience, leadership, collaboration, lifelong learning 같은 human skills가 계속 중요하다고 설명한다.

SynergyLab 적용:

- `learning_velocity`: 새 도구와 방식을 빠르게 실험/학습.
- `change_enablement`: AI 도입으로 바뀌는 업무 방식을 팀에 정착.
- `human_ai_collaboration`: AI 결과를 사람 간 협업으로 연결.

Claim boundary:

- 미래 직무 성공을 예측한다고 주장하지 않는다.
- 특정 직무군에 대한 일반화는 파일럿 데이터 이후에만 검토한다.

### 2-6. Team Composition And Team-Local Calibration

팀 구성 연구는 개인 속성의 평균, 분산, 다양성이 팀 결과와 연결될 수 있음을 보여준다. 다만 모든 팀에 같은 최적 조합이 있다고 볼 수는 없다.

SynergyLab 적용:

- global score보다 team-local calibration을 우선한다.
- AX team need별로 필요한 capability 조합을 다르게 본다.
- 스타트업 탐색팀, SI 구축팀, 규제 산업 운영팀의 기준선을 분리한다.

Claim boundary:

- 팀 조합 추천은 advisory로만 제공한다.
- 팀 성과 예측은 L3 field utility 이전에는 주장하지 않는다.

### 2-7. Testing Standards And Validity Evidence

Testing standards 관점에서는 intended use, score interpretation, validity evidence, fairness, misuse prevention이 필요하다.

SynergyLab 적용:

- AX capability는 L0/L1/L2/L3 evidence level로 관리한다.
- content review, response distribution, source agreement, outcome linkage를 단계별로 분리한다.
- public intake 결과는 운영 점수로 자동 반영하지 않는다.

Claim boundary:

- 검증 전 고객에게 과학적으로 확정된 개인 평가로 표현하지 않는다.

## 3. Model Implication

| Theory pillar | AX capability implication | Product implication |
| --- | --- | --- |
| Socio-technical systems | AI 도구 사용보다 workflow integration 측정 | 조직 AX maturity context 필요 |
| Human-AI complementarity | AI 결과 판단과 사람 판단 분리 | role placement guidance는 보조 의견 |
| Human-AI interaction | context, oversight, correction 능력 필요 | prompt skill만 단독 평가 금지 |
| Responsible AI governance | risk/governance awareness 포함 | confidence/evidence/source 표시 |
| Future skills | learning/change/collaboration 포함 | 기술 역량과 human skill 동시 표시 |
| Team composition | capability 조합과 공백 확인 | team-local calibration 우선 |
| Testing standards | evidence level gate 필요 | 운영 자동 판단 금지 |

## 4. Recommended AX Evidence Levels

| Level | Name | Minimum evidence | Allowed use |
| --- | --- | --- | --- |
| `AX-L0` | Concept explainability | capability 정의, intended/prohibited use | 내부 검토 |
| `AX-L1` | Content review | 전문가/현업 리뷰, 문항/행동 anchor 수정 이력 | advisory wording 후보 |
| `AX-L2` | Early reliability | pilot `N >= 30`, 응답 분포, source agreement 일부 | low-confidence preview |
| `AX-L3` | Field utility | 프로젝트/TFT outcome 20개 이상, 추천 수용/거절 기록 | operational candidate |
| `AX-L4` | SaaS evidence package | 백서, 파일럿 케이스, 한계/오용 방지 정책 | 고객용 evidence report |

## 5. Next Work

1. `AX Capability Model v1` human/domain review packet 작성.
2. AX behavior rating scale과 outcome schema를 reviewer template/CSV collection format으로 전환.
3. AX item bank v1.3 후보 문항 작성.
4. AI synthetic reviewer로 AX 리포트 문구와 문항 pre-review 실행.
5. 파일럿에서 organization AX maturity context와 outcome dimension을 함께 수집한다.

## 6. References

- NIST AI Risk Management Framework: https://www.nist.gov/itl/ai-risk-management-framework
- NIST AI RMF Playbook: https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook
- ISO/IEC 42001:2023 AI management systems: https://www.iso.org/standard/81230.html
- WEF Future of Jobs Report 2025: https://www.weforum.org/publications/the-future-of-jobs-report-2025/
- Jarrahi, M. H. (2018), Human-AI symbiosis in organizational decision making: https://doi.org/10.1016/j.bushor.2018.03.007
- Amershi et al. (2019), Guidelines for Human-AI Interaction: https://doi.org/10.1145/3290605.3300233
- AERA/APA/NCME Standards for Educational and Psychological Testing: https://www.aera.net/Publications/Books/Standards-for-Educational-Psychological-Testing-2014-Edition
