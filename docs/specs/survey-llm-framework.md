# LLM 설문 문항 생성 프레임워크 v1.0 (2026-01-29)

본 문서는 **핵심 이론(Guardian ↔ Explorer)**에 맞춰 LLM으로 설문 문항을 생성하고,
프로젝트에 안전하게 반영하기 위한 **표준 양식/검증 규칙/워크플로**를 정의한다.

---

## 1) 목적 및 범위
- **목적**: 팀 시너지 분석용 성향 설문 문항을 *일관된 양식*으로 빠르게 생성
- **범위**: 초안 생성 → 자동 검증 → 수동 리뷰 → 시드 반영
- **제외**: 문항 자동 배포(반드시 리뷰 후 반영)

---

## 2) 이론 기반 (요약)
- 근거 문서: `docs/concepts/skill-trait-synergy.md`
- 성향 축: **Guardian(안정/수호)** ↔ **Explorer(진취/개척)**
- 문항은 **상황 판단형**, 1~5 척도(좌: 안정, 우: 진취)

---

## 3) 입력 정의 (LLM 입력)
### 3-1. 필수 입력
- `theory_summary`: 이론 요약 (Guardian ↔ Explorer)
- `constructs`: 측정 축 목록(예: Tech, Risk, Collab)
- `audience`: 대상군(예: 개발자/PM/조직 전체)
- `count_per_construct`: 카테고리별 문항 수

### 3-2. 문항 제약
- **중립적 표현** (가치 판단 금지)
- 특정 직무/도구 편향 금지
- 한 문장, 간결한 상황 묘사
- 좌/우 선택지는 **균형 잡힌 가치**로 제시

---

## 4) 출력 양식 (표준 스키마)
LLM은 아래 JSON 형식으로 출력한다.

```json
[
  {
    "category": "Tech",
    "construct": "tech_adoption",
    "intent": "기술 선택 시 안정 vs 혁신 성향 측정",
    "display_text": "프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은?",
    "prompt_left": "레퍼런스가 많고 검증된 버전 선호",
    "prompt_right": "베타라도 혁신 기능이 있으면 도입"
  }
]
```

### DB 반영 규칙
현재 스키마(`trait_questions`)에는 `display_text` 컬럼이 없으므로:
- **DB 시드용**: `category`, `prompt_left`, `prompt_right`, `order_index`, `survey_id`만 저장
- **UI 표시용**: `display_text`는 별도 매핑(JSON/TS)으로 관리  
  (추후 `prompt_text` 컬럼 추가 시 DB로 이관)

---

## 5) LLM 프롬프트 템플릿

### 5-1. 생성 프롬프트
```
너는 조직행동 설문 설계자다.
핵심 이론: {theory_summary}
측정 축: {construct} (좌: 안정/수호, 우: 진취/개척)
대상군: {audience}
카테고리: {category}
제약:
- display_text는 한 문장, 중립적
- prompt_left/right는 짧고 명확
- 가치 판단/편향 표현 금지
- 실제 업무 상황 기반

출력은 JSON 배열:
[
  {
    "category": "...",
    "construct": "...",
    "intent": "...",
    "display_text": "...",
    "prompt_left": "...",
    "prompt_right": "..."
  }
]
```

### 5-2. 검증/비평 프롬프트
```
다음 문항이 편향/모호성/중복이 있는지 점검하라.
문제점을 항목별로 요약하고 수정안을 제시하라.
```

### 5-3. 수정 프롬프트
```
비평 결과를 반영하여 문항을 수정하라.
출력 형식은 동일한 JSON 배열이다.
```

---

## 6) 자동 검증 규칙 (필수 체크)
- **중복**: display_text 및 prompt_left/right 유사도 0.85 이상 금지
- **편향**: 특정 도구/직무/문화 고정 표현 금지
- **균형**: 좌/우 모두 긍정/부정 표현 금지
- **명확성**: 한 문장, 모호한 수식어 최소화
- **길이**: prompt_left/right 40자 이내 권장

---

## 7) 실행 워크플로
1) 이론 요약과 구성 축(construct) 확정  
2) LLM 초안 생성  
3) 자동 검증 실행  
4) 리뷰/수정 후 확정  
5) UUID 부여 및 `order_index` 부여  
6) DB 시드 SQL 생성 (`trait_questions`)  
7) UI 매핑 파일 업데이트  

---

## 8) 산출물 예시
### 8-1. DB 시드 스키마 예시
```sql
insert into public.trait_questions (
  id, survey_id, category, prompt_left, prompt_right, order_index, is_active
) values (...);
```

### 8-2. UI 매핑 예시
```json
{
  "question_id": "uuid",
  "display_text": "질문 문장"
}
```

---

## 9) 변경 관리
- 본 문서 버전 변경 시 `CHANGELOG.md`에 기록
- 문항 변경 이력은 별도 시드 파일로 관리
