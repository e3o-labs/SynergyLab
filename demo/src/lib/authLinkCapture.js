import {
  markPendingPasswordSetup,
  parseAuthLink,
  readPendingPasswordSetup,
} from './accountAccess.js';

const browserStorage = typeof window === 'undefined' ? null : window.localStorage;

// Supabase 클라이언트는 초기화되면서 URL의 #access_token... 을 읽고 지워 버린다.
// 어떤 메일(초대/비밀번호 재설정)에서 돌아왔는지 알 수 있도록, 클라이언트가 지우기 전에 한 번 읽어 둔다.
// 이 모듈은 main.jsx에서 가장 먼저 import 한다.
export const INITIAL_AUTH_LINK = typeof window === 'undefined'
  ? { type: null, hasError: false, errorCode: null }
  : parseAuthLink(window.location.hash, window.location.search);

// 초대/재설정 링크로 들어왔다면 비밀번호를 저장할 때까지 "설정 대기" 상태를 남긴다.
// 새로고침해서 URL의 토큰이 사라져도 저장된 세션이 있는 동안 설정 폼을 다시 보여 주기 위함이다.
if (INITIAL_AUTH_LINK.type) markPendingPasswordSetup(browserStorage, INITIAL_AUTH_LINK.type);

export const INITIAL_PENDING_PASSWORD_SETUP = readPendingPasswordSetup(browserStorage);
export { browserStorage as authLinkStorage };
