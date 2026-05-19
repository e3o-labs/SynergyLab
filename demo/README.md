# React + Vite

## Supabase 설정 (필수)

`demo/.env` 파일을 만들고 아래 값을 입력하세요.

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

- Supabase 대시보드 → Settings → API에서 Project URL/Keys 확인
- 로그인은 Supabase Auth 이메일/비밀번호 계정을 사용하세요.

## FDE 관리자 권고 프리뷰

- 위치: 운영 콘솔의 실제 팀 관리 패널
- 범위: 프로젝트 Type A-F 분류, 필수/보강 역할, 역할 공백 preview
- 제한: 저장 없음, public intake 확장 없음, 운영 `matrix_scores` 동기화 없음
- 테스트: `npm run test:fde`

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
