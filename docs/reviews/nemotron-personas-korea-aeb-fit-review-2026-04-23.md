# Nemotron-Personas-Korea AEB Fit Review (2026-04-23)

## 1. Review Question

질문: NVIDIA/Hugging Face의 `Nemotron-Personas-Korea`를 활용해 SynergyLab AEB의 문항 리뷰어를 AI로 대체하거나 보강할 수 있는가?

검토 결론:

- `AI synthetic reviewer` 구성에는 의미 있게 사용할 수 있다.
- 사람 리뷰어를 완전히 대체하는 AEB L1 evidence로 쓰기에는 부족하다.
- 제품 적용 전 단계에서는 `AI-assisted pre-review` 또는 `synthetic reviewer panel`로 분리해야 한다.
- 실제 content validity evidence는 최소 2명 이상의 human/domain reviewer 기록이 필요하다.

## 2. Source Summary

확인한 공개 자료:

- Hugging Face/NVIDIA blog: `https://huggingface.co/blog/nvidia/build-korean-agents-with-nemotron-personas`
- Dataset page: `https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea`

확인한 핵심 정보:

- 한국어/한국 맥락의 synthetic persona dataset이다.
- 공식 통계와 seed data 기반으로 생성되었다고 설명한다.
- 지역, 직업, 연령, 교육, 기술/전문성, 문화적 배경 등 persona context가 포함된다.
- Dataset page 기준 license는 `cc-by-4.0`이다.
- Blog 기준 목적은 한국어 에이전트가 한국의 언어/직업/지역/문화 맥락을 더 잘 반영하도록 grounding하는 것이다.

## 3. Fit For SynergyLab

### 3-1. Meaningful Use Cases

SynergyLab AEB에서는 아래 용도로 의미가 있다.

1. Korean workplace-context reviewer simulation
   - 한국어 존댓말, 직업/지역/세대별 표현 차이를 반영한 리뷰 에이전트 구성.
   - public intake 문항이 한국 사용자에게 자연스럽게 읽히는지 사전 점검.

2. Role-based synthetic reviewer panel
   - PM/프로젝트 리더, 엔지니어링 리드, HRD/People, 현업 리더, 방법론 검토자 역할을 persona prompt로 구성.
   - 문항별 clarity, neutrality, social desirability risk, team-context relevance를 빠르게 pre-screening.

3. Bias and wording stress test
   - 특정 직무/연령/교육 배경 persona가 문항을 어떻게 오해할 수 있는지 탐색.
   - `자동화`, `변화 수용`, `현상 유지`, `리팩토링` 같은 표현이 한쪽 선택지를 더 좋아 보이게 만드는지 점검.

4. Reviewer instruction validation
   - review packet의 지시문이 AI reviewer에게도 일관되게 적용되는지 확인.
   - scoring rubric이 애매한지, 각 차원 점수가 잘 분리되는지 점검.

### 3-2. Weak Or Invalid Use Cases

아래 용도로는 부족하다.

1. Human content validity replacement
   - synthetic persona가 문항을 평가해도 실제 실무자/고객이 의미 있게 이해한다는 근거는 아니다.

2. Psychometric validity evidence
   - persona review는 reliability, construct validity, criterion validity를 증명하지 않는다.

3. Market claim
   - “AI reviewer가 검증한 과학적 설문”이라고 표현하면 안 된다.

4. Automated acceptance
   - AI 점수만으로 item `accept`를 확정하면 안 된다.

## 4. AEB Evidence Level Interpretation

Nemotron-Personas-Korea 기반 AI 리뷰는 AEB 단계에서 아래처럼 분류한다.

| AEB Evidence | Allowed? | Notes |
| --- | --- | --- |
| L0 explainability support | Yes | 리뷰 기준과 문항 해석 리스크를 빠르게 점검할 수 있음 |
| L1 content validity support | Partial | human review 전 pre-review 자료로는 유효 |
| L1 content validity replacement | No | 실제 domain/human reviewer 기록 필요 |
| L2 early reliability | No | 실제 응답 데이터가 필요 |
| L3 field utility | No | 프로젝트 outcome과 현장 피드백이 필요 |
| L4 SaaS evidence package | Partial | 보조 방법론으로 설명 가능하나 핵심 증빙은 아님 |

