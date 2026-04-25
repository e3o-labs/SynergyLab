# Big Five, Belbin, And Korean Persona AEB Fit Review (2026-04-23)

## 1. Review Question

질문: 아이데이션에서 제안된 아래 구조를 SynergyLab에 적용할 수 있는가?

- 입력 데이터: Big Five(OCEAN) 수치, 테스트 또는 텍스트 분석으로 추출
- 참고 데이터셋: `wenkai-li/big5_chat`
- 분석 프레임워크: Belbin Team Roles와 결합해 팀 균형도 측정
- 출력 리포트: Big Five 통계 기반으로 팀의 강점/리스크 설명
- 추가 질문: `Nemotron-Personas-Korea`와 함께 사용할 수 있는가?

검토 결론:

- Big Five는 AEB의 `Theory Model`과 `Measurement Model`에 참고 이론으로 사용할 수 있다.
- `big5_chat`은 사람의 Big Five 점수를 추정/검증하는 근거로 쓰기 어렵다. LLM/persona 실험 또는 AI pre-review 보조 데이터로 제한해야 한다.
- Belbin은 팀 역할 균형을 설명하는 참고 프레임워크로는 유용하지만, Belbin SPI나 공식 Team Role 측정도구를 복제하면 안 된다.
- `Nemotron-Personas-Korea`는 한국어 리포트 문구, AI synthetic reviewer, persona별 오해 가능성 점검에 함께 사용할 수 있다.
- 제품 리포트에서는 “심리학적 통계에 근거할 때”처럼 강한 표현을 피하고, evidence level과 confidence를 함께 표시해야 한다.

## 2. Source Review

### 2-1. Big5 Chat Dataset

확인한 공개 정보:

- Dataset: `https://huggingface.co/datasets/wenkai-li/big5_chat`
- License: `apache-2.0`
- Language: English
- Size: 100k rows
- Main fields include `trait`, `level`, `train_instruction`, `train_input`, `train_output`, `narrative`
- Traits are represented as Big Five trait labels with high/low levels.
- Dataset page references arXiv `2410.16491`.

해석:

- 이 데이터셋은 영어 기반 Big Five-style dialogue/persona generation 또는 model behavior 연구에는 의미가 있다.
- 그러나 SynergyLab 대상자의 실제 성향을 측정하거나 한국어 설문 점수를 검증하는 ground truth로 쓰기에는 부족하다.
- `trait = openness`, `level = low/high` 같은 라벨은 임상/조직 심리 검사 점수가 아니라 dataset generation label로 봐야 한다.
- 한국어, 한국 직장문화, 팀 구성 의사결정 맥락에는 별도 검증이 필요하다.

### 2-2. Big Five / IPIP

Big Five는 성격 연구에서 널리 쓰이는 5요인 모델이다. IPIP 공개 문항은 Extraversion, Agreeableness, Conscientiousness, Emotional Stability, Intellect/Imagination 등 broad factor marker와 internal consistency 정보를 제공한다.

SynergyLab에서의 의미:

- 이론적 배경으로는 적합하다.
- 검증된 Big Five 검사를 직접 쓰지 않는다면, SynergyLab 설문을 “Big Five 검사”라고 부르면 안 된다.
- 현재 9문항은 업무 상황별 응답 경향 문항이며, Big Five 하위척도를 측정한다고 주장하면 안 된다.
- Big Five는 `crosswalk` 또는 `external trait observation`으로 별도 관리하는 것이 안전하다.

### 2-3. Belbin Team Roles

Belbin 공식 자료 기준:

- Belbin Team Role은 팀 성과에 기여하는 행동 cluster다.
- Belbin은 personality type이 아니라 behaviour를 측정한다고 설명한다.
- Belbin SPI는 psychometric properties를 가진 personality test가 아니라고 명시한다.
- 공식 Belbin assessment questionnaires는 copyright 보호 대상이다.
- sanctioned free self-scoring Belbin test는 없다고 설명한다.

SynergyLab에서의 의미:

- 팀 역할 균형이라는 관점은 매우 유용하다.
- 다만 Belbin Team Roles를 제품 알고리즘으로 직접 복제하거나 “Belbin 검사”처럼 제공하면 안 된다.
- 공식 명칭/문항/채점표를 사용하려면 라이선스 검토가 필요하다.
- 당장은 `Belbin-inspired`라는 표현도 고객 제품에서는 피하고, 내부 문서에서 “team contribution balance”로 일반화하는 것이 안전하다.

