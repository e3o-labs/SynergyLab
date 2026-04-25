# Survey Theory and Measurement Review (AEB, 2026-04-21)

## 1. 결론

현재 SynergyLab 설문/분석 모델은 MVP와 public intake 운영 검증에는 사용할 수 있지만, 실제 운영 의사결정 보조로 쓰기에는 이론-문항-점수화 연결이 아직 얇다. 즉시 새 아키텍처로 갈아엎을 필요는 없고, 기존 `trait_surveys` / `trait_questions` / staging / admin review 흐름을 유지한 채 **해석 보수화, 문항 메타데이터 보강, 실사용 데이터 기반 검증** 순서로 고도화하는 것이 맞다.

우선순위는 다음 순서가 적절하다.

1. 공개 설문과 자기 평가 화면에서 점수/해석 표현을 더 보수화한다.
2. 설문 문항에 `prompt_text`, `construct_key`, `weight`, `direction`, `interpretation_note` 같은 메타데이터를 추가할 설계를 확정한다.
3. 현재 9문항 단일축 점수는 유지하되, 문항별/구성개념별 하위 점수를 병행 산출한다.
4. 운영 피드백과 실제 제출 표본을 누적한 뒤 신뢰도/분포/문항 품질을 검증한다.
5. 검증 전에는 채용, 보상, 개인 성과평가 자동 판단 용도로 쓰지 않는다는 제한을 문서와 UI에 고정한다.

## 2. 현재 구현 상태

### 2-1. 성향 설문(Y)

현재 Y축은 9개 bipolar 문항을 모두 같은 방향으로 합산한다.

- 왼쪽 선택지: Guardian / 안정 / 수호 방향
- 오른쪽 선택지: Explorer / 진취 / 개척 방향
- 응답 값: 1~5
- 정규화: `(sum - question_count) / (question_count * 4) * 100`
- 구현 위치:
  - `demo/src/SynergyLabDashboard.jsx`
  - `docs/specs/public-intake-update-2026-04-06.sql`
  - `docs/specs/survey-seed-2026-01-29.sql`

이 방식은 단순하고 설명 가능하지만, "기술 수용성", "리스크 대응", "협업 방식"을 하나의 선형 축으로 합쳐서 해석한다. 따라서 현재 점수는 성격검사 결과가 아니라 **업무 상황 선호 방향의 MVP 지표**로 봐야 한다.

### 2-2. 스킬 점수(X)

현재 X축은 입력된 스킬 숙련도 평균을 0~100으로 정규화한다.

- 최소 3개 스킬
- 숙련도 1~10
- 정규화: `(avg - 1) / 9 * 100`
- public intake는 `pre_skill_assessments` / `pre_skill_items` staging에 저장하고 운영 `matrix_scores`에는 자동 반영하지 않는다.

현재 X축은 "직무 숙련도"라기보다 **자가 보고 기반 스킬 자신감/숙련도 평균**에 가깝다. 운영 해석에는 관리자 보정, 역할별 핵심 스킬 가중치, 증거 기반 입력이 필요하다.

### 2-3. 팀 시너지 점수

현재 팀 지표는 세 가지를 가중 평균한다.

- `balance_index`: 4분면 분포 균형
- `role_diversity`: 역할 다양성
- `psychological_safety_proxy`: Y 점수 표준편차가 낮을수록 높은 프록시

주의할 점은 `psychological_safety_proxy` 명칭이다. 심리적 안전감은 팀원이 대인 리스크를 감수해도 안전하다고 느끼는 공유 믿음에 가까우며, 단순히 성향 분산이 낮다고 심리적 안전감이 높다고 볼 수 없다. 이 항목은 v1.2에서 `trait_cohesion_proxy` 또는 `trait_variance_risk`처럼 더 보수적인 이름으로 바꾸는 것이 안전하다.

## 3. 이론적 배경 보강 필요성

현재 개념 문서는 Big Five / HEXACO, Belbin, Google Project Aristotle, 심리적 안전감을 언급하지만 실제 문항과 점수화가 해당 이론의 검증된 척도를 직접 구현한 것은 아니다.

정리하면 다음과 같다.

