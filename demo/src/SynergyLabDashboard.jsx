import React, { useState, useMemo, useEffect } from 'react';
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine, ReferenceArea, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { User, Users, Shield, Compass, Zap, Activity, Info, Plus, X, FlaskConical } from 'lucide-react';
import { postSurveyResponses, postSkills, getMatrix } from './api/apiClient.js';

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

const DEFAULT_STATS = {
    tech: 50,
    stability: 50,
    innovation: 50,
    comm: 50,
    docs: 50,
    speed: 50,
};

const normalizeUser = (row) => ({
    id: row.id ?? row.user_id,
    name: row.name ?? 'Unknown',
    role: row.role ?? 'Unknown',
    x: row.x ?? row.x_score ?? 0,
    y: row.y ?? row.y_score ?? 0,
    avatar: row.avatar ?? '👤',
    stats: row.stats ?? DEFAULT_STATS,
});

const SURVEY_QUESTIONS = [
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f01',
        text: '프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은?',
        left: '레퍼런스가 많고 검증된 버전 선호',
        right: '베타라도 혁신 기능이 있으면 도입',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f02',
        text: '반복 업무 처리 방식',
        left: '기존 절차 준수',
        right: '스크립트/툴로 자동화 선호',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f03',
        text: '주말 기술 학습 주제',
        left: '현재 업무 심화',
        right: '트렌드/신규 언어 탐색',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f04',
        text: '마감 임박 시 작은 버그 발견',
        left: '완벽 수정 후 출시',
        right: '핵심 동작 우선, 추후 핫픽스',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f05',
        text: '레거시 코드 접근',
        left: '최대한 유지/래핑',
        right: '리스크 감수 리팩토링 선호',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f06',
        text: '스펙이 모호할 때',
        left: '스펙 확정 후 개발',
        right: '빠르게 프로토타입 제작',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f07',
        text: '팀 그라운드 룰',
        left: '엄격 준수',
        right: '상황에 맞춰 유연 적용',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f08',
        text: '요구사항 급변',
        left: '일정 변경 요구',
        right: '변화 수용, 흥미 탐색',
    },
    {
        id: 'e1f4b9a2-8b0c-4c9e-9d9a-0f0c6a9b1f09',
        text: '회의 중 기발한 아이디어',
        left: '가능성/리소스 먼저 검토',
        right: '아이디어 확장에 집중',
    },
];

