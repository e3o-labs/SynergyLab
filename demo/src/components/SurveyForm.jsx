import { NEUTRAL_SURVEY_VALUE } from '../lib/traitSurveyQuestions.js';

// Work-style survey: one slider per question loaded from the database.
export default function SurveyForm({ assessment, signedIn }) {
    const {
        questions, questionsLoading: loading, questionsError: error, surveyValues: values, surveyStatus: status,
    } = assessment;

    return (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <h3 className="font-bold text-lg mb-4">성향 설문</h3>
            <p className="text-xs text-slate-400 mb-2">
                {loading
                    ? '문항 불러오는 중...'
                    : `진행률: ${questions.length}/${questions.length}`}
            </p>
            {error && (
                <p className="mb-2 text-xs text-red-400">문항 조회 실패: {error}</p>
            )}
            {!loading && !error && questions.length === 0 && (
                <p className="mb-2 text-xs text-slate-400">
                    {signedIn
                        ? '해당 설문 템플릿 ID로 활성 문항을 찾지 못했습니다.'
                        : '로그인 후 설문 문항이 표시됩니다.'}
                </p>
            )}
            <div className="space-y-4">
                {questions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                        <p className="text-sm font-semibold mb-2">{idx + 1}. {q.text}</p>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                            <span className="w-28">{q.left}</span>
                            <input
                                type="range"
                                min="1"
                                max="5"
                                value={values[q.id] ?? NEUTRAL_SURVEY_VALUE}
                                onChange={(e) => assessment.setAnswer(q.id, Number(e.target.value))}
                                className="flex-1"
                            />
                            <span className="w-28 text-right">{q.right}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">응답 경향은 제출 후 검토용 카드에서 확인됩니다.</span>
                <button
                    onClick={assessment.submitSurvey}
                    disabled={loading || questions.length === 0}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    설문 제출
                </button>
            </div>
            {status && (
                <p className={`mt-3 text-sm ${status.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {status.message}
                </p>
            )}
        </div>
    );
}
