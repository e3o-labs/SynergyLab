# Algorithm Evidence AI Synthetic Reviewer Protocol v1 (AEB Draft, 2026-04-23)

## 1. Purpose

본 문서는 SynergyLab AEB 단계에서 `Nemotron-Personas-Korea` 기반 AI synthetic reviewer를 사용하는 절차를 정의한다. 목적은 v1.2 item bank의 content validity human review 전에 문항 리스크를 빠르게 사전 점검하는 것이다.

이 protocol은 사람 리뷰를 대체하지 않는다.

- 허용: AI-assisted pre-review, synthetic reviewer panel, 문항 리스크 탐지, 수정 제안.
- 금지: AI 점수만으로 accepted item 확정, human content validity evidence 대체, 운영 설문 자동 반영.
- 운영 DB 적용: 없음.
- public intake 변경: 없음.
- 운영 `matrix_scores` 자동 반영: 없음.

## 2. Source And Attribution

사용 후보 source:

- Dataset: `nvidia/Nemotron-Personas-Korea`
- Dataset page: `https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea`
- Reference blog: `https://huggingface.co/blog/nvidia/build-korean-agents-with-nemotron-personas`
- License noted on dataset page: `cc-by-4.0`

사용 원칙:

- persona는 synthetic reviewer context로만 사용한다.
- raw persona data를 제품 DB에 저장하지 않는다.
- 문서/실험 산출물에는 dataset attribution을 남긴다.
- persona가 실제 한국 실무자를 대표한다고 주장하지 않는다.

## 3. Evidence Classification

| Output | Evidence level | Can be used for |
| --- | --- | --- |
| AI synthetic reviewer score | AEB L0/L1 support only | 문항 수정 후보, 리스크 탐지 |
| AI reviewer recommended decision | Pre-review recommendation | human reviewer에게 전달할 사전 의견 |
| AI reviewer disagreement | Risk signal | 추가 human review 필요 항목 표시 |
| Human reviewer score | AEB L1 evidence candidate | content validity 판단 근거 |
| Field pilot response data | AEB L2+ evidence candidate | reliability/분포/응답 품질 검토 |

AI synthetic reviewer 결과는 `recommended_decision`만 낼 수 있다. 최종 `decision`은 human/domain review 또는 운영 책임자 검토 후에만 확정한다.

## 4. Synthetic Reviewer Panel

초기 reviewer panel은 5개 역할로 구성한다.

| Reviewer id | Reviewer role | Persona filter direction | Primary focus | Risk to watch |
| --- | --- | --- | --- | --- |
| `ai_product_pm_kr` | `product_pm` | product manager, service planner, startup operator | 고객 설명 가능성, 문항 이해도, 제품 문구 안전성 | 제품 관점 과대해석 |
| `ai_field_leader_si` | `field_leader` | SI project manager, deployment lead, TFT leader | 구축사업/TFT 실무 맥락, 일정/품질/협업 현실성 | 특정 산업 경험 편향 |
| `ai_engineering_lead` | `engineering_lead` | software engineer, technical lead, architect | 개발/기술 상황 현실성, anchor 균형 | 기술 직군 중심 편향 |
| `ai_hrd_people_ops` | `hrd_people` | HRD, people operations, training manager | 평가도구 오해, 사회적 바람직성, 역할 일반성 | HR 평가 프레임 과잉 적용 |
| `ai_methods_reviewer` | `external_methods` | research, statistics, psychology, education measurement | 구성개념 적합성, 측정 한계, evidence claim 제한 | 실무 맥락 과소평가 |

권장 실행:

- 최소 5개 reviewer role 모두 실행한다.
- 가능하면 role당 persona 2개를 사용해 총 10개 synthetic review를 만든다.
- role당 persona가 1개뿐이면 결과를 더 보수적으로 해석한다.

## 5. Prompt Guardrails

모든 AI reviewer system prompt는 아래 제한을 포함해야 한다.

```text
당신은 SynergyLab AEB의 AI synthetic reviewer입니다.
당신의 평가는 human reviewer를 대체하지 않습니다.
당신의 임무는 문항 품질 pre-screening입니다.
개인 선별, 채용, 보상, 성과평가 관점으로 해석하지 마세요.
양쪽 anchor가 모두 실무적으로 유효한 업무 선호인지 검토하세요.
점수 방향을 좋고 나쁨으로 해석하지 마세요.
확신이 낮거나 문항이 애매하면 needs_more_review를 권장하세요.
검증 수준을 과장하지 말고, evidence limitation을 명시하세요.
```

## 6. Prompt Template

### 6-1. Persona Context

```text
Reviewer persona source: nvidia/Nemotron-Personas-Korea
Reviewer id: {reviewer_id}
Reviewer role: {reviewer_role}
Persona summary:
- Occupation/context: {occupation_context}
- Region/context: {region_context}
- Age/experience context: {age_experience_context}
- Skills/expertise context: {skills_context}

Use this persona only as a review lens.
Do not claim the persona represents all Korean workers.
```

### 6-2. Item Review Task

```text
Review the following SynergyLab AEB item bank candidate.

candidate_key: {candidate_key}
domain_key: {domain_key}
construct_key: {construct_key}
prompt_text: {prompt_text}
left_anchor: {left_anchor}
right_anchor: {right_anchor}
interpretation_boundary: {interpretation_boundary}

Score each numeric dimension from 1 to 5.
Use social_desirability_risk as low, medium, or high.
Return only valid JSON matching the required output schema.
```

