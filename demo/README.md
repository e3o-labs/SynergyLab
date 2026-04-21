# SynergyLab Demo

## Supabase 설정 (필수)

`demo/.env` 파일을 만들고 아래 값을 입력하세요.

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_PUBLIC_INTAKE_PAGE_BASE_URL=
VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL=
```

- Supabase 대시보드 -> Settings -> API에서 Project URL/Keys 확인
- 로그인은 Supabase Auth 이메일/비밀번호 계정을 사용하세요.
- `VITE_PUBLIC_INTAKE_PAGE_BASE_URL`은 공개 설문 페이지 URL base입니다. 예: `https://<vercel-domain>/public/intake`
- `VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL`은 Supabase Edge Function URL base입니다. 예: `https://<supabase-project>.supabase.co/functions/v1/public-intake`

## Vercel 배포

Vercel에서 GitHub repository를 import한 뒤 아래 값을 사용합니다.

- Project Root: `demo`
- Build Command: `npm run build`
- Output Directory: `dist`

Production 환경변수:

```bash
VITE_SUPABASE_URL=<supabase-project-url>
VITE_SUPABASE_ANON_KEY=<supabase-anon-key>
VITE_PUBLIC_INTAKE_PAGE_BASE_URL=https://<vercel-domain>/public/intake
VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL=https://<supabase-project>.supabase.co/functions/v1/public-intake
```

`vercel.json`은 `/public/intake/:token` 직접 접속을 SPA entry로 rewrite합니다.

## Supabase Edge Function 배포

`public-intake` Edge Function은 Vercel이 아니라 Supabase에 별도로 배포합니다.

```bash
supabase functions deploy public-intake --no-verify-jwt
```

전역 Supabase CLI가 없는 환경에서는 `npx supabase functions deploy public-intake --no-verify-jwt`를 사용할 수 있습니다. 로컬 프로젝트가 Supabase project에 link되어 있지 않으면 CLI 로그인 후 project ref를 지정해야 합니다.

## 배포 전 확인

```bash
npm --prefix demo run lint
npm --prefix demo run build
```

Edge Function 배포 후 공개 설문 경로는 `npm --prefix demo run qa:public-intake`로 별도 확인합니다.
