import { X } from 'lucide-react';

// Self-rated skills: tag and proficiency (1-10) per row.
export default function SkillForm({ assessment }) {
    const { skillItems, skillStatus: status } = assessment;

    return (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <h3 className="font-bold text-lg mb-4">스킬 입력</h3>
            <div className="space-y-3">
                {skillItems.map((item, idx) => (
                    <div key={`${item.tag}-${idx}`} className="flex items-center gap-2">
                        <input
                            value={item.tag}
                            onChange={(e) => assessment.updateSkillItem(idx, { tag: e.target.value })}
                            className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                            placeholder="예: React"
                        />
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={item.proficiency}
                            onChange={(e) => assessment.updateSkillItem(idx, { proficiency: Number(e.target.value) })}
                            className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                        />
                        <button
                            onClick={() => assessment.removeSkillItem(idx)}
                            className="text-slate-400 hover:text-red-400"
                        >
                            <X size={18} />
                        </button>
                    </div>
                ))}
            </div>
            <button
                onClick={assessment.addSkillItem}
                className="mt-3 text-sm text-indigo-300 hover:text-indigo-200"
            >
                + 스킬 추가
            </button>
            <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">응답 경향은 제출 후 검토용 카드에서 확인됩니다.</span>
                <button
                    onClick={assessment.submitSkills}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded text-sm font-semibold"
                >
                    스킬 제출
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
