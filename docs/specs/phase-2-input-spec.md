# Phase 2 입력 시스템 스펙 v1.1

본 문서는 **설문(Y축)과 스킬(X축) 입력 시스템**의 최소 요구사항을 정의합니다.
프로젝트 목적(팀 시너지 중심, 개인 평가 지양)에 맞춰 **최소 기능 완성**에 집중합니다.

---

## 1) 목표
- 사용자가 설문과 스킬을 입력할 수 있다.
- 입력 결과로 X/Y 점수가 정규화되어 `matrix_scores`에 반영된다.
- 입력 데이터가 대시보드에 표시된다.

---

## 2) 사용자 플로우

### 2-1. 일반 사용자
1. 설문 템플릿 조회 → 9문항 응답
2. 응답 제출 → Y 점수 계산 및 저장
3. 스킬 입력(태그+숙련도) 제출 → X 점수 계산 및 저장

### 2-2. 관리자/매니저 (최소 운영)
1. 사용자 입력 조회
2. 필요 시 보정(사유 필수)
3. 변경 이력 기록

> 초기 운영은 Supabase 대시보드 기준으로 수행하며, 전용 UI는 후속 단계로 둔다.

### 2-3. 보정/승인 흐름 (MVP)
1. **보정(override)**: 관리자/매니저가 X/Y 점수를 수정
   - 사유 필수
   - `matrix_score_history` 기록 + `admin_audit_log` 기록
   - 실제 점수 반영은 RPC `apply_matrix_override`로 수행
2. **승인(approve)**: 점수 변경 없이 승인 로그만 기록
   - `admin_audit_log`에 action=`approve`로 기록
   - RPC `apply_matrix_approve`로 수행

---

## 3) 데이터 매핑
- 설문 응답 → `trait_responses`
- 설문 보정 입력 → `trait_responses.source=manager`
- 스킬 입력 → `skill_assessments`, `skill_items`
- 스킬 보정 입력 → `skill_assessments.source=manager` + `summary`에 사유
- 점수 결과 → `matrix_scores`, `matrix_score_history`
 - 보정 시 `matrix_score_history`에 reason 기록

---

## 4) API 연동 규칙 (v0)

> 설문 템플릿/문항 시드는 `docs/specs/survey-seed-2026-01-29.sql` 기준


### 설문
- `GET /surveys` 설문 템플릿 조회
- `GET /surveys/{id}` 문항 상세 조회
- `POST /surveys/{id}/responses`
  - Body: `{ user_id, responses: [{ question_id, value }] }`
  - 서버: Y 점수 계산 + `matrix_scores` 갱신

### 스킬
- `GET /skills/{user_id}`
- `POST /skills/{user_id}`
  - Body: `{ source, summary?, items: [{ tag, proficiency }] }`
  - 서버: X 점수 계산 + `matrix_scores` 갱신

---

## 5) 유효성 규칙

### 설문 응답
- 모든 문항 필수(9개)
- 각 응답 값: 1~5
- 중복 제출 시: 최근 값으로 덮어쓰기 가능(히스토리 기록)

### 스킬 입력
- 최소 3개 태그
- `tag`: 1~30자, 공백만 입력 불가
- `proficiency`: 1~10

---

## 6) 점수 계산 규칙
- Y 점수: 합산(9~45) → 0~100 선형 정규화
- X 점수: 숙련도 평균(1~10) → 0~100 선형 정규화
- 점수 변경 시 `matrix_score_history` 기록
- 관리자 보정은 RPC에서만 수행하며, 사유 필수

---

## 7) 보안/권한
- 로그인 사용자만 접근 가능
- 점수 테이블 쓰기는 **서비스 역할 전용**
- 사용자 입력은 본인 또는 관리자/매니저만 가능
- 관리자 보정은 `apply_matrix_override` RPC를 통해 수행
- 관리자 승인은 `apply_matrix_approve` RPC를 통해 수행

---

## 8) UI/UX 요구사항 (최소)
- 설문 진행률/현재 문항 수 표시
- 제출 결과 피드백
- 결과 해석 가이드 표시(개인 평가 목적 아님 문구 고정)

---

## 9) 에러 처리
- 유효성 실패 시 필드별 메시지
- 네트워크 실패 시 재시도 안내
- 서버 오류 응답 표준화 (`{ error: { code, message } }`)

---

## 10) 완료 기준
- 설문/스킬 입력이 저장되고 점수가 갱신된다.
- 입력 데이터가 대시보드에 표시된다.
- 스모크 테스트 통과
