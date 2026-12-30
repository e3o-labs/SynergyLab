import { useEffect, useState } from 'react';

import { getProfile } from '../api/apiClient.js';
import { supabase } from '../api/supabaseClient.js';
import { clearPendingPasswordSetup } from '../lib/accountAccess.js';
import { INITIAL_PENDING_PASSWORD_SETUP, authLinkStorage } from '../lib/authLinkCapture.js';

export const clearStoredPasswordSetup = () => clearPendingPasswordSetup(authLinkStorage);

// Who is signed in, their app role (null until loaded) and the sign-in form.
export function useAuthSession() {
    const [user, setUser] = useState(null);
    const [profileRole, setProfileRole] = useState({ userId: null, role: null });
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [status, setStatus] = useState(null);
    // 인증 메일 링크로 들어와 아직 비밀번호를 저장하지 않은 상태(새로고침해도 유지, 로그아웃/저장 시 해제)
    const [passwordSetupPending, setPasswordSetupPending] = useState(INITIAL_PENDING_PASSWORD_SETUP);
    const userId = user?.id;

    useEffect(() => {
        if (!supabase) return () => {};
        let active = true;
        const syncSession = async () => {
            const { data } = await supabase.auth.getSession();
            if (active) setUser(data?.session?.user ?? null);
        };
        syncSession();
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                clearStoredPasswordSetup();
                setPasswordSetupPending(false);
            }
            setUser(session?.user ?? null);
        });
        return () => {
            active = false;
            data?.subscription?.unsubscribe();
        };
    }, []);

    useEffect(() => {
        if (!userId) return () => {};
        let cancelled = false;
        const loadRole = async () => {
            let role = 'user';
            try {
                role = (await getProfile(userId))?.app_role ?? 'user';
            } catch {
                // Fall back to the least privileged role.
            }
            if (!cancelled) setProfileRole({ userId, role });
        };
        loadRole();
        return () => {
            cancelled = true;
        };
    }, [userId]);

    // Don't leave the last account's credentials in the form.
    const [ownerId, setOwnerId] = useState(userId);
    if (ownerId !== userId) {
        setOwnerId(userId);
        setEmail('');
        setPassword('');
    }

    const signIn = async () => {
        if (!supabase) return;
        setStatus(null);
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) {
            setStatus({ type: 'error', message: error.message });
            return;
        }
        // 비밀번호로 직접 로그인했다면 이전 인증 메일의 "비밀번호 설정 대기"는 더 이상 유효하지 않다.
        clearStoredPasswordSetup();
        setPasswordSetupPending(false);
        setStatus({ type: 'success', message: '로그인 완료' });
    };

    const signOut = async () => {
        if (!supabase) return;
        setStatus(null);
        const { error } = await supabase.auth.signOut();
        if (error) {
            setStatus({ type: 'error', message: error.message });
            return;
        }
        setStatus({ type: 'success', message: '로그아웃 완료' });
    };

    return {
        user,
        // Never report the previous account's role while the new one loads.
        role: userId && profileRole.userId === userId ? profileRole.role : null,
        email,
        setEmail,
        password,
        setPassword,
        status,
        passwordSetupPending,
        signIn,
        signOut,
    };
}
