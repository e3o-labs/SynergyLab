# Supabase 클라우드 시작 가이드 (MVP)

> **2026-12-10 갱신:** 이 문서는 초기 MVP 기록입니다. 현재 설치 방법은 `README.md`의 "Quick start"(로컬)와 "First admin on a hosted Supabase project"(클라우드)를 따르세요. 스키마는 `supabase/migrations/`(=`docs/specs` 적용 SQL에서 생성)로 한 번에 적용됩니다.

이 문서는 **Supabase 클라우드로 시작**하기 위한 최소 단계만 정리합니다.

## 1) 프로젝트 생성
- Supabase 대시보드에서 새 프로젝트 생성
- Region 선택(가까운 리전 권장)
- DB 비밀번호 설정 후 생성 완료까지 대기

## 2) 프로젝트 정보 확인
- Project URL 확인
- anon public key 확인
- service role key는 서버에서만 사용(클라이언트에 노출 금지)

## 3) 로컬 환경 변수 준비
- 프론트엔드에서 사용할 경우:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## 4) 스키마 적용
- `docs/specs/data-model.md` 기반으로 테이블 생성
- 우선 MVP 테이블: Users, Trait_Surveys, Trait_Questions, Trait_Responses, Skill_Assessments, Skill_Items, Matrix_Scores, Matrix_Score_History, Admin_Audit_Log

## 5) 권한/정책(RLS) 초안
- MVP 초기에는 읽기/쓰기 정책을 최소로 설정
- 이후 관리자 기능에 맞춰 RLS 강화

## 6) 테스트
- `GET /matrix`에 해당하는 데이터 조회 테스트
- 사용자 생성/설문 응답/스킬 입력 흐름 검증

## 체크리스트
- [ ] Project URL 확보
- [ ] anon key 확보
- [ ] 스키마 생성
- [ ] 기본 데이터 시드
- [ ] 테스트 완료