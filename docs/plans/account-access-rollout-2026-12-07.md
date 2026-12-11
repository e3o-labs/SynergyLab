# 이메일 인증 기반 계정 접근 적용 계획 (2026-12-07)

## 1) 목적과 범위

- 로그인이 필요한 사람(관리자/매니저/등록 회원)이 **시너지랩 화면 안에서 이메일 인증으로 계정을 만들고 비밀번호를 정하거나 되찾을 수 있게** 한다.
- 가입은 **관리자가 허용 목록에 등록한 이메일만** 가능하다(2026-12-07 결정: "관리자 허용 목록").
- 인증 메일 발송과 비밀번호 저장은 Supabase Auth가 뒤에서 처리한다. 사용자는 Supabase 사이트에 갈 일이 없다.
- **범위 밖**: 비회원 가명 설문(`/public/intake/{token}`)은 계정이 필요 없는 초대 링크 방식 그대로이며 이 기능과 무관하다. 운영 `matrix_scores` 반영 경계, FDE advisory 가드레일도 변하지 않는다.

## 2) 동작 흐름

```
[관리자] 운영 > 계정 허용 이메일 > 이메일 추가           (signup_allowlist 에 저장, 변경은 감사 로그에 기록)
[본인]   로그인 화면 > "인증 메일 받기" > 이메일 입력      (Edge Function account-access)
         ├ 허용 목록에 없음      → 아무것도 하지 않음 (응답은 동일한 안내 문구)
         ├ 최근 60초 안에 요청함  → 아무것도 하지 않음 (메일 폭주 방지)
         ├ 계정 없음             → 초대 메일 발송
         └ 계정 있음             → 비밀번호 재설정 메일 발송
[본인]   메일의 링크 클릭 → 시너지랩으로 돌아오며 로그인됨 → "새 비밀번호를 정해 주세요" → 비밀번호 저장
         (비밀번호를 저장하기 전에 새로고침해도 "새 비밀번호" 폼이 유지된다 — 브라우저에 '설정 대기' 표시를 남기고,
          비밀번호 저장·로그아웃·비밀번호 로그인 시 지운다)
[이후]   이메일 + 비밀번호로 로그인. 권한은 항상 user (manager/admin 승급은 운영 > 사용자 관리에서 관리자가 지정)
```

## 3) 구성요소

| 구분 | 파일 |
|---|---|
| DB(허용 목록, RLS, 감사 로그, 요청 선점 RPC) | `docs/specs/account-access-update-2026-12-07.sql` |
| Edge Function | `supabase/functions/account-access/index.ts` |
| 순수 로직 + 테스트 | `demo/src/lib/accountAccess.js`, `demo/src/lib/accountAccess.test.mjs`, `demo/src/lib/authLinkCapture.js` |
| API 클라이언트 | `demo/src/api/apiClient.js` (`requestAccountAccess`, `getSignupAllowlist` 등) |
| 화면 | `demo/src/AccountAccess.jsx` (가입 요청 카드 / 비밀번호 설정 / 관리자 허용 목록 패널) |
| 검증 스크립트 | `scripts/smoke/account-access-smoke.mjs` (`npm --prefix demo run qa:account-access`) |
| 배포 보조 | `scripts/ops/deploy-edge-function.mjs` |

## 4) 적용 순서 (이 순서대로)

> 이 변경은 Supabase 프로젝트가 일시정지된 상태에서 작성되어, **DB·함수·메일 발송은 아직 실환경 검증 전**이다. 아래 5)까지 끝낸 뒤 6)으로 검증한다.

1. **[사람] Supabase 프로젝트 복구** — 대시보드에서 Restore project. (현재 8월 이후 비활성으로 정지됨)
2. **DB 적용** — `docs/specs/account-access-update-2026-12-07.sql`을 SQL Editor에 붙여넣어 실행한다. 여러 번 실행해도 안전하다. (`DB URL`이 설정된 환경에서는 `qa:ensure-db`가 자동 적용 목록에 포함해 처리한다)
3. **[사람] Auth 설정(대시보드)** — 아래 4개를 모두 해야 한다.
   - **Authentication → Sign In / Providers → "Allow new users to sign up" 끄기.** *가장 중요.* 켜 둔 채로 두면 Edge Function을 거치지 않고 직접 가입 API를 호출해 허용 목록을 우회할 수 있다. (기존 계정 로그인, 관리자 API 계정 생성, 초대 메일은 영향 없음)
   - **Authentication → URL Configuration**: Site URL을 운영 주소(`https://synergylab-demo.vercel.app`)로, Redirect URLs에 같은 주소(개발용 `http://localhost:5173` 포함)를 추가한다.
   - **Authentication → SMTP Settings**: 전용 SMTP(예: Resend, SendGrid)를 연결한다. Supabase 기본 내장 메일은 시간당 발송 한도가 매우 낮고 일반 사용자에게는 배달되지 않을 수 있어서, 이게 없으면 인증 메일이 실제로 가지 않는다.
   - **Authentication → Email Templates**: "Invite user"와 "Reset password" 문구를 한국어로 바꾼다(링크 자리 `{{ .ConfirmationURL }}`는 유지). 링크 유효시간은 기본 1시간이며 Email OTP expiration으로 조정한다.