| 현재 참조 | SynergyLab에 쓸 수 있는 방식 | 주의점 |
| --- | --- | --- |
| Big Five / IPIP | "개인의 업무 선호가 안정성, 개방성, 성실성, 외향성 등과 관련될 수 있다"는 배경 근거 | 현재 9문항은 Big Five 척도가 아니므로 Big Five 점수처럼 해석하면 안 된다 |
| HEXACO | 정직-겸손성 등 팀 행동과 관련될 수 있는 추가 성격 차원 참고 | 현재 Guardian/Explorer 축과 직접 매핑하지 않는다 |
| Belbin Team Roles | 팀 역할 다양성과 행동 기여 언어를 설명하는 참고 모델 | Belbin은 성격검사가 아니라 행동 역할 모델이며, 공식 도구/상표 사용에는 주의가 필요하다 |
| Project Aristotle / Edmondson | 팀 성과에서 심리적 안전감의 중요성 설명 | 현재 SynergyLab 설문은 심리적 안전감을 직접 측정하지 않는다 |

권장 표현은 "검증된 성격검사"가 아니라 **팀 구성과 협업 리스크를 보기 위한 업무 선호 지표**다.

참고 문헌/출처:

- Big Five / IPIP: https://ipip.ori.org/Finding_Scales_to_Measure_Particular_Constructs.htm
- HEXACO: Ashton & Lee, 2007, https://journals.sagepub.com/doi/10.1177/1088868306294907
- Psychological Safety: Edmondson, 1999, https://journals.sagepub.com/doi/abs/10.2307/2666999
- Google re:Work Project Aristotle: https://rework.withgoogle.com/en/guides/understanding-team-effectiveness
- Belbin Team Roles: https://www.belbin.com/about/belbin-team-roles

## 4. 현재 설문 문항의 주요 리스크

### 4-1. 단일축 합산 리스크

현재 9문항은 모두 오른쪽이 Explorer 방향이다. 응답자가 오른쪽 선택지를 많이 고르면 점수가 높아지는 구조다. 이 방식은 이해하기 쉽지만 다음 문제가 있다.

- 동의/선호 반응 편향을 잡기 어렵다.
- 서로 다른 구성개념을 한 점수로 합쳐 세부 해석이 사라진다.
- "높은 점수 = 좋은 점수"로 오해될 수 있다.
- 조직 문화에 따라 Explorer 방향이 더 바람직해 보이는 사회적 바람직성 편향이 생길 수 있다.

### 4-2. 일부 문항의 가치 판단 가능성

현재 문항은 대체로 중립적이지만 몇 개는 평가성 표현으로 읽힐 수 있다.

- "베타라도 혁신 기능이 있으면 도입"은 무모함으로 읽힐 수 있다.
- "완벽 수정 후 출시"는 완벽주의/지연으로, "핵심 동작 우선"은 품질 타협으로 읽힐 수 있다.
- "주말 기술 학습 주제"는 업무 성향보다 개인 생활 패턴을 건드릴 수 있다.
- "스크립트/툴로 자동화 선호"는 성향보다 역량/업무 환경 영향을 받을 수 있다.

따라서 다음 설문 버전에서는 "좋아 보이는 선택지"를 줄이고, 양쪽 모두 합리적인 업무 전략으로 표현해야 한다.

### 4-3. Public intake 문항 표시 정보 부족

현재 public intake Edge Function은 DB의 `prompt_left` / `prompt_right` / `category`를 반환한다. `trait_questions` 스키마에 `display_text` 또는 `prompt_text`가 없어 공개 설문 페이지는 실제 상황 질문을 충분히 보여주지 못한다.

운영 전 개선 권장:

- `trait_questions.prompt_text` 컬럼 추가
- 기존 `survey-ui-map` JSON을 DB로 이관
- Edge Function 응답에 `prompt_text`, `construct_key`, `interpretation_note` 포함

## 5. 권장 고도화 방향

### P0. 해석 보수화

바로 적용 가능한 변경이다.

- 결과 문구를 "자동 판단"보다 "현재 응답 기준의 경향"으로 표현한다.
- Guardian / Explorer 양쪽을 모두 가치 있는 방향으로 설명한다.
- "낮음/높음" 대신 "안정 지향/탐색 지향/균형"을 쓴다.
- 개인 결과 화면은 butterfly chart를 유지하고, 대시보드 개인 상세 radar chart는 그대로 둔다.
- `psychological_safety_proxy`는 v1.2에서 명칭 변경 후보로 올린다.

