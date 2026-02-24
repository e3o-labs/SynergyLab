# Member Card Foundation (v0 Draft)

이 문서는 계정 생성 강제가 어려운 운영 환경을 위해, 기존 `profiles(user)` 중심 모델을 보완하는
`member card` 기반 기초 설계를 정의합니다.

## 1) 목적
- 로그인 계정이 없어도 평가 입력을 시작할 수 있도록 한다.
- 추후 계정이 생성되면 카드와 계정을 연결(link)해 이력을 유지한다.
- 기존 사용자 기반 흐름(`user_id`)은 그대로 유지하고, 카드 기반 흐름을 추가한다.

## 2) 설계 원칙
- 추가형 변경만 허용 (기존 테이블 삭제/리네임 금지)
- 기존 API/화면 하위호환 유지
- 감사 로그(`admin_audit_log`) 추적 가능성 유지

## 3) 신규 엔터티
1. `member_cards`
- 계정 없는 대상자(또는 계정 연결 전 단계) 기본 카드
- 상태: `draft`, `active`, `linked`, `archived`
- 선택 연결: `linked_user_id` (profiles.id)

2. `member_trait_responses`
- 카드 기반 성향 응답 저장
- `member_card_id` 기준으로 응답 이력 유지

3. `member_skill_assessments`, `member_skill_items`
- 카드 기반 스킬 입력 저장
- 기존 `skill_assessments`, `skill_items`와 병행 운영

4. `member_card_link_history`
- 카드-계정 연결 이력(누가/언제/사유)

## 4) 권한 기준 (초안)
- 조회: 관리자(`manager/admin`) 중심
- 쓰기: 관리자(`manager/admin`) 중심
- 연결(link) 작업: 관리자 전용 RPC

## 5) 적용 스크립트
- SQL 초안: `docs/specs/member-card-update-2026-02-24.sql`

## 6) 후속 작업
1. API: 카드 생성/조회/연결 엔드포인트 추가
2. UI: 운영 콘솔 카드 관리 탭 추가 (플래그 기반)
3. QA: 카드 기반 입력 및 링크 흐름 스모크 자동화
