# Supabase Edge Functions

## public-intake
- Path: `supabase/functions/public-intake/index.ts`
- Purpose:
  - `GET /public-intake/{token}`: 공개 설문 링크 검증 + 설문 메타 조회
  - `POST /public-intake/{token}/submit`: 비회원 self 설문/스킬/AX self-observation 제출

## account-access
- Path: `supabase/functions/account-access/index.ts`
- Purpose:
  - `POST /account-access`: 관리자가 `signup_allowlist`에 등록한 이메일에만 인증 메일(신규=초대 메일, 기존 계정=비밀번호 재설정 메일)을 발송
  - 허용 여부/쿨다운/발송 실패를 응답으로 구분하지 않고(항상 같은 안내 문구), 같은 이메일은 60초에 1회만 처리
- Env (배포 시 필수): `ACCOUNT_ACCESS_REDIRECT_ORIGINS` (쉼표 구분, 첫 항목이 기본 주소. 인증 링크가 돌아올 수 있는 origin. 미설정 시 로컬 개발 주소 `http://localhost:5173`만 허용)
- 사전 적용 SQL: `docs/specs/account-access-update-2026-12-07.sql`
- 전제: Supabase Auth의 신규 가입(sign-up) 비활성화. 절차는 `docs/plans/account-access-rollout-2026-12-07.md`

## Required env vars
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

## Deploy example
```bash
supabase functions deploy public-intake --no-verify-jwt
supabase functions deploy account-access --no-verify-jwt
```

`supabase` CLI가 `sbp_v0_...` 형식의 새 Personal Access Token을 거부하는 환경에서는 Management API를 직접 호출하는 보조 스크립트를 쓴다(토큰은 환경변수로만 전달, 출력하지 않음):
```bash
SUPABASE_ACCESS_TOKEN=<PAT> node scripts/ops/deploy-edge-function.mjs account-access
```

## Notes
- 이 함수는 테이블 직접 write를 하지 않고 SQL helper RPC를 호출한다.
- AX self-observation은 staging 원문으로만 저장하며 운영 `matrix_scores`에 자동 반영하지 않는다.
- 브라우저에서 비회원 링크를 바로 열어야 하므로 공개 배포 시 JWT 검증을 비활성화해야 한다.
- 사전 적용 SQL:
  - `docs/specs/pre-user-update-2026-02-26.sql`
  - `docs/specs/public-intake-update-2026-04-06.sql`
