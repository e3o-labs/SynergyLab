# 접근 제어 범위 (Access Control v1.0)

이 문서는 MVP 단계의 **권한 범위 확정 기준**입니다.  
RLS 정책과 API 접근 제어의 공식 기준으로 사용합니다.

---

## 1) 기본 원칙
- **로그인 사용자만 접근** (anon 접근 차단)
- 관리 권한은 `profiles.app_role` 기반
- 팀 범위 접근은 `team_members` 기반

---

## 2) 역할 정의
- `user`: 일반 사용자
- `manager`: 전역 관리자(팀/멤버 관리 가능)
- `admin`: 관리자 전체 권한 + 감사 로그 조회 가능
- `registrar`(옵션): 대상 카드 등록/초대 요청 담당 (도입 시 별도 정책 확정 필요)

---

## 3) 데이터 접근 범위

### 3-1. 읽기(SELECT)
- `profiles`: 본인 또는 관리자
- `teams`: 팀 멤버 또는 관리자
- `team_members`: 팀 멤버 또는 관리자
- `trait_surveys`, `trait_questions`: 로그인 사용자 전체
- `trait_responses`: 본인 또는 관리자
- `skill_assessments`, `skill_items`: 본인 또는 관리자
- `matrix_scores`, `matrix_score_history`: 본인 또는 관리자
- `team_synergy_scores`, `team_synergy_history`: 팀 멤버 또는 관리자
- `admin_audit_log`: admin 전용
- `signup_allowlist`: admin 전용 (인증 메일 가입 허용 이메일 목록)
- `member_cards`, `member_trait_responses`, `member_skill_assessments`, `member_skill_items`, `member_card_link_history`: 관리자(초기)

### 3-2. 쓰기(INSERT/UPDATE/DELETE)
- `teams`, `team_members`: 관리자(또는 팀 매니저)
- `trait_surveys`, `trait_questions`: admin 전용
- `trait_responses`: 본인 제출, 관리자 보정 입력 허용 (`source=manager`)
- `skill_assessments`, `skill_items`: 본인 또는 관리자 (`source=self/manager`)
- `matrix_scores`: 본인만 등록/수정, 관리자 보정은 **RPC 함수**로만 허용
- `matrix_score_history`: **서비스 역할 전용** (단, 보정 RPC 내부에서 기록)
- `team_synergy_scores`, `team_synergy_history`: **서비스 역할 전용**
- `admin_audit_log`: 관리자(시스템/운영)
- `signup_allowlist`: admin 전용(추가/삭제는 감사 로그 기록). 가입 요청 선점 RPC `claim_signup_request`는 **서비스 역할 전용**이며 Edge Function `account-access`만 호출한다
- `member_cards`: 관리자 등록/수정 (초기), 카드-계정 연결은 RPC 기반
- `member_trait_responses`: 관리자 입력 허용 (초기)
- `member_skill_assessments`, `member_skill_items`: 관리자 입력 허용 (초기)
- `member_card_link_history`: 링크 RPC/운영 추적 전용

---

## 4) Supabase 구현 메모
- RLS 구현: `docs/specs/supabase-schema.sql`
- 팀 멤버 판별: `public.is_team_member(team_id)` 함수 사용
- 팀 매니저 판별: `public.is_team_manager(team_id)` 함수 사용
- 계산 테이블 쓰기 제한은 기본적으로 **서비스 역할**로만 허용
- 단, `matrix_scores`는 **본인 점수 등록/수정**을 허용
- 관리자 보정은 `public.apply_matrix_override(...)` RPC 사용 (감사 로그 + 히스토리 기록)
- 관리자 승인은 `public.apply_matrix_approve(...)` RPC 사용 (감사 로그 기록)
- 카드-계정 연결은 `public.link_member_card_to_user(...)` RPC 사용 (링크 이력 + 감사 로그 기록)
- Member Card 확장 SQL: `docs/specs/member-card-update-2026-02-24.sql`

---

## 5) 변경 관리
- 권한 범위 변경 시 본 문서 버전 업데이트
- 변경 내용은 `CHANGELOG.md`에 기록
