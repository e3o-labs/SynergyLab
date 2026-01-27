import React, { useState, useMemo } from 'react';
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine, ReferenceArea, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { User, Users, Shield, Compass, Zap, Activity, Info, Plus, X, FlaskConical } from 'lucide-react';

// --- 1. Mock Data Generation (샘플 데이터) ---
// 실제 DB에서 가져올 데이터 구조입니다.
const MOCK_DATA = [
    { id: 1, name: "김철수", role: "Backend", x: 88, y: 75, avatar: "👨‍💻", stats: { tech: 90, stability: 50, innovation: 85, comm: 60, docs: 40, speed: 80 } },
    { id: 2, name: "이영희", role: "Frontend", x: 92, y: 30, avatar: "👩‍💻", stats: { tech: 95, stability: 90, innovation: 30, comm: 70, docs: 85, speed: 60 } },
    { id: 3, name: "박민수", role: "PM", x: 65, y: 50, avatar: "🧑‍💼", stats: { tech: 50, stability: 70, innovation: 60, comm: 95, docs: 90, speed: 50 } },
    { id: 4, name: "최지혜", role: "Designer", x: 75, y: 85, avatar: "👩‍🎨", stats: { tech: 70, stability: 30, innovation: 95, comm: 80, docs: 40, speed: 85 } },
    { id: 5, name: "정준호", role: "DevOps", x: 80, y: 20, avatar: "👷", stats: { tech: 85, stability: 95, innovation: 20, comm: 50, docs: 80, speed: 70 } },
    { id: 6, name: "강하늘", role: "Junior Dev", x: 30, y: 65, avatar: "🐣", stats: { tech: 40, stability: 40, innovation: 70, comm: 50, docs: 30, speed: 60 } },
    { id: 7, name: "송우주", role: "Backend", x: 45, y: 25, avatar: "🔭", stats: { tech: 50, stability: 60, innovation: 30, comm: 40, docs: 60, speed: 40 } },
    { id: 8, name: "한미래", role: "CTO", x: 98, y: 60, avatar: "🚀", stats: { tech: 99, stability: 80, innovation: 90, comm: 90, docs: 70, speed: 90 } },
];

// --- 2. Helper Components ---

// 툴팁 컴포넌트
const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-slate-800 border border-slate-600 p-3 rounded shadow-xl text-white">
                <p className="font-bold flex items-center gap-2 text-lg">{data.avatar} {data.name}</p>
                <p className="text-sm text-slate-300">{data.role}</p>
                <div className="mt-2 text-xs grid grid-cols-2 gap-x-4">
                    <span className="text-indigo-400">직무 역량(X): {data.x}</span>
                    <span className="text-emerald-400">성향 지수(Y): {data.y}</span>
                </div>
            </div>
        );
    }
    return null;
};