### P1. 설문 메타데이터 보강

기존 아키텍처를 유지하면서 SQL additive 방식으로 확장한다.

권장 컬럼:

```sql
alter table public.trait_questions
  add column if not exists prompt_text text,
  add column if not exists construct_key text,
  add column if not exists left_anchor_key text,
  add column if not exists right_anchor_key text,
  add column if not exists score_direction text default 'right_positive',
  add column if not exists weight numeric default 1,
  add column if not exists interpretation_note text;
```

이 변경은 기존 `id`, `prompt_left`, `prompt_right`, `order_index`를 유지하므로 public intake와 staging 흐름을 깨지 않는다.

### P2. 구성개념별 하위 점수 병행

총 Y 점수는 유지하되, 문항을 구성개념별로 묶어 같이 산출한다.

권장 하위 점수:

- `tech_adoption`: 검증된 기술 선호 ↔ 신기술 탐색
- `process_improvement`: 절차 유지 ↔ 개선/자동화
- `learning_orientation`: 업무 심화 ↔ 새 영역 탐색
- `risk_posture`: 안정 출시 ↔ 빠른 출시/후속 보완
- `refactor_posture`: 현상 유지/보완 ↔ 구조 개선
- `ambiguity_response`: 요건 확정 ↔ 프로토타입 탐색
- `rule_flexibility`: 규칙 준수 ↔ 상황 적응
- `change_response`: 일정 재협의 ↔ 변화 수용
- `ideation_style`: 현실 검토 ↔ 아이디어 확장

초기 UI에서는 총점보다 하위 방향을 보여주는 편이 더 안전하다. 특히 public intake 완료 화면에는 숫자 판단보다 "응답 방향 요약"을 권장한다.

### P3. 데이터 기반 검증 루프

실제 표본이 쌓이기 전에는 알고리즘을 크게 바꾸지 않는다. 먼저 다음 지표를 누적한다.

- 문항별 응답 분포
- 1/5 극단 응답 비율
- 문항 무응답/이탈 위치
- 문항-총점 상관
- 구성개념별 내적 일관성
- self/manager 점수 차이
- public intake 응답과 계정 매핑 후 운영 점수 차이
- 관리자 보정 사유와 보정 폭

초기 기준:

- N < 30: 문구 품질/분포만 확인
- N >= 30: 문항별 편향, 극단값, 하위 점수 분산 검토
- N >= 100: 신뢰도, 하위 구조, 임계값 조정 후보 검토

## 6. 다음 작업 제안

### 즉시 진행

1. `survey-v1.1` additive SQL 초안 작성: `trait_questions` 메타데이터 추가.
2. public intake Edge Function 응답에 `prompt_text` 포함.
3. public intake 페이지에서 실제 질문 문장 + 양방향 앵커를 명확히 표시.
4. 개인 결과/공개 완료 화면 문구를 "자동 판단"이 아니라 "응답 경향"으로 고정.
5. `team-synergy-metrics.md`에서 `psychological_safety_proxy` 명칭/해석을 보수적으로 재검토.

### 그 다음

1. 설문 v1.1 문항 초안 작성 및 기존 9문항과 비교표 생성.
2. 하위 점수 계산 함수를 프론트/SQL 공통 규칙으로 문서화.
3. admin console에 문항별 응답 원문과 하위 방향 요약을 추가.
4. 제출 표본 분석 스크립트 작성.
5. 운영 표본 기준으로 v1.2 임계값/문구 후보를 생성.

## 7. 변경 원칙

- public intake 아키텍처는 유지한다.
- 운영 `matrix_scores` 자동 반영 금지는 유지한다.
- 기존 점수는 급히 폐기하지 않고 `v1.0 legacy`로 보존한다.
- 새 설문은 `survey.version`을 올리고 기존 응답과 섞지 않는다.
- 이론 보강은 "권위 있는 모델을 이름만 붙이는 방식"이 아니라, 문항/점수/해석의 대응표를 명시하는 방식으로 진행한다.