### 6-3. Required JSON Output

```json
{
  "candidate_key": "string",
  "reviewer_id": "string",
  "reviewer_type": "ai_synthetic",
  "reviewer_role": "product_pm|field_leader|engineering_lead|hrd_people|external_methods",
  "persona_source": "nvidia/Nemotron-Personas-Korea",
  "persona_filter_note": "string",
  "model_name": "string",
  "prompt_version": "aeb-ai-reviewer-protocol-v1",
  "reviewed_at": "YYYY-MM-DDTHH:mm:ssZ",
  "construct_relevance_score": 1,
  "clarity_score": 1,
  "neutrality_score": 1,
  "role_generality_score": 1,
  "social_desirability_risk": "low|medium|high",
  "team_context_relevance_score": 1,
  "korean_wording_clarity_score": 1,
  "review_comment": "string",
  "recommended_decision": "accept|revise|reject|needs_more_review",
  "revision_suggestion": "string",
  "evidence_limitation": "AI synthetic pre-review only; human review required"
}
```

## 7. Scoring Rules

Numeric score:

- `1`: 사용할 수 없음. 구성개념 불일치 또는 강한 편향.
- `2`: 큰 수정 필요. 현재 문장으로는 오해 위험이 큼.
- `3`: 조건부 사용 가능. 수정 또는 추가 검토 필요.
- `4`: 사용 가능. 작은 문구 조정만 필요.
- `5`: 강하게 적합. 구성개념, 중립성, 실무 맥락이 명확함.

Critical fields:

- `construct_relevance_score`
- `neutrality_score`
- `social_desirability_risk`
- `team_context_relevance_score`

Recommended decision rule:

- `accept`: 평균 4.0 이상, critical numeric field 모두 4 이상, `social_desirability_risk = low`.
- `revise`: 평균 3.0 이상이지만 문구/anchor/역할 일반성 수정 필요.
- `reject`: 구성개념 불일치, high social desirability risk, 한쪽 anchor 우월성 강함.
- `needs_more_review`: reviewer confidence가 낮거나 실무/측정 관점 충돌이 예상됨.

AI reviewer의 `accept`는 최종 승인 의미가 아니다. “human reviewer에게 accept 후보로 보여줄 수 있음”을 뜻한다.

## 8. Output Files

AI pre-review 실행 결과는 human review log와 분리한다.

권장 파일:

- Raw JSONL: `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-YYYY-MM-DD.jsonl`
- CSV: `docs/reviews/algorithm-evidence-ai-pre-review-v1-2-YYYY-MM-DD.csv`
- Summary: `docs/reviews/algorithm-evidence-ai-pre-review-summary-v1-2-YYYY-MM-DD.md`

CSV columns:

```csv
candidate_key,reviewer_id,reviewer_type,reviewer_role,persona_source,persona_filter_note,model_name,prompt_version,reviewed_at,construct_relevance_score,clarity_score,neutrality_score,role_generality_score,social_desirability_risk,team_context_relevance_score,korean_wording_clarity_score,review_comment,recommended_decision,revision_suggestion,evidence_limitation
```

## 9. Run Workflow

1. Freeze item bank version.
2. Freeze prompt version.
3. Select persona records for each reviewer role.
4. Run each reviewer independently.
5. Validate JSON schema and score ranges.
6. Export CSV and summary.
7. Compare with pre-review risk notes.
8. Mark high-risk items for human review.
9. Do not create accepted item bank from AI results alone.

Validation checks:

- 모든 27개 candidate가 최소 5개 synthetic review를 갖는다.
- 모든 numeric score는 1~5 범위다.
- `social_desirability_risk`는 `low`, `medium`, `high` 중 하나다.
- 모든 row에 `evidence_limitation`이 있다.
- prompt version과 model name이 기록된다.

## 10. Summary Rules

AI pre-review summary는 아래 내용을 포함한다.

- role별 review count.
- candidate별 평균 점수.
- `social_desirability_risk = high` 후보.
- reviewer role 간 disagreement가 큰 후보.
- revision suggestion이 반복되는 후보.
- human review에서 우선 확인할 high-attention item.

Candidate를 다음 상태로 분류한다.

- `ai_pre_review_low_risk`
- `ai_pre_review_revise_first`
- `ai_pre_review_high_risk`
- `ai_pre_review_needs_human_review`

이 상태는 item bank의 최종 상태가 아니다.

## 11. Product Safety

제품/문서 표현:

- 사용 가능: “AI synthetic reviewer 기반 사전 점검”.
- 사용 가능: “human review 전에 문항 리스크를 빠르게 탐지”.
- 금지: “AI가 검증한 설문”.
- 금지: “AI 리뷰어로 사람 검증 대체”.
- 금지: “과학적으로 검증된 개인 평가도구”.

## 12. Next Work

1. AI pre-review runner 또는 수동 실행 절차를 선택한다.
2. selected persona 기록 방식을 정한다.
3. 27개 item bank에 대해 5-role synthetic review를 실행한다.
4. AI pre-review summary를 작성한다.
5. human review packet에 high-attention item을 반영한다.
