import { Users } from 'lucide-react';

import { AccountAccessRequestCard, SetPasswordPanel } from '../AccountAccess.jsx';
import { clearStoredPasswordSetup } from '../hooks/useAuthSession.js';

// Sign-in form plus the survey/user ids the input tab submits with. `session`
// comes from useAuthSession, `assessment` from useSelfAssessment.
export default function SessionPanel({ session, assessment }) {
    const { user, role, status } = session;

    return (
        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <h2 className="font-bold text-lg mb-2 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" /> 입력 세션 설정
            </h2>
            <p className="text-xs text-slate-400 mb-4">
                본 설문은 팀 시너지 분석을 위한 참고 지표입니다. 개인 평가 목적이 아닙니다.
            </p>
            <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                    <label className="text-sm">
                        로그인 이메일
                        <input
                            value={session.email}
                            onChange={(e) => session.setEmail(e.target.value)}
                            className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                            placeholder="you@example.com"
                            type="email"
                            autoComplete="email"
                        />
                    </label>
                    <label className="text-sm">
                        비밀번호
                        <input
                            value={session.password}
                            onChange={(e) => session.setPassword(e.target.value)}
                            className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                            placeholder="••••••••"
                            type="password"
                            autoComplete="current-password"
                        />
                    </label>
                    <div className="flex gap-2">
                        <button
                            onClick={session.signIn}
                            className="px-3 py-2 bg-indigo-500 hover:bg-indigo-600 rounded text-sm font-semibold"
                        >
                            로그인
                        </button>
                        <button
                            onClick={session.signOut}
                            className="px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm font-semibold"
                        >
                            로그아웃
                        </button>
                    </div>
                </div>
                <div className="mt-3 text-xs text-slate-400">
                    {user
                        ? `로그인됨: ${user.email} / ${user.id} / role=${role ?? 'loading'}`
                        : '로그인 필요: 허용된 이메일 계정으로 로그인하세요.'}
                </div>
                {status && (
                    <p className={`mt-2 text-xs ${status.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {status.message}
                    </p>
                )}
            </div>
            {session.passwordSetupPending && user && (
                <SetPasswordPanel onDone={clearStoredPasswordSetup} />
            )}
            {!user && <AccountAccessRequestCard />}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="text-sm">
                    설문 템플릿 ID
                    <input
                        value={assessment.surveyId}
                        onChange={(e) => assessment.setSurveyId(e.target.value)}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                        placeholder="예: 1e2b..."
                    />
                </label>
                <label className="text-sm">
                    사용자 ID
                    <input
                        value={assessment.userId}
                        onChange={(e) => assessment.setUserId(e.target.value)}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                        placeholder="예: 9f73..."
                    />
                </label>
            </div>
        </section>
    );
}