// 메인 앱 컴포넌트
export default function SynergyLabDashboard() {
    const [selectedUser, setSelectedUser] = useState(null);
    const [team, setTeam] = useState([]);

    // 팀에 멤버 추가/제거
    const toggleTeamMember = (user) => {
        if (team.find(m => m.id === user.id)) {
            setTeam(team.filter(m => m.id !== user.id));
        } else {
            setTeam([...team, user]);
        }
    };

    // 팀 밸런스 계산
    const teamStats = useMemo(() => {
        if (team.length === 0) return { avgX: 0, avgY: 0, count: 0 };
        const sumX = team.reduce((acc, cur) => acc + cur.x, 0);
        const sumY = team.reduce((acc, cur) => acc + cur.y, 0);
        return {
            avgX: Math.round(sumX / team.length),
            avgY: Math.round(sumY / team.length),
            count: team.length
        };
    }, [team]);

    // 레이더 차트 데이터 변환
    const radarData = selectedUser ? [
        { subject: '기술력', A: selectedUser.stats.tech, fullMark: 100 },
        { subject: '속도', A: selectedUser.stats.speed, fullMark: 100 },
        { subject: '소통', A: selectedUser.stats.comm, fullMark: 100 },
        { subject: '문서화', A: selectedUser.stats.docs, fullMark: 100 },
        { subject: '안정성', A: selectedUser.stats.stability, fullMark: 100 },
        { subject: '혁신성', A: selectedUser.stats.innovation, fullMark: 100 },
    ] : [];

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-6 overflow-hidden flex flex-col">
            {/* Header */}
            <header className="mb-6 flex justify-between items-center border-b border-slate-700 pb-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-indigo-400">
                        <FlaskConical className="w-7 h-7" /> Synergy Lab
                    </h1>
                    <p className="text-slate-400 text-sm">Team Alchemy 기반 조직 역량 분석 솔루션 v1.0</p>
                </div>
                <div className="flex gap-4">
                    <div className="text-right">
                        <p className="text-xs text-slate-400">전체 인원</p>
                        <p className="font-bold text-xl">{MOCK_DATA.length}명</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400">현재 팀 구성</p>
                        <p className="font-bold text-xl text-emerald-400">{team.length}명</p>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex gap-6 h-full">

                {/* Left: The Synergy Matrix (Scatter Plot) */}
                <section className="flex-1 bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700 flex flex-col relative">
                    <div className="absolute top-4 left-4 z-10 bg-slate-900/80 p-2 rounded backdrop-blur-sm">
                        <h2 className="font-bold text-lg flex items-center gap-2">
                            <Compass className="w-5 h-5 text-indigo-400" /> Synergy Matrix
                        </h2>
                        <p className="text-xs text-slate-400">X축: 직무 역량 / Y축: 업무 성향</p>
                    </div>

                    <div className="flex-1 min-h-[500px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis type="number" dataKey="x" name="역량" unit="점" stroke="#94a3b8" domain={[0, 100]} label={{ value: 'Junior ──── Skill Level ──── Master', position: 'bottom', fill: '#94a3b8', offset: 0 }} />
                                <YAxis type="number" dataKey="y" name="성향" unit="점" stroke="#94a3b8" domain={[0, 100]} label={{ value: 'Guardian ──── Work Trait ──── Explorer', angle: -90, position: 'left', fill: '#94a3b8' }} />
                                <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />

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

                                <Scatter name="Employees" data={MOCK_DATA} fill="#8884d8" onClick={(e) => setSelectedUser(e.payload)}>
                                    {MOCK_DATA.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.role === 'Backend' ? '#6366f1' : entry.role === 'Frontend' ? '#ec4899' : '#10b981'}
                                            stroke={selectedUser?.id === entry.id ? '#fff' : 'none'}
                                            strokeWidth={2}
                                            className="cursor-pointer transition-all duration-300 hover:opacity-80"
                                        />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </section>

                {/* Right: Detail Panel & Team Builder */}
                <aside className="w-1/3 flex flex-col gap-6">

                    {/* 1. Selected User Detail (Radar Chart) */}
                    <div className="bg-slate-800 rounded-xl p-5 shadow-lg border border-slate-700 min-h-[300px]">
                        <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-200">
                            <User className="w-5 h-5" /> 구성원 상세 분석
                        </h2>
                        {selectedUser ? (
                            <div className="animate-fade-in">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="text-4xl">{selectedUser.avatar}</div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">{selectedUser.name}</h3>
                                        <span className="text-sm bg-indigo-900 text-indigo-200 px-2 py-1 rounded">{selectedUser.role}</span>
                                    </div>
                                    <button
                                        onClick={() => toggleTeamMember(selectedUser)}
                                        className={`ml-auto px-3 py-1 rounded text-sm font-bold flex items-center gap-1 ${team.find(m => m.id === selectedUser.id) ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                                    >
                                        {team.find(m => m.id === selectedUser.id) ? <><X size={14} /> 제외</> : <><Plus size={14} /> 팀 추가</>}
                                    </button>
                                </div>

                                <div className="h-[200px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                            <PolarGrid stroke="#475569" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                            <Radar name={selectedUser.name} dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.6} />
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

                    {/* 2. Team Builder Simulator */}
                    <div className="bg-slate-800 rounded-xl p-5 shadow-lg border border-slate-700 flex-1 flex flex-col">
                        <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-200">
                            <FlaskConical className="w-5 h-5 text-indigo-400" /> 팀 시뮬레이터 (Alchemy Pot)
                        </h2>

                        <div className="flex-1 overflow-y-auto mb-4 bg-slate-900/50 rounded-lg p-2 border border-slate-700">
                            {team.length === 0 ? (
                                <p className="text-center text-slate-500 text-sm py-8">팀원이 없습니다. 구성원을 추가해보세요.</p>
                            ) : (
                                <div className="space-y-2">
                                    {team.map(member => (
                                        <div key={member.id} className="flex justify-between items-center bg-slate-800 p-2 rounded border border-slate-700">
                                            <div className="flex items-center gap-2">
                                                <span>{member.avatar}</span>
                                                <span className="font-bold text-sm">{member.name}</span>
                                                <span className="text-xs text-slate-400">({member.role})</span>
                                            </div>
                                            <button onClick={() => toggleTeamMember(member)} className="text-slate-400 hover:text-red-400">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Team Stats Summary */}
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

                            {/* AI Insight */}
                            <div className="mt-4 p-3 bg-indigo-900/30 border border-indigo-500/30 rounded text-xs text-indigo-200 flex gap-2">
                                <Zap className="w-4 h-4 shrink-0" />
                                <p>
                                    {team.length === 0 ? "팀을 구성하면 AI 분석이 제공됩니다." :
                                        teamStats.avgY > 70 ? "경고: 진취 성향이 매우 높습니다. 마감 준수와 안정성 확보를 위해 '전략가(Guardian)' 유형을 1명 이상 추가하세요." :
                                            teamStats.avgY < 30 ? "안정적인 운영에 최적화된 팀입니다. 혁신적인 시도가 필요하다면 '개척자(Pioneer)' 유형을 추가하세요." :
                                                "매우 균형 잡힌 팀입니다. 신규 프로젝트와 유지보수 모두 적합합니다."}
                                </p>
                            </div>

                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
}