## 5. Proposed AI Reviewer Protocol

### 5-1. Reviewer Panel

초기 synthetic reviewer panel은 5개 역할로 구성한다.

| Reviewer code | Persona filter direction | Review focus |
| --- | --- | --- |
| `ai_product_pm_kr` | product manager, service planner, startup/operator persona | 제품 설명 가능성, 고객 이해도 |
| `ai_field_leader_si` | SI/project manager, construction/project execution persona | 구축사업/TFT 실무 맥락 |
| `ai_engineering_lead` | software engineer, developer, technical lead persona | 개발/기술 문항 현실성 |
| `ai_hrd_people_ops` | HR, education/training, people operations persona | 평가도구 오해, 사회적 바람직성 |
| `ai_methods_reviewer` | research, statistics, psychology, education measurement persona | 구성개념/측정 한계 |

### 5-2. Prompt Guardrails

각 AI reviewer는 아래 제한을 system prompt에 포함해야 한다.

- 당신은 synthetic reviewer이며 human reviewer를 대체하지 않는다.
- 점수는 문항 품질 pre-screening용이다.
- 개인 평가/채용/보상 판단 관점으로 해석하지 않는다.
- 양쪽 anchor 모두 유효한 업무 선호인지 검토한다.
- 확신이 낮으면 `needs_more_review`를 권장한다.
- 고객에게 주장 가능한 evidence level을 과장하지 않는다.

### 5-3. Required Output

출력은 기존 review log spec과 동일하게 맞춘다.

```text
candidate_key
reviewer_id
reviewer_role
reviewed_at
construct_relevance_score
clarity_score
neutrality_score
role_generality_score
social_desirability_risk
team_context_relevance_score
korean_wording_clarity_score
review_comment
recommended_decision
revision_suggestion
```

추가 필드:

```text
reviewer_type = ai_synthetic
persona_source = nvidia/Nemotron-Personas-Korea
persona_filter_note
model_name
prompt_version
```

## 6. Risks

### 6-1. Representativeness Risk

공식 통계 기반 persona라 하더라도, “리뷰어 전문성”을 보장하지 않는다. 직업/연령/지역 대표성은 문항 검토 전문성과 다르다.

### 6-2. Stereotype Risk

synthetic persona는 직업/지역/연령에 대한 고정관념을 강화할 수 있다. 특히 조직문화, 세대, 지역 방언, 직업 역할 해석에서 주의가 필요하다.

### 6-3. Model Contamination Risk

persona dataset을 쓰더라도 실제 판단은 LLM이 한다. 따라서 모델 자체의 편향, 과도한 동조, 일관성 부족을 별도로 통제해야 한다.

### 6-4. Evidence Inflation Risk

AI reviewer 결과를 “검증 완료”로 표현하면 AEB 원칙을 위반한다. 문서에는 반드시 `AI synthetic pre-review`로 표시해야 한다.

### 6-5. License And Attribution Risk

Dataset license가 `cc-by-4.0`이므로 사용 시 attribution 요구사항을 확인하고 제품/문서 표기에 반영해야 한다.

## 7. Recommendation

채택한다. 단, 적용 범위는 제한한다.

권장 적용:

- AEB item bank v1.2에 대한 AI pre-review 1차 실행.
- 문항별 리스크 탐지와 수정 제안 생성.
- 사람 리뷰어에게 전달할 high-attention item 목록 보강.

금지:

- AI reviewer 결과만으로 accepted item bank 확정.
- AI reviewer 결과를 human content validity evidence로 표기.
- public intake 운영 설문에 자동 반영.

다음 산출물:

- `docs/specs/algorithm-evidence-ai-synthetic-reviewer-protocol-v1.md` 완료
- Big Five/Belbin combined use review: `docs/reviews/big-five-belbin-aeb-fit-review-2026-04-23.md` 완료
- `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-YYYY-MM-DD.csv`
- `docs/reviews/algorithm-evidence-ai-pre-review-summary-v1-2-YYYY-MM-DD.md`
