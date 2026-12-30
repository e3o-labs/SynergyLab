import { useMemo } from 'react';

import { buildSurveyButterflyData, formatDateTime } from '../lib/dashboardModel.js';
import ButterflyTraitRow from './ButterflyTraitRow.jsx';

// What was last submitted, shown as a preview for review and never as a verdict.
export default function SubmittedTrendPanel({ questions, survey, skills }) {
    const butterflyData = useMemo(
        () => buildSurveyButterflyData(questions, survey?.values),
        [questions, survey]
    );
    if (!survey && !skills) return null;

    return (
        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex flex-col gap-2 mb-4">
                <h3 className="font-bold text-lg text-slate-100">제출 완료 응답 경향</h3>
                <p className="text-xs text-slate-400">
                    아래 값은 현재 입력값이 아니라 마지막으로 제출된 검토용 preview입니다. 운영 점수나 적합도 판정이 아니며, 왼쪽/오른쪽은 서로 다른 성향 방향일 뿐 좋고 나쁨을 뜻하지 않습니다.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-emerald-200/80">Y Response Trend</p>
                    <p className="mt-2 text-2xl font-bold text-emerald-300">
                        {survey ? `${survey.score}/100` : '미제출'}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        {survey ? `설문 제출: ${formatDateTime(survey.submittedAt)}` : '설문 제출 후 표시'}
                    </p>
                </div>
                <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-indigo-200/80">X Skill Preview</p>
                    <p className="mt-2 text-2xl font-bold text-indigo-300">
                        {skills ? `${skills.score}/100` : '미제출'}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        {skills ? `스킬 제출: ${formatDateTime(skills.submittedAt)}` : '스킬 제출 후 표시'}
                    </p>
                </div>
            </div>

            {butterflyData.length > 0 && (
                <div className="space-y-3">
                    {butterflyData.map((item) => (
                        <ButterflyTraitRow key={item.key} item={item} />
                    ))}
                </div>
            )}

            {skills?.items?.length > 0 && (
                <div className="mt-5 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
                    <p className="text-sm font-semibold text-slate-100">제출된 스킬</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {skills.items.map((item) => (
                            <span
                                key={`${item.tag}-${item.proficiency}`}
                                className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-100"
                            >
                                {item.tag} · {item.proficiency}/10
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
