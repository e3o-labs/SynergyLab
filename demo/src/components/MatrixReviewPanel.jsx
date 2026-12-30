// Manager/admin score override and approval log. `review` is the object
// returned by useMatrixReview.
export default function MatrixReviewPanel({ review }) {
    const { status } = review;

    return (
        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <h3 className="font-bold text-lg mb-2">관리자 보정/승인</h3>
            <p className="text-xs text-slate-400 mb-4">
                manager/admin 계정만 보정/승인이 가능합니다. 보정은 사유 필수입니다.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <label className="text-sm md:col-span-2">
                    대상 사용자 ID
                    <input
                        value={review.targetId}
                        onChange={(e) => review.setTargetId(e.target.value)}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                        placeholder="예: 9f73..."
                    />
                </label>
                <label className="text-sm">
                    X 점수
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={review.xScore}
                        onChange={(e) => review.setXScore(e.target.value)}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                        placeholder="0-100"
                    />
                </label>
                <label className="text-sm">
                    Y 점수
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={review.yScore}
                        onChange={(e) => review.setYScore(e.target.value)}
                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                        placeholder="0-100"
                    />
                </label>
            </div>
            <label className="text-sm block mt-3">
                보정/승인 사유 (보정 필수)
                <input
                    value={review.reason}
                    onChange={(e) => review.setReason(e.target.value)}
                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                    placeholder="예: 입력 오류 수정"
                />
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    onClick={review.submitOverride}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 rounded text-sm font-semibold"
                >
                    보정 적용
                </button>
                <button
                    onClick={review.submitApproval}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm font-semibold"
                >
                    승인 기록
                </button>
            </div>
            {status && (
                <p className={`mt-3 text-sm ${status.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {status.message}
                </p>
            )}
        </section>
    );
}
