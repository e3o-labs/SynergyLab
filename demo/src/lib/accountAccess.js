// 이메일 인증 기반 계정 접근의 순수 로직(화면/네트워크와 분리해 단위 테스트한다).

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 8;

export function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

export function isValidEmail(value) {
  const email = normalizeEmail(value);
  return email.length >= 3 && email.length <= 254 && EMAIL_PATTERN.test(email);
}

// 새 비밀번호 입력 검사. 문제가 없으면 null, 있으면 사용자에게 보여줄 문구를 반환한다.
export function validateNewPassword(password, confirmation) {
  const value = String(password ?? '');
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `비밀번호는 ${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`;
  }
  if (value !== String(confirmation ?? '')) {
    return '비밀번호 확인이 일치하지 않습니다.';
  }
  return null;
}

function readParams(raw, prefix) {
  const text = String(raw ?? '');
  const trimmed = text.startsWith(prefix) ? text.slice(prefix.length) : text;
  return new URLSearchParams(trimmed);
}

const SUPPORTED_LINK_TYPES = new Set(['invite', 'recovery']);

// 인증 메일 링크로 돌아왔을 때 URL(#hash 또는 ?query)을 해석한다.
// - type: 'invite'(초대 메일) | 'recovery'(비밀번호 재설정 메일) | null
// - hasError/errorCode: 만료·재사용 등으로 링크가 실패한 경우
// hash가 query보다 우선한다(Supabase implicit flow는 hash로 돌려준다).
export function parseAuthLink(hash = '', search = '') {
  const hashParams = readParams(hash, '#');
  const searchParams = readParams(search, '?');
  const pick = (key) => hashParams.get(key) ?? searchParams.get(key);

  const rawType = pick('type');
  const type = SUPPORTED_LINK_TYPES.has(rawType) ? rawType : null;
  const errorCode = pick('error_code') ?? pick('error');
  const hasError = Boolean(errorCode);

  return {
    type: hasError ? null : type,
    hasError,
    errorCode: errorCode ?? null,
  };
}

export function describeAuthLinkError(errorCode) {
  if (errorCode === 'otp_expired') {
    return '인증 링크가 만료되었거나 이미 사용되었습니다. 아래에서 인증 메일을 다시 요청해 주세요.';
  }
  return '인증 링크를 확인할 수 없습니다. 아래에서 인증 메일을 다시 요청해 주세요.';
}