const DEFAULT_SURVEY_ID = '8c2a2d7e-6c8b-4f4a-9e68-3f3c0d2b7a10';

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
    const [viewMode, setViewMode] = useState('dashboard');
    const [people, setPeople] = useState(MOCK_DATA);
    const [selectedUser, setSelectedUser] = useState(null);
    const [team, setTeam] = useState([]);
    const [surveyId, setSurveyId] = useState(DEFAULT_SURVEY_ID);
    const [userId, setUserId] = useState('');
    const [surveyValues, setSurveyValues] = useState(
        SURVEY_QUESTIONS.reduce((acc, q) => ({ ...acc, [q.id]: 3 }), {})
    );
    const [surveyStatus, setSurveyStatus] = useState(null);
    const [skillItems, setSkillItems] = useState([
        { tag: 'React', proficiency: 7 },
        { tag: 'Node.js', proficiency: 6 },
        { tag: 'SQL', proficiency: 5 },
    ]);
    const [skillStatus, setSkillStatus] = useState(null);
    const [dataStatus, setDataStatus] = useState({ source: 'mock', error: null });

    useEffect(() => {
        let cancelled = false;
        const loadMatrix = async () => {
            try {
                const res = await getMatrix();
                const list = Array.isArray(res?.data) ? res.data : res;
                if (!Array.isArray(list) || list.length === 0) return;
                const mapped = list.map(normalizeUser);
                if (!cancelled) {
                    setPeople(mapped);
                    setDataStatus({ source: 'api', error: null });
                }
            } catch (err) {
                if (!cancelled) {
                    setDataStatus({ source: 'mock', error: err.message });
                }
            }
        };
        loadMatrix();
        return () => {
            cancelled = true;
        };
    }, []);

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

    const surveyScore = useMemo(() => {
        const sum = SURVEY_QUESTIONS.reduce((acc, q) => acc + Number(surveyValues[q.id] || 0), 0);
        const normalized = ((sum - 9) / 36) * 100;
        return Math.round(Math.min(100, Math.max(0, normalized)));
    }, [surveyValues]);

    const skillScore = useMemo(() => {
        if (skillItems.length === 0) return 0;
        const avg = skillItems.reduce((acc, cur) => acc + Number(cur.proficiency || 0), 0) / skillItems.length;
        const normalized = ((avg - 1) / 9) * 100;
        return Math.round(Math.min(100, Math.max(0, normalized)));
    }, [skillItems]);

    const handleSurveyChange = (questionId, value) => {
        setSurveyValues({ ...surveyValues, [questionId]: value });
    };

    const addSkillItem = () => {
        setSkillItems([...skillItems, { tag: '', proficiency: 5 }]);
    };

    const updateSkillItem = (index, next) => {
        setSkillItems(skillItems.map((item, i) => (i === index ? { ...item, ...next } : item)));
    };

    const removeSkillItem = (index) => {
        setSkillItems(skillItems.filter((_, i) => i !== index));
    };

    const submitSurvey = async () => {
        setSurveyStatus(null);
        if (!surveyId || !userId) {
            setSurveyStatus({ type: 'error', message: '설문 ID와 사용자 ID를 입력하세요.' });
            return;
        }
        const responses = SURVEY_QUESTIONS.map((q) => ({
            question_id: q.id,
            value: Number(surveyValues[q.id] || 0),
        }));
        const hasInvalid = responses.some((r) => r.value < 1 || r.value > 5);
        if (hasInvalid) {
            setSurveyStatus({ type: 'error', message: '모든 문항을 1~5 범위로 입력하세요.' });
            return;
        }
        try {
            await postSurveyResponses({ surveyId, userId, responses });
            setSurveyStatus({ type: 'success', message: `제출 완료. Y 점수 ${surveyScore}점` });
        } catch (err) {
            setSurveyStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

    const submitSkills = async () => {
        setSkillStatus(null);
        if (!userId) {
            setSkillStatus({ type: 'error', message: '사용자 ID를 입력하세요.' });
            return;
        }
        const trimmedItems = skillItems
            .map((item) => ({ ...item, tag: item.tag.trim() }))
            .filter((item) => item.tag.length > 0);
        if (trimmedItems.length < 3) {
            setSkillStatus({ type: 'error', message: '스킬 태그를 3개 이상 입력하세요.' });
            return;
        }
        const hasInvalid = trimmedItems.some((item) => item.proficiency < 1 || item.proficiency > 10);
        if (hasInvalid) {
            setSkillStatus({ type: 'error', message: '숙련도는 1~10 범위로 입력하세요.' });
            return;
        }
        try {
            await postSkills({ userId, source: 'self', items: trimmedItems });
            setSkillStatus({ type: 'success', message: `제출 완료. X 점수 ${skillScore}점` });
        } catch (err) {
            setSkillStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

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
                    {dataStatus.error && (
                        <p className="text-xs text-amber-400 mt-1">
                            API 미설정 또는 오류로 mock 데이터 표시 중입니다.
                        </p>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex gap-2 bg-slate-800 border border-slate-700 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('dashboard')}
                            className={`px-3 py-1 text-sm rounded ${viewMode === 'dashboard' ? 'bg-indigo-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            대시보드
                        </button>
                        <button
                            onClick={() => setViewMode('input')}
                            className={`px-3 py-1 text-sm rounded ${viewMode === 'input' ? 'bg-emerald-500 text-white' : 'text-slate-300 hover:text-white'}`}
                        >
                            입력
                        </button>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400">전체 인원</p>
                        <p className="font-bold text-xl">{people.length}명</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400">현재 팀 구성</p>
                        <p className="font-bold text-xl text-emerald-400">{team.length}명</p>
                    </div>
                </div>
            </header>

            {viewMode === 'dashboard' && (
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

                                <Scatter name="Employees" data={people} fill="#8884d8" onClick={(e) => setSelectedUser(e.payload)}>
                                    {people.map((entry, index) => (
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
            )}

            {viewMode === 'input' && (
                <main className="flex-1 flex flex-col gap-6">
                    <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                        <h2 className="font-bold text-lg mb-2 flex items-center gap-2">
                            <Users className="w-5 h-5 text-emerald-400" /> 입력 세션 설정
                        </h2>
                        <p className="text-xs text-slate-400 mb-4">
                            본 설문은 팀 시너지 분석을 위한 참고 지표입니다. 개인 평가 목적이 아닙니다.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <label className="text-sm">
                                설문 템플릿 ID
                                <input
                                    value={surveyId}
                                    onChange={(e) => setSurveyId(e.target.value)}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                    placeholder="예: 1e2b..."
                                />
                            </label>
                            <label className="text-sm">
                                사용자 ID
                                <input
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                    placeholder="예: 9f73..."
                                />
                            </label>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                        <h3 className="font-bold text-lg mb-4">성향 설문 (Y축)</h3>
                            <p className="text-xs text-slate-400 mb-2">진행률: {SURVEY_QUESTIONS.length}/{SURVEY_QUESTIONS.length}</p>
                            <div className="space-y-4">
                                {SURVEY_QUESTIONS.map((q, idx) => (
                                    <div key={q.id} className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                        <p className="text-sm font-semibold mb-2">{idx + 1}. {q.text}</p>
                                        <div className="flex items-center gap-3 text-xs text-slate-400">
                                            <span className="w-28">{q.left}</span>
                                            <input
                                                type="range"
                                                min="1"
                                                max="5"
                                                value={surveyValues[q.id]}
                                                onChange={(e) => handleSurveyChange(q.id, Number(e.target.value))}
                                                className="flex-1"
                                            />
                                            <span className="w-28 text-right">{q.right}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-slate-400">예상 Y 점수: {surveyScore}점</span>
                                <button
                                    onClick={submitSurvey}
                                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded text-sm font-semibold"
                                >
                                    설문 제출
                                </button>
                            </div>
                            {surveyStatus && (
                                <p className={`mt-3 text-sm ${surveyStatus.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {surveyStatus.message}
                                </p>
                            )}
                        </div>

                        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                            <h3 className="font-bold text-lg mb-4">스킬 입력 (X축)</h3>
                            <div className="space-y-3">
                                {skillItems.map((item, idx) => (
                                    <div key={`${item.tag}-${idx}`} className="flex items-center gap-2">
                                        <input
                                            value={item.tag}
                                            onChange={(e) => updateSkillItem(idx, { tag: e.target.value })}
                                            className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                            placeholder="예: React"
                                        />
                                        <input
                                            type="number"
                                            min="1"
                                            max="10"
                                            value={item.proficiency}
                                            onChange={(e) => updateSkillItem(idx, { proficiency: Number(e.target.value) })}
                                            className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                        />
                                        <button
                                            onClick={() => removeSkillItem(idx)}
                                            className="text-slate-400 hover:text-red-400"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={addSkillItem}
                                className="mt-3 text-sm text-indigo-300 hover:text-indigo-200"
                            >
                                + 스킬 추가
                            </button>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-slate-400">예상 X 점수: {skillScore}점</span>
                                <button
                                    onClick={submitSkills}
                                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 rounded text-sm font-semibold"
                                >
                                    스킬 제출
                                </button>
                            </div>
                            {skillStatus && (
                                <p className={`mt-3 text-sm ${skillStatus.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {skillStatus.message}
                                </p>
                            )}
                        </div>
                    </section>
                </main>
            )}
        </div>
    );
}
