import {
    CartesianGrid, Cell, ReferenceArea, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Compass } from 'lucide-react';

import { MATRIX_DISPLAY_OPTIONS } from '../lib/dashboardModel.js';
import MatrixTooltip from './MatrixTooltip.jsx';

// Skill (X) by work style (Y) scatter plot with the display mode switch.
export default function MatrixPanel({
    people,
    selectedPersonId,
    displayMode,
    canUseAdvancedModes,
    onDisplayModeChange,
    onSelectPerson,
}) {
    return (
        <section className="flex-1 bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700 flex flex-col relative">
            <div className="absolute top-4 left-4 z-10 bg-slate-900/80 p-2 rounded backdrop-blur-sm">
                <h2 className="font-bold text-lg flex items-center gap-2">
                    <Compass className="w-5 h-5 text-indigo-400" /> Synergy Matrix
                </h2>
                <p className="text-xs text-slate-400">X축: 직무 역량 / Y축: 업무 성향</p>
                <div className="mt-2">
                    <p className="text-[11px] text-slate-400">
                        표시 모드: <span className="text-slate-200">{displayMode}</span>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                        {MATRIX_DISPLAY_OPTIONS
                            .filter((option) => canUseAdvancedModes || option.value === 'self_only')
                            .map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => onDisplayModeChange(option.value)}
                                    className={`px-2 py-1 rounded text-[11px] border ${displayMode === option.value
                                        ? 'bg-indigo-500/30 border-indigo-400 text-indigo-100'
                                        : 'bg-slate-800 border-slate-600 text-slate-300 hover:border-slate-400'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                    </div>
                    <p className="mt-1 text-[10px] text-slate-500">
                        요청 시 display mode/role 정보를 함께 전달합니다.
                    </p>
                    {!canUseAdvancedModes && (
                        <p className="text-[10px] text-slate-500">
                            manager/admin 계정에서만 mixed/manager 모드 사용 가능
                        </p>
                    )}
                </div>
            </div>

            <div className="flex-1 min-h-[500px]">
                <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                            type="number"
                            dataKey="x"
                            name="역량"
                            stroke="#94a3b8"
                            domain={[0, 100]}
                            tick={false}
                            tickLine={false}
                            label={{ value: 'Junior ──── Skill Level ──── Master', position: 'bottom', fill: '#94a3b8', offset: 0 }}
                        />
                        <YAxis
                            type="number"
                            dataKey="y"
                            name="성향"
                            stroke="#94a3b8"
                            domain={[0, 100]}
                            tick={false}
                            tickLine={false}
                            label={{ value: 'Guardian ──── Work Trait ──── Explorer', angle: -90, position: 'left', fill: '#94a3b8' }}
                        />
                        <Tooltip content={<MatrixTooltip />} cursor={{ strokeDasharray: '3 3' }} />

                        {/* Quadrant Backgrounds */}
                        <ReferenceArea x1={50} x2={100} y1={50} y2={100} fill="#6366f1" fillOpacity={0.1} stroke="none" />
                        <ReferenceArea x1={50} x2={100} y1={0} y2={50} fill="#10b981" fillOpacity={0.1} stroke="none" />
                        <ReferenceArea x1={0} x2={50} y1={50} y2={100} fill="#f59e0b" fillOpacity={0.05} stroke="none" />
                        <ReferenceArea x1={0} x2={50} y1={0} y2={50} fill="#64748b" fillOpacity={0.05} stroke="none" />

                        {/* Quadrant Labels */}
                        <ReferenceArea x1={80} x2={100} y1={90} y2={100} fill="transparent" stroke="none" label={{ value: "🚀 개척자 (Pioneer)", fill: "#818cf8", fontSize: 12, fontWeight: 'bold' }} />
                        <ReferenceArea x1={80} x2={100} y1={5} y2={15} fill="transparent" stroke="none" label={{ value: "🛡️ 전략가 (Strategist)", fill: "#34d399", fontSize: 12, fontWeight: 'bold' }} />
                        <ReferenceArea x1={5} x2={25} y1={90} y2={100} fill="transparent" stroke="none" label={{ value: "🌱 루키 (Rookie)", fill: "#fbbf24", fontSize: 12, fontWeight: 'bold' }} />
                        <ReferenceArea x1={5} x2={25} y1={5} y2={15} fill="transparent" stroke="none" label={{ value: "⚓ 수호자 (Anchor)", fill: "#94a3b8", fontSize: 12, fontWeight: 'bold' }} />

                        <Scatter name="Employees" data={people} fill="#8884d8" onClick={(e) => onSelectPerson(e.payload)}>
                            {people.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.role === 'Backend' ? '#6366f1' : entry.role === 'Frontend' ? '#ec4899' : '#10b981'}
                                    stroke={selectedPersonId === entry.id ? '#fff' : 'none'}
                                    strokeWidth={2}
                                    className="cursor-pointer transition-all duration-300 hover:opacity-80"
                                />
                            ))}
                        </Scatter>
                    </ScatterChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
}
