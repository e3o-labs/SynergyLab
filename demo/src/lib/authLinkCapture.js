import { parseAuthLink } from './accountAccess.js';

// Supabase 클라이언트는 초기화되면서 URL의 #access_token... 을 읽고 지워 버린다.
// 어떤 메일(초대/비밀번호 재설정)에서 돌아왔는지 알 수 있도록, 클라이언트가 지우기 전에 한 번 읽어 둔다.
// 이 모듈은 main.jsx에서 가장 먼저 import 한다.
export const INITIAL_AUTH_LINK = typeof window === 'undefined'
  ? { type: null, hasError: false, errorCode: null }
  : parseAuthLink(window.location.hash, window.location.search);
