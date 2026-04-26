# Supabase Edge Functions

## public-intake
- Path: `supabase/functions/public-intake/index.ts`
- Purpose:
  - `GET /public-intake/{token}`: 공개 설문 링크 검증 + 설문 메타 조회
  - `POST /public-intake/{token}/submit`: 비회원 self 설문/스킬/AX self-observation 제출

## Required env vars
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## Deploy example
```bash
supabase functions deploy public-intake --no-verify-jwt
```

## Notes
- 이 함수는 테이블 직접 write를 하지 않고 SQL helper RPC를 호출한다.
- AX self-observation은 staging 원문으로만 저장하며 운영 `matrix_scores`에 자동 반영하지 않는다.
- 브라우저에서 비회원 링크를 바로 열어야 하므로 공개 배포 시 JWT 검증을 비활성화해야 한다.
- 사전 적용 SQL:
  - `docs/specs/pre-user-update-2026-02-26.sql`
  - `docs/specs/public-intake-update-2026-04-06.sql`