4. **Edge Function 배포** — 토큰은 대화창에 붙이지 말고 터미널 환경변수로 넘긴다.
   ```bash
   SUPABASE_ACCESS_TOKEN=<새 Personal Access Token> node scripts/ops/deploy-edge-function.mjs account-access
   ```
   **필수:** Function secret `ACCOUNT_ACCESS_REDIRECT_ORIGINS=https://synergylab-demo.vercel.app`를 설정한다(Edge Functions → Secrets, 쉼표 구분·첫 항목이 기본 주소). 2026-12-10부터 미설정 시 기본값은 로컬 개발 주소(`http://localhost:5173`)뿐이라, 설정하지 않으면 운영 인증 링크가 로컬 주소로 간다. 배포 후 토큰은 대시보드에서 폐기한다.
5. **프론트엔드 배포** — 이 브랜치를 PR로 머지한 뒤 프로젝트 관례대로 Vercel에 수동 배포한다(배포 후 실서빙 번들에서 "인증 메일 받기" 문구를 확인).
6. **검증**
   - 자동: `npm --prefix demo run qa:account-access` (허용 안 된 이메일 / 허용된 이메일 / 쿨다운 / anon·일반 사용자 접근 차단). 허용 목록에 넣은 임시 `@example.com` 주소로 초대 메일 발송을 1회 시도한다.
   - 수동 E2E: 관리자 로그인 → 운영 → "계정 허용 이메일"에 본인의 다른 주소 추가 → 로그아웃 → "인증 메일 받기" → 메일 링크 → 비밀번호 설정 → 로그인 → 권한이 `user`인지 확인 → 허용 목록에서 삭제.

## 5) 보안 설계 메모

- **직접 가입 차단**: 가입은 서비스 키를 가진 Edge Function만 수행한다(위 3단계의 sign-up 비활성화가 전제).
- **허용 여부 비노출**: 허용 안 됨 / 쿨다운 / 이미 계정 있음 / 메일 발송 실패를 응답으로 구분하지 않는다. 결과는 서버 로그와 허용 목록의 요청 이력(횟수·최근 시각)으로만 확인한다. 형식이 잘못된 이메일만 400을 돌려준다.
- **메일 폭주 방지**: 같은 이메일은 60초에 1회만 처리한다(DB에서 원자적으로 선점).
- **리다이렉트 제한**: 인증 링크가 돌아올 주소는 허용 origin 목록에 있는 값만 쓰고, 아니면 운영 주소로 대체한다.
- **허용 목록 접근**: admin만 조회/수정(RLS). 변경(추가/삭제)은 `admin_audit_log`에 기록한다. 선점 RPC(`claim_signup_request`)는 `service_role`만 실행할 수 있다.
- **권한**: 새 계정은 항상 `user`. `profiles`는 기존 트리거(`handle_new_user`)가 자동 생성한다.

## 6) 알려진 제약 / 후속

- 허용 목록에서 삭제해도 **이미 만들어진 계정은 유지**된다. 계정을 막으려면 "사용자 관리"에서 inactive 처리한다.
- 허용 목록 요청 이력으로 메일이 실제 도착했는지는 알 수 없다(발송 요청 횟수만 기록). 도착 문제는 Supabase Auth 로그와 SMTP 제공자 로그에서 확인한다.
- 레이트리밋은 이메일 단위 쿨다운만 있다. IP 단위 제한은 공개 인테이크와 함께 "공개 확대 전" 후속(M-2)으로 다룬다.
- 허용 목록을 CSV로 한 번에 넣는 기능은 없다(필요하면 후속).
