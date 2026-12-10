import React, { useEffect, useState } from 'react';
import { Mail, RefreshCcw, Trash2 } from 'lucide-react';
import { supabase } from './api/supabaseClient.js';
import {
  addSignupAllowlistEmail,
  getSignupAllowlist,
  removeSignupAllowlistEmail,
  requestAccountAccess,
} from './api/apiClient.js';
import {
  describeAuthLinkError,
  isValidEmail,
  normalizeEmail,
  PASSWORD_MIN_LENGTH,
  validateNewPassword,
} from './lib/accountAccess.js';
import { INITIAL_AUTH_LINK } from './lib/authLinkCapture.js';

const INPUT_CLASS = 'mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm';

// 서버에 연결하지 못한 경우(브라우저가 영문 'Failed to fetch' 등을 던짐)를 사용자 문구로 바꾼다.
function describeRequestError(err, fallback) {
  const message = String(err?.message || '');
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(message)) {
    return '서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.';
  }
  return message || fallback;
}

function StatusLine({ status }) {
  if (!status) return null;
  return (
    <p className={`mt-2 text-xs ${status.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
      {status.message}
    </p>
  );
}

// 로그인 전 화면: 처음 접속(계정 만들기)과 비밀번호를 잊은 경우를 하나의 입구로 처리한다.
// 서버가 허용 목록을 확인하고, 신규면 초대 메일 / 기존 계정이면 비밀번호 재설정 메일을 보낸다.
export function AccountAccessRequestCard() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    INITIAL_AUTH_LINK.hasError
      ? { type: 'error', message: describeAuthLinkError(INITIAL_AUTH_LINK.errorCode) }
      : null
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setStatus({ type: 'error', message: '올바른 이메일 주소를 입력하세요.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const result = await requestAccountAccess(email);
      setStatus({
        type: 'success',
        message: result?.message || '인증 메일을 확인해 주세요.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: describeRequestError(err, '요청에 실패했습니다. 잠시 후 다시 시도하세요.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-slate-900/60 border border-slate-700 rounded-lg p-4 mb-4"
    >
      <p className="text-sm font-semibold flex items-center gap-2">
        <Mail className="w-4 h-4 text-cyan-300" /> 처음 접속하거나 비밀번호를 잊으셨나요?
      </p>
      <p className="mt-1 text-xs text-slate-400">
        이메일을 입력하면 인증 메일을 보내 드립니다. 메일의 링크를 누르고 비밀번호를 정하면 로그인할 수 있습니다.
        관리자가 허용한 이메일만 사용할 수 있습니다.
      </p>
      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
          placeholder="you@example.com"
          type="email"
          autoComplete="email"
        />
        <button
          type="submit"
          disabled={busy}
          className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 rounded text-sm font-semibold"
        >
          {busy ? '보내는 중...' : '인증 메일 받기'}
        </button>
      </div>
      <StatusLine status={status} />
    </form>
  );
}

// 인증 메일(초대 또는 비밀번호 재설정)의 링크로 들어와 로그인된 직후, 새 비밀번호를 정하는 화면.
export function SetPasswordPanel({ onDone }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const [finished, setFinished] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validateNewPassword(password, confirmation);
    if (problem) {
      setStatus({ type: 'error', message: problem });
      return;
    }
    if (!supabase) {
      setStatus({ type: 'error', message: 'Supabase 설정이 없어 비밀번호를 저장할 수 없습니다.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setStatus({ type: 'error', message: error.message });
      return;
    }
    setPassword('');
    setConfirmation('');
    setFinished(true);
    setStatus({
      type: 'success',
      message: '비밀번호를 설정했습니다. 앞으로 이 이메일과 비밀번호로 로그인할 수 있습니다.',
    });
    if (onDone) onDone();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-emerald-950/30 border border-emerald-700/60 rounded-lg p-4 mb-4"
    >
      <p className="text-sm font-semibold text-emerald-200">
        {finished ? '비밀번호 설정 완료' : '새 비밀번호를 정해 주세요'}
      </p>
      {!finished && (
        <>
          <p className="mt-1 text-xs text-slate-300">
            이메일 인증이 끝났습니다. 다음 로그인부터 사용할 비밀번호를 {PASSWORD_MIN_LENGTH}자 이상으로 정하세요.
          </p>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <label className="text-sm">
              새 비밀번호
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={INPUT_CLASS}
                type="password"
                autoComplete="new-password"
              />
            </label>
            <label className="text-sm">
              비밀번호 확인
              <input
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                className={INPUT_CLASS}
                type="password"
                autoComplete="new-password"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 rounded text-sm font-semibold"
            >
              {busy ? '저장 중...' : '비밀번호 저장'}
            </button>
          </div>
        </>
      )}
      <StatusLine status={status} />
    </form>
  );
}

function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ko-KR');
}

function describeAllowlistError(err) {
  const message = String(err?.message || '');
  if (/duplicate key|already exists|23505/i.test(message)) {
    return '이미 등록된 이메일입니다.';
  }
  if (/row-level security|permission denied|403/i.test(message)) {
    return 'admin 권한이 있어야 허용 목록을 관리할 수 있습니다.';
  }
  return describeRequestError(err, '요청에 실패했습니다.');
}

// 운영 콘솔(admin 전용): 인증 메일로 계정을 만들 수 있는 이메일을 관리한다.
export function SignupAllowlistPanel() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await getSignupAllowlist();
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setLoadError(describeAllowlistError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = () => setReloadKey((value) => value + 1);

  const handleAdd = async (event) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setStatus({ type: 'error', message: '올바른 이메일 주소를 입력하세요.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      await addSignupAllowlistEmail({ email, note });
      setStatus({ type: 'success', message: `${normalizeEmail(email)} 을(를) 허용 목록에 추가했습니다.` });
      setEmail('');
      setNote('');
      refresh();
    } catch (err) {
      setStatus({ type: 'error', message: describeAllowlistError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (target) => {
    if (!window.confirm(`${target} 을(를) 허용 목록에서 삭제할까요?\n이미 만들어진 계정은 그대로 유지되고, 이후 인증 메일 요청만 막힙니다.`)) {
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      await removeSignupAllowlistEmail(target);
      setStatus({ type: 'success', message: `${target} 을(를) 허용 목록에서 삭제했습니다.` });
      refresh();
    } catch (err) {
      setStatus({ type: 'error', message: describeAllowlistError(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Mail className="w-5 h-5 text-cyan-300" /> 계정 허용 이메일
        </h2>
        <button
          type="button"
          onClick={refresh}
          className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-xs flex items-center gap-1"
        >
          <RefreshCcw className="w-3 h-3" /> 새로고침
        </button>
      </div>
      <p className="text-xs text-slate-400 mb-4">
        여기에 등록된 이메일만 인증 메일로 계정을 만들 수 있습니다. 이미 계정이 있는 이메일은 비밀번호 재설정 메일이 갑니다.
        가입 후 권한(manager/admin)은 위 &quot;사용자 관리&quot;에서 지정하세요. 기본 권한은 user입니다.
      </p>

      <form onSubmit={handleAdd} noValidate className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end mb-3">
        <label className="text-sm">
          이메일
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLASS}
            placeholder="member@example.com"
            type="email"
            autoComplete="off"
          />
        </label>
        <label className="text-sm">
          메모(선택)
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={INPUT_CLASS}
            placeholder="예: 3월 합류 리뷰어"
            maxLength={200}
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 rounded text-sm font-semibold"
        >
          허용 추가
        </button>
      </form>
      <StatusLine status={status} />

      <div className="mt-4 space-y-2">
        {loading && <p className="text-xs text-slate-400">허용 목록을 불러오는 중입니다.</p>}
        {loadError && <p className="text-xs text-rose-300">허용 목록 조회 실패: {loadError}</p>}
        {!loading && !loadError && rows.length === 0 && (
          <p className="text-xs text-slate-400">등록된 이메일이 없습니다. 위에서 추가하세요.</p>
        )}
        {rows.map((row) => (
          <div
            key={row.email}
            className="flex items-center justify-between gap-3 bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{row.email}</p>
              <p className="text-xs text-slate-400">
                {row.note ? `${row.note} · ` : ''}
                인증 메일 요청 {row.request_count ?? 0}회
                {row.last_request_at ? ` · 최근 ${formatDateTime(row.last_request_at)}` : ''}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRemove(row.email)}
              className="p-2 rounded bg-slate-700 hover:bg-rose-600 disabled:opacity-60"
              aria-label={`${row.email} 허용 삭제`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