### 2-4. Testing Standards

AERA/APA/NCME Standards는 educational and psychological testing의 best-practice 기준으로 공개되어 있다. workplace testing, fairness, technology, score interpretation 관련 이슈를 중요하게 다룬다.

SynergyLab에서의 의미:

- 점수 해석에는 intended use와 prohibited use가 필요하다.
- 자동 추정, 텍스트 분석, AI scoring은 검증 근거를 별도로 축적해야 한다.
- 리포트 문구는 사용자가 점수를 올바르게 해석할 수 있도록 제한해야 한다.

## 3. Fit Decision

| Component | Fit | Decision |
| --- | --- | --- |
| Big Five as theory | High | AEB Theory Model에 유지 |
| Validated Big Five self-report | Medium/High | 선택 입력으로 검토 가능, 별도 동의와 검증 필요 |
| Text-inferred Big Five | Low/Experimental | 연구/파일럿 신호로만 사용 |
| `big5_chat` dataset | Low for measurement, Medium for AI experiment | 인간 성향 측정 ground truth로 사용 금지 |
| Belbin theory | Medium | 팀 역할 균형 참고 개념으로 사용 |
| Belbin official roles/instrument | Restricted | 라이선스 전 직접 구현/복제 금지 |
| Korean persona dataset | Medium/High for pre-review | AI reviewer, 리포트 문구 stress test에 사용 |

## 4. Recommended Architecture For SynergyLab

### 4-1. Do Not Replace Current AEB

기존 AEB 흐름을 유지한다.

- public intake
- staging write
- admin review
- preview score
- 운영 `matrix_scores` 자동 반영 금지

Big Five/Belbin/Nemotron은 운영 알고리즘 대체가 아니라 AEB evidence track의 보조 레이어로 둔다.

### 4-2. Add Optional External Trait Observation Layer

후속 SQL draft가 필요하다면 아래처럼 운영 점수와 분리한다.

```text
external_trait_observations
- id
- subject_ref_type
- subject_ref_id
- source_type: self_report_big5 | text_inferred_big5 | ai_synthetic_review | manager_rating
- instrument_name
- trait_model: big_five | synergy_aeb | team_contribution_balance
- trait_key
- raw_score
- normalized_score
- confidence
- language
- consent_ref
- evidence_level
- raw_payload
- created_at
```

원칙:

- 운영 `matrix_scores`에 자동 sync하지 않는다.
- source와 confidence를 항상 표시한다.
- text-inferred 결과는 `experimental` evidence로 둔다.
- Big Five와 SynergyLab construct는 같은 점수처럼 합치지 않는다.

### 4-3. Build Team Contribution Balance Instead Of Copying Belbin

Belbin을 직접 구현하지 말고, SynergyLab 자체 모델로 일반화한다.

초기 후보:

- idea_generation
- critical_evaluation
- execution_drive
- implementation_structure
- quality_completion
- coordination
- relationship_support
- external_exploration
- specialist_depth

주의:

- 이 이름들은 Belbin 공식 Team Role 명칭을 복제하지 않는 내부 후보명이다.
- 실제 제품 명칭은 법무/라이선스 검토 후 확정한다.
- 각 role score는 Big Five 점수만으로 산출하지 않고, 설문/스킬/리더 평가/outcome을 결합해야 한다.

## 5. Big Five To SynergyLab Crosswalk

아래 표는 가설적 crosswalk다. 검증 전 제품 알고리즘으로 확정하지 않는다.

| Big Five trait | Possible SynergyLab signal | Interpretation limit |
| --- | --- | --- |
| Openness | ideation_style, tech_adoption, learning_orientation | 창의성/혁신 역량이 아니라 탐색 경향 신호 |
| Conscientiousness | release_risk, quality_completion 후보, process consistency | 성과 우수성이 아니라 계획/완결 선호 신호 |
| Extraversion | coordination, external_exploration 후보 | 리더십/소통 능력이 아니라 상호작용 에너지 신호 |
| Agreeableness | relationship_support, rule_flexibility 일부 | 협업 능력 자체가 아니라 갈등 조율 선호 신호 |
| Emotional Stability | ambiguity_response, pressure response 후보 | 정신건강/스트레스 평가가 아니라 불확실성 반응 신호 |

