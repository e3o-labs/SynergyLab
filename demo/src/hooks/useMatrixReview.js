import { useState } from 'react';

import { postMatrixApprove, postMatrixOverride } from '../api/apiClient.js';
import { approvalBlocker, overrideBlocker } from '../lib/selfAssessment.js';

// Manager/admin score override and approval log. The server checks the role
// again; `canReview` only decides what the form allows.
export function useMatrixReview({ userId, canReview, onScoresOverridden }) {
    const [targetId, setTargetId] = useState(userId ?? '');
    const [xScore, setXScore] = useState('');
    const [yScore, setYScore] = useState('');
    const [reason, setReason] = useState('');
    const [status, setStatus] = useState(null);
    const signedIn = Boolean(userId);

    // Another account (or nobody) must not see the last one's draft.
    const [ownerId, setOwnerId] = useState(userId);
    if (ownerId !== userId) {
        setOwnerId(userId);
        setTargetId(userId ?? '');
        setXScore('');
        setYScore('');
        setReason('');
        setStatus(null);
    }

    const submitOverride = async () => {
        const blocker = overrideBlocker({ canReview, signedIn, targetId, xScore, yScore, reason });
        if (blocker) {
            setStatus({ type: 'error', message: blocker });
            return;
        }
        setStatus(null);
        try {
            const scores = { xScore: Number(xScore), yScore: Number(yScore) };
            await postMatrixOverride({ userId: targetId, ...scores, reason: reason.trim() });
            onScoresOverridden(targetId, scores.xScore, scores.yScore);
            setStatus({ type: 'success', message: '보정 완료. 감사 로그가 기록되었습니다.' });
        } catch (err) {
            setStatus({ type: 'error', message: `보정 실패: ${err.message}` });
        }
    };

    const submitApproval = async () => {
        const blocker = approvalBlocker({ canReview, signedIn, targetId });
        if (blocker) {
            setStatus({ type: 'error', message: blocker });
            return;
        }
        setStatus(null);
        try {
            await postMatrixApprove({ userId: targetId, reason: reason.trim() || null });
            setStatus({ type: 'success', message: '승인 로그가 기록되었습니다.' });
        } catch (err) {
            setStatus({ type: 'error', message: `승인 실패: ${err.message}` });
        }
    };

    return {
        targetId,
        setTargetId,
        xScore,
        setXScore,
        yScore,
        setYScore,
        reason,
        setReason,
        status,
        submitOverride,
        submitApproval,
    };
}
