import { useMemo } from 'react';
import { Zap } from 'lucide-react';

import { DASHBOARD_QUADRANT_META, synergyScoreTone } from '../lib/dashboardModel.js';
import { TEAM_SYNERGY_METRIC_LABELS, computeTeamSynergy } from '../lib/teamSynergyMetrics.js';

// Synergy score, component metrics and quadrant counts for a team composition.
export default function TeamSynergySummary({ team }) {
    const teamSynergy = useMemo(() => computeTeamSynergy(team), [team]);
    // 팀 밸런스 표시값: 시너지 계산과 동일한 소스에서 파생해 표시 불일치를 방지
    const teamStats = {
        avgX: teamSynergy.avgX,
        avgY: Math.round(teamSynergy.avgY),
    };
    const synergyTone = synergyScoreTone(teamSynergy.scoreTotal);
    const quadrantCards = DASHBOARD_QUADRANT_META.map((item) => ({
        ...item,
        count: teamSynergy.quadrant?.[item.key] ?? 0,
    }));

    return (
        <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
            <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-400">평균 기술 역량</span>
                <span className={`font-bold ${teamStats.avgX > 70 ? 'text-emerald-400' : 'text-slate-200'}`}>{teamStats.avgX}점</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full mb-4">
                <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${teamStats.avgX}%` }}></div>
            </div>

            <div className="flex justify-between mb-2">
                <span className="text-sm text-slate-400">성향 밸런스</span>
                <span className="font-bold text-slate-200">
                    {teamStats.avgY < 40 ? "🛡️ 수비형" : teamStats.avgY > 60 ? "🚀 공격형" : "⚖️ 균형형"} ({teamStats.avgY})
                </span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full relative">
                <div className="absolute left-0 top-0 h-2 w-1/2 bg-gradient-to-r from-emerald-600 to-slate-600 rounded-l-full opacity-50"></div>
                <div className="absolute right-0 top-0 h-2 w-1/2 bg-gradient-to-l from-indigo-600 to-slate-600 rounded-r-full opacity-50"></div>
                <div
                    className="absolute top-[-4px] w-4 h-4 bg-white rounded-full shadow border-2 border-slate-900 transition-all duration-500"
                    style={{ left: `${teamStats.avgY}%` }}
                ></div>
            </div>

            <div className="mt-4 border-t border-slate-700/70 pt-4">
                <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-400">팀 시너지 점수</span>
                    <span className={`font-bold ${synergyTone}`}>{teamSynergy.scoreTotal}점</span>
                </div>
                <div className="w-full bg-slate-700 h-2 rounded-full mb-3">
                    <div
                        className={`h-2 rounded-full ${teamSynergy.scoreTotal >= 70 ? 'bg-emerald-500' : teamSynergy.scoreTotal >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${teamSynergy.scoreTotal}%` }}
                    ></div>
                </div>

                <div className="space-y-2 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                        <span>{TEAM_SYNERGY_METRIC_LABELS.balance_index}</span>
                        <span className="text-slate-200">{teamSynergy.balanceIndex}점</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${teamSynergy.balanceIndex}%` }}></div>
                    </div>

                    <div className="flex items-center justify-between">
                        <span>{TEAM_SYNERGY_METRIC_LABELS.role_diversity}</span>
                        <span className="text-slate-200">{teamSynergy.roleDiversity}점</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full">
                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${teamSynergy.roleDiversity}%` }}></div>
                    </div>

                    <div className="flex items-center justify-between">
                        <span>{TEAM_SYNERGY_METRIC_LABELS.psychological_safety_proxy}</span>
                        <span className="text-slate-200">{teamSynergy.psychSafety}점</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full">
                        <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${teamSynergy.psychSafety}%` }}></div>
                    </div>
                </div>
            </div>

            <div className="mt-4 border-t border-slate-700/70 pt-4">
                <p className="text-[11px] uppercase tracking-wide text-slate-500 mb-2">분면 분포</p>
                <div className="grid grid-cols-2 gap-2">
                    {quadrantCards.map((item) => (
                        <div key={item.key} className={`rounded border px-3 py-2 ${item.tone}`}>
                            <div className="flex items-center justify-between">
                                <span className="text-[11px]">{item.label}</span>
                                <span className="text-sm font-bold">{item.count}명</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Insight */}
            <div className="mt-4 p-3 bg-indigo-900/30 border border-indigo-500/30 rounded text-xs text-indigo-200 flex gap-2">
                <Zap className="w-4 h-4 shrink-0" />
                <p>{teamSynergy.insightSummary}</p>
            </div>

        </div>
    );
}