## 6. Korean Persona Dataset Combined Use

`Nemotron-Personas-Korea`와 함께 쓰는 것은 가능하다. 단, 용도는 아래로 제한한다.

허용:

- 한국어 리포트 문구가 특정 직무/연령/지역 persona에게 오해될 가능성 점검.
- Big Five/팀 균형 설명 문구가 우열 판단처럼 읽히는지 점검.
- AI synthetic reviewer panel의 persona source로 사용.
- public intake 질문의 한국어 자연스러움과 사회적 바람직성 위험 점검.

금지:

- 한국 persona dataset으로 실제 대상자의 Big Five 점수를 추정.
- synthetic persona 응답을 실제 한국 직장인 표본으로 간주.
- persona simulation 결과를 제품 정확도 근거로 주장.

## 7. Report Wording Review

아이데이션 문구:

```text
심리학적 통계에 근거할 때, 이 팀은 '성실성' 지표는 높으나 '개방성'이 낮아 혁신적인 아이디어 도출에 어려움을 겪을 수 있습니다.
```

리스크:

- “심리학적 통계에 근거”는 검증 수준이 높아 보이는 표현이다.
- “개방성이 낮아 혁신적인 아이디어 도출에 어려움”은 인과 주장처럼 들린다.
- 개인/팀을 낮은 특성으로 낙인찍을 수 있다.
- Big Five 점수가 어떤 도구로 산출되었는지, 표본 수와 confidence가 빠져 있다.

권장 표현:

```text
현재 수집된 응답 경향과 제한된 근거 수준에서는,
이 팀은 실행 일관성 관련 신호가 상대적으로 강하고
아이디어 탐색/새 접근 수용 관련 신호는 낮게 나타납니다.
따라서 초기 기획이나 불확실한 문제 정의 단계에서는
외부 아이디어 탐색 또는 발산 역할을 보완하는 운영 전략을 검토할 수 있습니다.
이 해석은 팀 구성 의사결정 보조용이며, 개인 평가나 선별 기준으로 사용하지 않습니다.
```

## 8. Product Decision

권장 방향:

1. Big Five는 이론적 배경과 외부 optional input으로만 둔다.
2. `big5_chat`은 사람 평가 데이터가 아니라 AI 실험/프롬프트 검토용으로만 둔다.
3. Belbin은 제품명/공식 역할명을 직접 쓰지 않고 `team contribution balance`로 일반화한다.
4. Korean persona dataset은 AI synthetic pre-review와 한국어 리포트 stress test에 사용한다.
5. 출력 리포트는 confidence, source, evidence level을 항상 함께 표시한다.

비권장:

1. Big Five 점수만으로 팀 역할을 자동 배정.
2. 텍스트 분석만으로 OCEAN 점수 산출 후 제품 리포트 제공.
3. Belbin Team Role 이름이나 SPI 구조를 라이선스 없이 구현.
4. “심리학적으로 검증된 팀 자동 판단 도구”로 마케팅.

## 9. Next Work

1. `external_trait_observations` SQL draft 리뷰: `docs/specs/algorithm-evidence-external-trait-observations-draft-2026-04-23.sql`.
2. `team_contribution_balance` 자체 모델 후보 리뷰: `docs/specs/team-contribution-balance-model-v1.md`.
3. contribution key별 item bank mapping을 확정한다.
4. AI synthetic reviewer protocol에 Big Five/Belbin-style report wording stress test를 추가한다.
5. 사람 리뷰 전 AI pre-review에서 위 리포트 문구의 오해 가능성을 평가한다.

## 10. References

- `wenkai-li/big5_chat`: https://huggingface.co/datasets/wenkai-li/big5_chat
- `nvidia/Nemotron-Personas-Korea`: https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea
- NVIDIA/Hugging Face Korean agents blog: https://huggingface.co/blog/nvidia/build-korean-agents-with-nemotron-personas
- IPIP Big-Five Factor Markers: https://ipip.ori.org/newBigFive5broadKey.htm
- Belbin Team Roles: https://www.belbin.com/about/belbin-team-roles
- NCME Testing Standards: https://ncme.org/resources/books/testing-standards/
