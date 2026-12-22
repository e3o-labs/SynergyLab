import { FlaskConical, X } from 'lucide-react';

import { TEAM_STATUS_OPTIONS } from '../lib/adminConsoleModel.js';
import TeamSynergySummary from './TeamSynergySummary.jsx';

// Team composition sandbox. `simulator` is the object returned by
// useTeamSimulator; nothing reaches a real team until one of the save buttons.
export default function TeamSimulatorPanel({ simulator, teams, teamsLoading, canManageTeams }) {
    const { team, selectedTeamId, draft, loading, saving, status: notice } = simulator;

    return (
        <div className="bg-slate-800 rounded-xl p-5 shadow-lg border border-slate-700 flex-1 flex flex-col">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-200">
                <FlaskConical className="w-5 h-5 text-indigo-400" /> 간단 대시보드 팀 시뮬레이터
            </h2>
            <p className="text-xs text-slate-400 mb-4">
                대시보드는 현재 프로필을 빠르게 조합해 보는 화면입니다. 저장 전까지 실제 운영 팀 데이터는 변경되지 않습니다.
            </p>

            <div className="mb-4 rounded-lg border border-indigo-500/20 bg-indigo-950/20 p-3 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-slate-100">현재 조합 상태</p>
                        <p className="text-[11px] text-slate-400">{simulator.sourceMessage}</p>
                    </div>
                    <button
                        onClick={simulator.reset}
                        className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600"
                    >
                        조합 초기화
                    </button>
                </div>

                {canManageTeams ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-2 items-end">
                            <label className="text-xs">
                                운영 팀 불러오기
                                <select
                                    value={selectedTeamId}
                                    onChange={(e) => simulator.selectTeam(e.target.value)}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                >
                                    <option value="">운영 팀 선택</option>
                                    {teams.map((row) => (
                                        <option key={row.id} value={row.id}>
                                            {row.name} ({row.status})
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button
                                onClick={simulator.loadSelectedTeam}
                                disabled={!selectedTeamId || loading || teamsLoading}
                                className="h-10 px-3 rounded bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                            >
                                {loading ? '불러오는 중...' : '운영 팀 불러오기'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr_140px] gap-2 items-end">
                            <label className="text-xs">
                                운영 팀 이름
                                <input
                                    value={draft.name}
                                    onChange={(e) => simulator.updateDraft({ name: e.target.value })}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                    placeholder="예: Demo Tiger Team"
                                />
                            </label>
                            <label className="text-xs">
                                목적
                                <input
                                    value={draft.purpose}
                                    onChange={(e) => simulator.updateDraft({ purpose: e.target.value })}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                    placeholder="운영 팀 목적"
                                />
                            </label>
                            <label className="text-xs">
                                상태
                                <select
                                    value={draft.status}
                                    onChange={(e) => simulator.updateDraft({ status: e.target.value })}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                >
                                    {TEAM_STATUS_OPTIONS.map((status) => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => simulator.saveTeam({ createNew: true })}
                                disabled={saving || loading}
                                className="px-3 py-2 rounded bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                            >
                                {saving ? '저장 중...' : '새 운영 팀 저장'}
                            </button>
                            <button
                                onClick={() => simulator.saveTeam({ createNew: false })}
                                disabled={!selectedTeamId || saving || loading}
                                className="px-3 py-2 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                            >
                                선택 팀 업데이트
                            </button>
                        </div>

                        {teamsLoading && (
                            <p className="text-[11px] text-slate-500">운영 팀 목록을 불러오는 중입니다.</p>
                        )}
                    </>
                ) : (
                    <p className="text-[11px] text-slate-500">
                        일반 사용자 대시보드는 본인 결과 조회와 로컬 조합 보기만 제공합니다.
                    </p>
                )}

                {notice && (
                    <p className={`text-xs ${notice.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                        {notice.message}
                    </p>
                )}
            </div>

            <div className="flex-1 overflow-y-auto mb-4 bg-slate-900/50 rounded-lg p-2 border border-slate-700">
                {team.length === 0 ? (
                    <p className="text-center text-slate-500 text-sm py-8">조합된 인원이 없습니다. 구성원을 추가하거나 운영 팀을 불러오세요.</p>
                ) : (
                    <div className="space-y-2">
                        {team.map(member => (
                            <div key={member.id} className="flex justify-between items-center bg-slate-800 p-2 rounded border border-slate-700">
                                <div className="flex items-center gap-2">
                                    <span>{member.avatar}</span>
                                    <span className="font-bold text-sm">{member.name}</span>
                                    <span className="text-xs text-slate-400">({member.role})</span>
                                </div>
                                <button onClick={() => simulator.toggleMember(member)} className="text-slate-400 hover:text-red-400">
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <TeamSynergySummary team={team} />
        </div>
    );
}
