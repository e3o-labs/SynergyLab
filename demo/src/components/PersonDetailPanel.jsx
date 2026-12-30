import {
    PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip,
} from 'recharts';
import { Info, Plus, User, X } from 'lucide-react';

import { buildRadarData } from '../lib/dashboardModel.js';

// Radar chart for the person picked on the matrix, or a hint when nobody is.
export default function PersonDetailPanel({ person, inTeam, onToggleTeam }) {
    const radarData = buildRadarData(person);

    return (
        <div className="bg-slate-800 rounded-xl p-5 shadow-lg border border-slate-700 min-h-[300px]">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-200">
                <User className="w-5 h-5" /> 구성원 상세 분석
            </h2>
            {person ? (
                <div className="animate-fade-in">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="text-4xl">{person.avatar}</div>
                            <div>
                                <h3 className="text-xl font-bold text-white">{person.name}</h3>
                                <span className="text-sm bg-indigo-900 text-indigo-200 px-2 py-1 rounded">{person.role}</span>
                            </div>
                            <button
                                onClick={() => onToggleTeam(person)}
                                className={`ml-auto px-3 py-1 rounded text-sm font-bold flex items-center gap-1 ${inTeam ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                            >
                                {inTeam ? <><X size={14} /> 제외</> : <><Plus size={14} /> 조합 추가</>}
                            </button>
                        </div>

                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                <PolarGrid stroke="#475569" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar name={person.name} dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.6} />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-500">
                    <Info size={40} className="mb-2 opacity-50" />
                    <p>좌측 그래프에서 인원을 선택하세요.</p>
                </div>
            )}
        </div>
    );
}
