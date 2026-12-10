import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PASSWORD_MIN_LENGTH,
  PENDING_PASSWORD_SETUP_KEY,
  clearPendingPasswordSetup,
  describeAuthLinkError,
  isValidEmail,
  markPendingPasswordSetup,
  normalizeEmail,
  parseAuthLink,
  readPendingPasswordSetup,
  validateNewPassword,
} from './accountAccess.js';

test('normalizeEmail trims and lowercases, tolerating null', () => {
  assert.equal(normalizeEmail('  Person@Example.COM '), 'person@example.com');
  assert.equal(normalizeEmail(null), '');
  assert.equal(normalizeEmail(undefined), '');
});

test('isValidEmail accepts normal addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('a@b.co'), true);
  assert.equal(isValidEmail('  Name.Last+tag@Sub.Example.com '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('no-at-sign.example.com'), false);
  assert.equal(isValidEmail('missing@tld'), false);
  assert.equal(isValidEmail('two@@signs.com'), false);
  assert.equal(isValidEmail('space in@local.com'), false);
  assert.equal(isValidEmail(`${'a'.repeat(250)}@b.co`), false);
});

test('validateNewPassword enforces minimum length then confirmation match', () => {
  assert.equal(PASSWORD_MIN_LENGTH, 8);
  assert.match(validateNewPassword('short', 'short'), /8자 이상/);
  assert.match(validateNewPassword('longenough', 'different1'), /일치하지 않/);
  assert.equal(validateNewPassword('longenough', 'longenough'), null);
  assert.match(validateNewPassword(undefined, undefined), /8자 이상/);
});

test('parseAuthLink recognizes invite and recovery links from the hash', () => {
  assert.deepEqual(parseAuthLink('#access_token=abc&refresh_token=def&type=invite'), {
    type: 'invite',
    hasError: false,
    errorCode: null,
  });
  assert.equal(parseAuthLink('#access_token=abc&type=recovery').type, 'recovery');
});

test('parseAuthLink returns no type for ordinary page loads and unsupported types', () => {
  assert.deepEqual(parseAuthLink('', ''), { type: null, hasError: false, errorCode: null });
  assert.equal(parseAuthLink('#access_token=abc&type=magiclink').type, null);
  assert.equal(parseAuthLink('#type=signup').type, null);
});

test('parseAuthLink surfaces expired or reused links as errors without a type', () => {
  const result = parseAuthLink(
    '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&type=recovery',
  );
  assert.equal(result.hasError, true);
  assert.equal(result.errorCode, 'otp_expired');
  assert.equal(result.type, null);
});

test('parseAuthLink reads the query string as a fallback and lets the hash win', () => {
  assert.equal(parseAuthLink('', '?type=recovery').type, 'recovery');
  assert.equal(parseAuthLink('#type=invite', '?type=recovery').type, 'invite');
  assert.equal(parseAuthLink('', '?error=access_denied').hasError, true);
});

test('describeAuthLinkError gives a specific message for expired links and a generic one otherwise', () => {
  assert.match(describeAuthLinkError('otp_expired'), /만료/);
  assert.match(describeAuthLinkError('something_else'), /확인할 수 없습니다/);
  assert.match(describeAuthLinkError(null), /다시 요청/);
});

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    _data: data,
  };
}

test('pending password setup survives until cleared (reload after invite link)', () => {
  const storage = memoryStorage();
  assert.equal(readPendingPasswordSetup(storage), false);
  markPendingPasswordSetup(storage, 'invite');
  assert.equal(storage._data.get(PENDING_PASSWORD_SETUP_KEY), 'invite');
  assert.equal(readPendingPasswordSetup(storage), true);
  clearPendingPasswordSetup(storage);
  assert.equal(readPendingPasswordSetup(storage), false);
});

test('pending password setup ignores unsupported link types and unusable storage', () => {
  const storage = memoryStorage();
  markPendingPasswordSetup(storage, 'signup');
  markPendingPasswordSetup(storage, null);
  assert.equal(readPendingPasswordSetup(storage), false);

  const blocked = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
    removeItem() { throw new Error('denied'); },
  };
  assert.doesNotThrow(() => markPendingPasswordSetup(blocked, 'recovery'));
  assert.equal(readPendingPasswordSetup(blocked), false);
  assert.doesNotThrow(() => clearPendingPasswordSetup(blocked));
  assert.equal(readPendingPasswordSetup(null), false);
});
