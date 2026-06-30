import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
    ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ReferenceLine, ReferenceArea, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import {
    User,
    Users,
    Shield,
    Compass,
    Zap,
    Activity,
    Info,
    Plus,
    X,
    FlaskConical,
    Settings2,
    RefreshCcw,
    ClipboardList,
    Link2,
    Copy,
} from 'lucide-react';
import {
    postSurveyResponses,
    postSkills,
    getMatrix,
    normalizeMatrixDisplayMode,
    getMatrixScore,
    upsertMatrixScores,
    getProfile,
    postMatrixOverride,
    postMatrixApprove,
    getProfiles,
    updateProfile,
    getTeams,
    createTeam,
    updateTeam,
    getTeamMembers,
    upsertTeamMember,
    deactivateTeamMember,
    getTeamSynergyReport,
    recomputeTeamSynergyReport,
    getTeamSynergyHistory,
    getAdminAuditLogs,
    getPreUsers,
    createPreUser,
    mapPreUserToAccount,
    getPreUserMappingHistory,
    issuePublicIntakeInvite,
    revokePublicIntakeInvite,
    getPreUserPublicIntakeSummary,
    getPreUserPublicSubmissionDetail,
    buildPublicIntakeUrl,
} from './api/apiClient.js';
import { supabase } from './api/supabaseClient.js';
import {
    AXIS_LEVELS,
    FDE_ROLE_DEFINITIONS,
    buildFdeRoleAdvisory,
} from './lib/fdeRoleAdvisory.js';

// --- 1. Data Shape ---
// 실제 DB에서 가져올 데이터 구조입니다.

const DEFAULT_STATS = {
    tech: 50,
    stability: 50,
    innovation: 50,
    comm: 50,
    docs: 50,
    speed: 50,
};

const clampPercent = (value) => {
    if (Number.isNaN(value) || value === null || value === undefined) return 0;
    return Math.max(0, Math.min(100, Math.round(value)));
};

const buildStatsFromScores = (xScore, yScore) => {
    const x = clampPercent(Number(xScore ?? 0));
    const y = clampPercent(Number(yScore ?? 0));
    const traitBalance = clampPercent(100 - Math.abs(y - 50) * 2);
    return {
        tech: x,
        speed: clampPercent(x * 0.85 + y * 0.15),
        comm: traitBalance,
        docs: clampPercent(x * 0.6 + (100 - y) * 0.4),
        stability: clampPercent((100 - y) * 0.7 + x * 0.3),
        innovation: clampPercent(y * 0.7 + x * 0.3),
    };
};

const normalizeUser = (row) => {
    const x = row.x ?? row.x_score ?? 0;
    const y = row.y ?? row.y_score ?? 0;
    const baseStats = buildStatsFromScores(x, y);
    return {
        id: row.id ?? row.user_id,
        name: row.name ?? row.profiles?.name ?? 'Unknown',
        role: row.role ?? row.profiles?.role ?? 'Unknown',
        x,
        y,
        avatar: row.avatar ?? '👤',
        stats: row.stats ? { ...baseStats, ...row.stats } : baseStats,
    };
};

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
const USER_STATUS_OPTIONS = ['active', 'inactive', 'leave'];
const APP_ROLE_OPTIONS = ['user', 'registrar', 'manager', 'admin'];
const TEAM_STATUS_OPTIONS = ['active', 'inactive', 'archived'];
const PRE_USER_STATUS_OPTIONS = ['draft', 'staged'];
const PUBLIC_INTAKE_STATUS_LABELS = {
    issued: '발급됨',
    opened: '열람됨',
    submitted: '제출완료',
    expired: '만료',
    revoked: '회수됨',
};
const MATRIX_DISPLAY_OPTIONS = [
    { value: 'self_only', label: 'Self only' },
    { value: 'weighted_mix', label: 'Weighted mix' },
    { value: 'manager_only', label: 'Manager only' },
];
const TEAM_SYNERGY_WARNING_METRIC_LABELS = {
    score_total: '총점',
    balance_index: '분면 균형',
    role_diversity: '역할 다양성',
    psychological_safety_proxy: '심리적 안전',
    avg_y: '평균 성향(Y)',
};
const TEAM_SYNERGY_WARNING_SEVERITY_LABELS = {
    high: '높음',
    medium: '중간',
};
const TEAM_SYNERGY_FEEDBACK_CATEGORIES = [
    { value: 'threshold_adjustment', label: '임계값 조정 필요' },
    { value: 'message_clarity', label: '문구 개선 필요' },
    { value: 'false_positive', label: '경고 과탐지' },
    { value: 'false_negative', label: '경고 미탐지' },
    { value: 'good_signal', label: '경고 품질 양호' },
];
const TEAM_SYNERGY_FEEDBACK_LOG_STORAGE_KEY = 'synergylab.team_synergy_feedback_log.v1';
const TEAM_SYNERGY_TUNING_LOOKBACK_COUNT = 30;
const TEAM_SYNERGY_TUNING_MIN_SAMPLES = 8;
const DASHBOARD_TEAM_DRAFT_DEFAULT = { name: '', purpose: '', status: 'active' };
const DASHBOARD_TEAM_SOURCE_DEFAULT = { kind: 'simulation', teamId: '', teamName: '' };
const FDE_PROJECT_AXIS_LABELS = {
    requirementVolatility: '요구사항 변동성',
    customerTouchFrequency: '고객/현업 접점',
    operationalSensitivity: '운영 안정성 민감도',
    technicalComplexity: '기술 복잡도',
    aiAutomationPotential: 'AI/자동화 개입 여지',
    deliveryPressure: '일정 압박도',
};
const FDE_PROJECT_AXIS_HELPERS = {
    requirementVolatility: '정책/현업 요청 변경과 범위 재정의 빈도',
    customerTouchFrequency: '고객 또는 현업과 직접 확인해야 하는 빈도',
    operationalSensitivity: '장애/배포 실패가 신뢰와 운영 비용에 미치는 영향',
    technicalComplexity: '연동, 성능, 구조 설계, 복잡 로직 난이도',
    aiAutomationPotential: '반복 조정, 분석, 운영 workflow 자동화 가능성',
    deliveryPressure: '단기 납기, 빠른 현장 대응, 검증 시간 압박',
};
const FDE_PROJECT_AXIS_DEFAULTS = {
    requirementVolatility: 'Medium',
    customerTouchFrequency: 'Medium',
    operationalSensitivity: 'Medium',
    technicalComplexity: 'Medium',
    aiAutomationPotential: 'Medium',
    deliveryPressure: 'Medium',
};
const DASHBOARD_QUADRANT_META = [
    { key: 'q1', label: '개척자', tone: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-100' },
    { key: 'q2', label: '루키', tone: 'border-amber-500/40 bg-amber-500/10 text-amber-100' },
    { key: 'q3', label: '수호자', tone: 'border-slate-500/40 bg-slate-500/10 text-slate-100' },
    { key: 'q4', label: '전략가', tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100' },
];

const formatMetricValue = (value) => {
    if (value === null || value === undefined) return '-';
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return String(value);
    return Number.isInteger(numeric) ? `${numeric}` : numeric.toFixed(2);
};

const formatDateTime = (value) => {
    if (!value) return '-';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ko-KR');
};

const getWarningMetricValue = (report, metricKey) => {
    if (!report || !metricKey) return null;
    const scoreValue = report?.score?.[metricKey];
    if (scoreValue !== undefined && scoreValue !== null) {
        return scoreValue;
    }
    const statValue = report?.stats?.[metricKey];
    if (statValue !== undefined && statValue !== null) {
        return statValue;
    }
    return null;
};

const buildSurveyButterflyData = (surveyValues) => {
    if (!surveyValues) return [];
    return SURVEY_QUESTIONS.map((question, index) => {
        const selectedValue = Number(surveyValues?.[question.id] ?? 3);
        const leftValue = selectedValue < 3 ? (3 - selectedValue) * 50 : 0;
        const rightValue = selectedValue > 3 ? (selectedValue - 3) * 50 : 0;
        const tendencyLabel = selectedValue === 3
            ? '중립'
            : selectedValue < 3
                ? `${question.left} 쪽`
                : `${question.right} 쪽`;

        return {
            key: question.id,
            title: `${index + 1}. ${question.text}`,
            leftLabel: question.left,
            rightLabel: question.right,
            leftValue,
            rightValue,
            leftTone: 'bg-gradient-to-l from-sky-500 to-cyan-400',
            rightTone: 'bg-gradient-to-r from-fuchsia-500 to-violet-400',
            helper: `선택값 ${selectedValue}/5 · 현재 방향: ${tendencyLabel}`,
        };
    });
};

const ButterflyTraitRow = ({ item }) => {
    const leftValue = Math.max(0, Math.min(100, Number(item?.leftValue ?? 0)));
    const rightValue = Math.max(0, Math.min(100, Number(item?.rightValue ?? 0)));

    return (
        <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3">
            {item.title && (
                <p className="mb-3 text-sm font-semibold text-slate-100">{item.title}</p>
            )}
            <div className="flex items-center justify-between gap-3 text-xs">
                <div>
                    <p className="text-sky-200">{item.leftLabel}</p>
                    <p className="mt-1 text-lg font-semibold text-white">{formatMetricValue(leftValue)}</p>
                </div>
                <div className="text-right">
                    <p className="text-amber-200">{item.rightLabel}</p>
                    <p className="mt-1 text-lg font-semibold text-white">{formatMetricValue(rightValue)}</p>
                </div>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="h-3 rounded-full bg-slate-950 overflow-hidden flex justify-end">
                    <div
                        className={`h-full rounded-full ${item.leftTone}`}
                        style={{ width: `${leftValue}%` }}
                    />
                </div>
                <div className="flex flex-col items-center gap-1">
                    <div className="h-3 w-px bg-slate-500" />
                    <div className="rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] text-slate-400">
                        Neutral
                    </div>
                    <div className="h-3 w-px bg-slate-500" />
                </div>
                <div className="h-3 rounded-full bg-slate-950 overflow-hidden">
                    <div
                        className={`h-full rounded-full ${item.rightTone}`}
                        style={{ width: `${rightValue}%` }}
                    />
                </div>
            </div>

            <p className="mt-3 text-[11px] leading-5 text-slate-500">{item.helper}</p>
        </div>
    );
};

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
    const [people, setPeople] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [team, setTeam] = useState([]);
    const [dashboardTeamStatus, setDashboardTeamStatus] = useState(null);
    const [dashboardTeamLoading, setDashboardTeamLoading] = useState(false);
    const [dashboardTeamSaving, setDashboardTeamSaving] = useState(false);
    const [dashboardTeamSelectionId, setDashboardTeamSelectionId] = useState('');
    const [dashboardTeamDraft, setDashboardTeamDraft] = useState({ ...DASHBOARD_TEAM_DRAFT_DEFAULT });
    const [dashboardTeamSource, setDashboardTeamSource] = useState({ ...DASHBOARD_TEAM_SOURCE_DEFAULT });
    const [surveyId, setSurveyId] = useState(DEFAULT_SURVEY_ID);
    const [userId, setUserId] = useState('');
    const [surveyValues, setSurveyValues] = useState(
        SURVEY_QUESTIONS.reduce((acc, q) => ({ ...acc, [q.id]: 3 }), {})
    );
    const [surveyStatus, setSurveyStatus] = useState(null);
    const [submittedSurveyResult, setSubmittedSurveyResult] = useState(null);
    const [skillItems, setSkillItems] = useState([
        { tag: 'React', proficiency: 7 },
        { tag: 'Node.js', proficiency: 6 },
        { tag: 'SQL', proficiency: 5 },
    ]);
    const [skillStatus, setSkillStatus] = useState(null);
    const [submittedSkillResult, setSubmittedSkillResult] = useState(null);
    const [adminTargetId, setAdminTargetId] = useState('');
    const [adminXScore, setAdminXScore] = useState('');
    const [adminYScore, setAdminYScore] = useState('');
    const [adminReason, setAdminReason] = useState('');
    const [adminStatus, setAdminStatus] = useState(null);
    const [dataStatus, setDataStatus] = useState({ error: null, loading: false });
    const [authEmail, setAuthEmail] = useState('');
    const [authPassword, setAuthPassword] = useState('');
    const [authUser, setAuthUser] = useState(null);
    const [authRole, setAuthRole] = useState(null);
    const [matrixDisplayMode, setMatrixDisplayMode] = useState('self_only');
    const [authStatus, setAuthStatus] = useState(null);
    const [adminUsers, setAdminUsers] = useState([]);
    const [adminUsersLoading, setAdminUsersLoading] = useState(false);
    const [adminUsersError, setAdminUsersError] = useState(null);
    const [adminUserQuery, setAdminUserQuery] = useState('');
    const [adminUserSaving, setAdminUserSaving] = useState(false);
    const [adminUserDeactivating, setAdminUserDeactivating] = useState(false);
    const [adminSelectedUserId, setAdminSelectedUserId] = useState('');
    const [adminUserDraft, setAdminUserDraft] = useState({
        name: '',
        role: '',
        team: '',
        job_family: '',
        level: '',
        status: 'active',
        app_role: 'user',
    });
    const [adminUserStatus, setAdminUserStatus] = useState(null);
    const [adminTeams, setAdminTeams] = useState([]);
    const [adminTeamsLoading, setAdminTeamsLoading] = useState(false);
    const [adminTeamsError, setAdminTeamsError] = useState(null);
    const adminTeamsInitialLoadRequested = useRef(false);
    const loadAdminTeamsRef = useRef(null);
    const [adminTeamQuery, setAdminTeamQuery] = useState('');
    const [adminTeamCreating, setAdminTeamCreating] = useState(false);
    const [adminTeamSaving, setAdminTeamSaving] = useState(false);
    const [adminTeamStatus, setAdminTeamStatus] = useState(null);
    const [adminSelectedTeamId, setAdminSelectedTeamId] = useState('');
    const [adminTeamDraft, setAdminTeamDraft] = useState({ name: '', purpose: '', status: 'active' });
    const [adminTeamMemberUserId, setAdminTeamMemberUserId] = useState('');
    const [adminTeamMemberRole, setAdminTeamMemberRole] = useState('member');
    const [adminTeamMembers, setAdminTeamMembers] = useState([]);
    const [adminTeamMembersLoading, setAdminTeamMembersLoading] = useState(false);
    const [adminTeamMembersError, setAdminTeamMembersError] = useState(null);
    const [adminTeamMemberSubmitting, setAdminTeamMemberSubmitting] = useState(false);
    const [adminTeamMemberRemovingId, setAdminTeamMemberRemovingId] = useState('');
    const [adminTeamSynergyReport, setAdminTeamSynergyReport] = useState(null);
    const [adminTeamSynergyHistory, setAdminTeamSynergyHistory] = useState([]);
    const [adminTeamSynergyLoading, setAdminTeamSynergyLoading] = useState(false);
    const [adminTeamSynergyError, setAdminTeamSynergyError] = useState(null);
    const [adminTeamSynergyReason, setAdminTeamSynergyReason] = useState('');
    const [adminTeamSynergyFeedbackCategory, setAdminTeamSynergyFeedbackCategory] = useState('threshold_adjustment');
    const [adminTeamSynergyFeedbackNote, setAdminTeamSynergyFeedbackNote] = useState('');
    const [adminTeamSynergyFeedbackLog, setAdminTeamSynergyFeedbackLog] = useState([]);
    const [adminTeamSynergyRecomputing, setAdminTeamSynergyRecomputing] = useState(false);
    const [adminTeamSynergyStatus, setAdminTeamSynergyStatus] = useState(null);
    const [adminFdeAxes, setAdminFdeAxes] = useState({ ...FDE_PROJECT_AXIS_DEFAULTS });
    const [adminAuditLogs, setAdminAuditLogs] = useState([]);
    const [adminAuditLoading, setAdminAuditLoading] = useState(false);
    const [adminAuditError, setAdminAuditError] = useState(null);
    const [adminAuditQuery, setAdminAuditQuery] = useState('');
    const [adminPreUsers, setAdminPreUsers] = useState([]);
    const [adminPreUsersLoading, setAdminPreUsersLoading] = useState(false);
    const [adminPreUsersError, setAdminPreUsersError] = useState(null);
    const [adminPreUserQuery, setAdminPreUserQuery] = useState('');
    const [adminSelectedPreUserId, setAdminSelectedPreUserId] = useState('');
    const [adminPreUserDraft, setAdminPreUserDraft] = useState({
        display_name: '',
        email: '',
        phone: '',
        external_ref: '',
        organization: '',
        status: 'staged',
    });
    const [adminPreUserCreating, setAdminPreUserCreating] = useState(false);
    const [adminPreUserMapTargetUserId, setAdminPreUserMapTargetUserId] = useState('');
    const [adminPreUserMapReason, setAdminPreUserMapReason] = useState('');
    const [adminPreUserMapping, setAdminPreUserMapping] = useState(false);
    const [adminPreUserHistory, setAdminPreUserHistory] = useState([]);
    const [adminPreUserHistoryLoading, setAdminPreUserHistoryLoading] = useState(false);
    const [adminPreUserHistoryError, setAdminPreUserHistoryError] = useState(null);
    const [adminPreUserPublicIntakeSummary, setAdminPreUserPublicIntakeSummary] = useState(null);
    const [adminPreUserPublicIntakeLoading, setAdminPreUserPublicIntakeLoading] = useState(false);
    const [adminPreUserPublicIntakeError, setAdminPreUserPublicIntakeError] = useState(null);
    const [adminPreUserPublicSubmissionDetail, setAdminPreUserPublicSubmissionDetail] = useState(null);
    const [adminPreUserPublicSubmissionLoading, setAdminPreUserPublicSubmissionLoading] = useState(false);
    const [adminPreUserPublicSubmissionError, setAdminPreUserPublicSubmissionError] = useState(null);
    const [adminPreUserInviteExpiresHours, setAdminPreUserInviteExpiresHours] = useState('168');
    const [adminPreUserInviteMaxSubmissionCount, setAdminPreUserInviteMaxSubmissionCount] = useState('1');
    const [adminPreUserInviteIssuing, setAdminPreUserInviteIssuing] = useState(false);
    const [adminPreUserInviteRevoking, setAdminPreUserInviteRevoking] = useState(false);
    const [adminPreUserIssuedInvite, setAdminPreUserIssuedInvite] = useState(null);
    const [adminPreUserStatus, setAdminPreUserStatus] = useState(null);
    const hasSupabaseUrl = Boolean(import.meta.env.VITE_SUPABASE_URL);
    const hasSupabaseAnon = Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY);
    const isConfigured = hasSupabaseUrl && hasSupabaseAnon;

    useEffect(() => {
        if (!supabase) return () => {};
        let active = true;
        const syncSession = async () => {
            const { data } = await supabase.auth.getSession();
            if (!active) return;
            const session = data?.session ?? null;
            setAuthUser(session?.user ?? null);
            if (session?.user?.id) {
                setUserId(session.user.id);
                setAdminTargetId(session.user.id);
            }
        };
        syncSession();
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
            setAuthUser(session?.user ?? null);
            if (session?.user?.id) {
                setUserId(session.user.id);
                setAdminTargetId(session.user.id);
            }
        });
        return () => {
            active = false;
            data?.subscription?.unsubscribe();
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        const loadRole = async () => {
            if (!authUser?.id) {
                setAuthRole(null);
                return;
            }
            try {
                const profile = await getProfile(authUser.id);
                if (!cancelled) {
                    setAuthRole(profile?.app_role ?? 'user');
                }
            } catch {
                if (!cancelled) {
                    setAuthRole('user');
                }
            }
        };
        loadRole();
        return () => {
            cancelled = true;
        };
    }, [authUser?.id]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const raw = window.localStorage.getItem(TEAM_SYNERGY_FEEDBACK_LOG_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                setAdminTeamSynergyFeedbackLog(parsed.slice(0, 100));
            }
        } catch {
            setAdminTeamSynergyFeedbackLog([]);
        }
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            const normalized = Array.isArray(adminTeamSynergyFeedbackLog)
                ? adminTeamSynergyFeedbackLog.slice(0, 100)
                : [];
            window.localStorage.setItem(
                TEAM_SYNERGY_FEEDBACK_LOG_STORAGE_KEY,
                JSON.stringify(normalized)
            );
        } catch {
            // Ignore localStorage write failures (private mode/quota).
        }
    }, [adminTeamSynergyFeedbackLog]);

    const canUseAdminActions = authRole === 'manager' || authRole === 'admin';
    const canUseAdvancedDisplayMode = authRole === 'manager' || authRole === 'admin';
    const isAdmin = authRole === 'admin';
    const dashboardCanManageTeams = isAdmin;
    const effectiveMatrixDisplayMode = useMemo(
        () => normalizeMatrixDisplayMode(matrixDisplayMode, authRole ?? 'user'),
        [matrixDisplayMode, authRole]
    );

    useEffect(() => {
        if (!authRole) return;
        setMatrixDisplayMode((prev) => {
            const normalized = normalizeMatrixDisplayMode(prev, authRole);
            if (normalized !== prev) {
                return normalized;
            }
            if ((authRole === 'manager' || authRole === 'admin') && prev === 'self_only') {
                return 'weighted_mix';
            }
            return prev;
        });
    }, [authRole]);

    useEffect(() => {
        if (!isConfigured) return;
        let cancelled = false;
        const loadMatrix = async () => {
            try {
                setDataStatus({ error: null, loading: true });
                const res = await getMatrix({
                    displayMode: effectiveMatrixDisplayMode,
                    appRole: authRole ?? 'user',
                });
                const list = Array.isArray(res?.data) ? res.data : res;
                const mapped = Array.isArray(list) ? list.map(normalizeUser) : [];
                if (!cancelled) {
                    setPeople(mapped);
                    setDataStatus({ error: null, loading: false });
                }
            } catch (err) {
                if (!cancelled) {
                    setPeople([]);
                    setDataStatus({ error: err.message, loading: false });
                }
            }
        };
        loadMatrix();
        return () => {
            cancelled = true;
        };
    }, [authRole, effectiveMatrixDisplayMode, isConfigured]);

    const activeSelectedUser = useMemo(() => {
        if (!selectedUser) return null;
        return people.find((p) => p.id === selectedUser.id) ?? selectedUser;
    }, [people, selectedUser]);

    const normalizeRows = (res) => {
        if (Array.isArray(res?.data)) return res.data;
        return Array.isArray(res) ? res : [];
    };
    const normalizeSingleRow = (res) => {
        if (Array.isArray(res?.data)) return res.data[0] ?? null;
        if (Array.isArray(res)) return res[0] ?? null;
        return res && typeof res === 'object' ? res : null;
    };

    const buildAdminUserDraft = (row) => ({
        name: row?.name ?? '',
        role: row?.role ?? '',
        team: row?.team ?? '',
        job_family: row?.job_family ?? '',
        level: row?.level ?? '',
        status: USER_STATUS_OPTIONS.includes(row?.status) ? row.status : 'active',
        app_role: APP_ROLE_OPTIONS.includes(row?.app_role) ? row.app_role : 'user',
    });

    const buildAdminTeamDraft = (row) => ({
        name: row?.name ?? '',
        purpose: row?.purpose ?? '',
        status: TEAM_STATUS_OPTIONS.includes(row?.status) ? row.status : 'active',
    });

    const buildDashboardTeamFromMembers = (rows) => normalizeRows(rows).map((row) => {
        const sourceId = row.user_id ?? row.id;
        const matched = people.find((person) => person.id === sourceId);
        if (matched) {
            return matched;
        }
        return normalizeUser({
            id: sourceId,
            name: row.profiles?.name ?? row.name ?? 'Unknown',
            role: row.profiles?.role ?? row.role ?? 'Unknown',
            x: row.x ?? row.x_score ?? 0,
            y: row.y ?? row.y_score ?? 0,
            avatar: row.avatar ?? '👤',
        });
    });

    const buildAdminPreUserDraft = (row) => ({
        display_name: row?.display_name ?? '',
        email: row?.email ?? '',
        phone: row?.phone ?? '',
        external_ref: row?.external_ref ?? '',
        organization: row?.organization ?? '',
        status: PRE_USER_STATUS_OPTIONS.includes(row?.status) ? row.status : 'staged',
    });

    const filteredAdminUsers = useMemo(() => {
        const query = adminUserQuery.trim().toLowerCase();
        if (!query) return adminUsers;
        return adminUsers.filter((row) => {
            const haystacks = [
                row.name,
                row.role,
                row.team,
                row.app_role,
                row.id,
            ]
                .filter(Boolean)
                .map((value) => String(value).toLowerCase());
            return haystacks.some((value) => value.includes(query));
        });
    }, [adminUsers, adminUserQuery]);

    const filteredAdminTeams = useMemo(() => {
        const query = adminTeamQuery.trim().toLowerCase();
        if (!query) return adminTeams;
        return adminTeams.filter((row) => {
            const haystacks = [
                row.name,
                row.status,
                row.purpose,
                row.id,
            ]
                .filter(Boolean)
                .map((value) => String(value).toLowerCase());
            return haystacks.some((value) => value.includes(query));
        });
    }, [adminTeams, adminTeamQuery]);

    const filteredAdminPreUsers = useMemo(() => {
        const query = adminPreUserQuery.trim().toLowerCase();
        if (!query) return adminPreUsers;
        return adminPreUsers.filter((row) => {
            const haystacks = [
                row.display_name,
                row.email,
                row.phone,
                row.external_ref,
                row.organization,
                row.status,
                row.id,
            ]
                .filter(Boolean)
                .map((value) => String(value).toLowerCase());
            return haystacks.some((value) => value.includes(query));
        });
    }, [adminPreUsers, adminPreUserQuery]);

    const selectedAdminTeam = useMemo(
        () => adminTeams.find((row) => row.id === adminSelectedTeamId) ?? null,
        [adminTeams, adminSelectedTeamId]
    );
    const selectedDashboardTeam = useMemo(
        () => adminTeams.find((row) => row.id === dashboardTeamSelectionId) ?? null,
        [adminTeams, dashboardTeamSelectionId]
    );

    const selectedAdminPreUser = useMemo(
        () => adminPreUsers.find((row) => row.id === adminSelectedPreUserId) ?? null,
        [adminPreUsers, adminSelectedPreUserId]
    );
    const adminFdeAdvisory = useMemo(
        () => buildFdeRoleAdvisory({ axes: adminFdeAxes, teamMembers: adminTeamMembers }),
        [adminFdeAxes, adminTeamMembers]
    );
    const adminFdeClassification = adminFdeAdvisory.classification;
    const adminFdeCoverage = adminFdeAdvisory.coverage;
    const formatFdeRoleLabel = (roleKey) => FDE_ROLE_DEFINITIONS[roleKey]?.label ?? roleKey;
    const activeIssuedInvite = useMemo(() => (
        adminPreUserIssuedInvite?.preUserId === adminSelectedPreUserId ? adminPreUserIssuedInvite : null
    ), [adminPreUserIssuedInvite, adminSelectedPreUserId]);
    const dashboardTeamSourceMessage = useMemo(() => {
        if (dashboardTeamSource.kind === 'operations' && dashboardTeamSource.teamName) {
            return `운영 팀 "${dashboardTeamSource.teamName}"에서 불러온 복사본입니다. 저장 전까지 실제 팀은 바뀌지 않습니다.`;
        }
        return '현재 조합은 대시보드 임시 시뮬레이션입니다. 저장 전까지 실제 운영 팀은 바뀌지 않습니다.';
    }, [dashboardTeamSource]);

    const filteredAdminAuditLogs = useMemo(() => {
        const query = adminAuditQuery.trim().toLowerCase();
        if (!query) return adminAuditLogs;
        return adminAuditLogs.filter((log) => {
            const haystacks = [
                log.action,
                log.target_type,
                log.target_id,
                log.reason,
                log.actor_id,
            ]
                .filter(Boolean)
                .map((value) => String(value).toLowerCase());
            return haystacks.some((value) => value.includes(query));
        });
    }, [adminAuditLogs, adminAuditQuery]);

    const loadAdminUsers = async () => {
        if (!isAdmin) return;
        setAdminUsersLoading(true);
        setAdminUsersError(null);
        try {
            const rows = normalizeRows(await getProfiles());
            setAdminUsers(rows);
            if (rows.length === 0) {
                setAdminSelectedUserId('');
                setAdminUserDraft(buildAdminUserDraft(null));
                setAdminPreUserMapTargetUserId('');
                return;
            }
            const target = rows.find((row) => row.id === adminSelectedUserId) ?? rows[0];
            setAdminSelectedUserId(target.id);
            setAdminUserDraft(buildAdminUserDraft(target));
            if (!adminPreUserMapTargetUserId) {
                setAdminPreUserMapTargetUserId(target.id);
            }
        } catch (err) {
            setAdminUsersError(err.message);
        } finally {
            setAdminUsersLoading(false);
        }
    };

    const loadAdminTeamMembers = async (teamId) => {
        if (!isAdmin) return;
        if (!teamId) {
            setAdminTeamMembers([]);
            setAdminTeamMembersError(null);
            return;
        }
        setAdminTeamMembersLoading(true);
        setAdminTeamMembersError(null);
        try {
            const rows = normalizeRows(await getTeamMembers(teamId));
            setAdminTeamMembers(rows);
        } catch (err) {
            setAdminTeamMembersError(err.message);
        } finally {
            setAdminTeamMembersLoading(false);
        }
    };

    const loadAdminTeamSynergy = async (teamId) => {
        if (!isAdmin) return;
        if (!teamId) {
            setAdminTeamSynergyReport(null);
            setAdminTeamSynergyHistory([]);
            setAdminTeamSynergyError(null);
            return;
        }
        setAdminTeamSynergyLoading(true);
        setAdminTeamSynergyError(null);
        try {
            const [reportRaw, historyRaw] = await Promise.all([
                getTeamSynergyReport(teamId),
                getTeamSynergyHistory(teamId, 10),
            ]);
            const report = reportRaw?.report ?? reportRaw;
            setAdminTeamSynergyReport(report && typeof report === 'object' ? report : null);
            setAdminTeamSynergyHistory(normalizeRows(historyRaw));
        } catch (err) {
            setAdminTeamSynergyError(err.message);
        } finally {
            setAdminTeamSynergyLoading(false);
        }
    };

    const loadAdminTeams = async (preferredTeamId = null) => {
        if (!isAdmin) return;
        setAdminTeamsLoading(true);
        setAdminTeamsError(null);
        try {
            const rows = normalizeRows(await getTeams());
            setAdminTeams(rows);
            if (rows.length === 0) {
                setAdminSelectedTeamId('');
                setAdminTeamDraft(buildAdminTeamDraft(null));
                setAdminTeamMembers([]);
                setAdminTeamSynergyReport(null);
                setAdminTeamSynergyHistory([]);
                setAdminTeamSynergyError(null);
                return;
            }
            const target = rows.find((row) => row.id === (preferredTeamId ?? adminSelectedTeamId)) ?? rows[0];
            setAdminSelectedTeamId(target.id);
            setAdminTeamDraft(buildAdminTeamDraft(target));
            await Promise.all([
                loadAdminTeamMembers(target.id),
                loadAdminTeamSynergy(target.id),
            ]);
        } catch (err) {
            setAdminTeamsError(err.message);
        } finally {
            setAdminTeamsLoading(false);
        }
    };
    loadAdminTeamsRef.current = loadAdminTeams;

    const loadAdminAudit = async () => {
        if (!isAdmin) return;
        setAdminAuditLoading(true);
        setAdminAuditError(null);
        try {
            const rows = normalizeRows(await getAdminAuditLogs(40));
            setAdminAuditLogs(rows);
        } catch (err) {
            setAdminAuditError(err.message);
        } finally {
            setAdminAuditLoading(false);
        }
    };

    useEffect(() => {
        if (!dashboardCanManageTeams || !isConfigured) return;
        if (adminTeams.length > 0 || adminTeamsLoading) return;
        if (adminTeamsInitialLoadRequested.current) return;
        adminTeamsInitialLoadRequested.current = true;
        loadAdminTeamsRef.current?.();
    }, [dashboardCanManageTeams, isConfigured, adminTeams.length, adminTeamsLoading]);

    const loadAdminPreUserHistory = async (preUserId) => {
        if (!isAdmin) return;
        if (!preUserId) {
            setAdminPreUserHistory([]);
            setAdminPreUserHistoryError(null);
            return;
        }
        setAdminPreUserHistoryLoading(true);
        setAdminPreUserHistoryError(null);
        try {
            const rows = normalizeRows(await getPreUserMappingHistory(preUserId, 10));
            setAdminPreUserHistory(rows);
        } catch (err) {
            setAdminPreUserHistoryError(err.message);
        } finally {
            setAdminPreUserHistoryLoading(false);
        }
    };

    const loadAdminPreUserPublicIntakeSummary = async (preUserId) => {
        if (!isAdmin) return;
        if (!preUserId) {
            setAdminPreUserPublicIntakeSummary(null);
            setAdminPreUserPublicIntakeError(null);
            return;
        }
        setAdminPreUserPublicIntakeLoading(true);
        setAdminPreUserPublicIntakeError(null);
        try {
            const summary = await getPreUserPublicIntakeSummary(preUserId);
            setAdminPreUserPublicIntakeSummary(summary && typeof summary === 'object' ? summary : null);
        } catch (err) {
            setAdminPreUserPublicIntakeError(err.message);
        } finally {
            setAdminPreUserPublicIntakeLoading(false);
        }
    };

    const loadAdminPreUserPublicSubmissionDetail = async (preUserId) => {
        if (!isAdmin) return;
        if (!preUserId) {
            setAdminPreUserPublicSubmissionDetail(null);
            setAdminPreUserPublicSubmissionError(null);
            return;
        }
        setAdminPreUserPublicSubmissionLoading(true);
        setAdminPreUserPublicSubmissionError(null);
        try {
            const detail = await getPreUserPublicSubmissionDetail(preUserId);
            setAdminPreUserPublicSubmissionDetail(detail && typeof detail === 'object' ? detail : null);
        } catch (err) {
            setAdminPreUserPublicSubmissionError(err.message);
        } finally {
            setAdminPreUserPublicSubmissionLoading(false);
        }
    };

    const loadAdminPreUsers = async () => {
        if (!isAdmin) return;
        setAdminPreUsersLoading(true);
        setAdminPreUsersError(null);
        try {
            const rows = normalizeRows(await getPreUsers(80));
            setAdminPreUsers(rows);
            if (rows.length === 0) {
                setAdminSelectedPreUserId('');
                setAdminPreUserDraft(buildAdminPreUserDraft(null));
                setAdminPreUserHistory([]);
                setAdminPreUserHistoryError(null);
                setAdminPreUserPublicIntakeSummary(null);
                setAdminPreUserPublicIntakeError(null);
                setAdminPreUserPublicSubmissionDetail(null);
                setAdminPreUserPublicSubmissionError(null);
                setAdminPreUserIssuedInvite(null);
                return;
            }
            const target = rows.find((row) => row.id === adminSelectedPreUserId) ?? rows[0];
            setAdminSelectedPreUserId(target.id);
            setAdminPreUserDraft(buildAdminPreUserDraft(target));
            await Promise.all([
                loadAdminPreUserHistory(target.id),
                loadAdminPreUserPublicIntakeSummary(target.id),
                loadAdminPreUserPublicSubmissionDetail(target.id),
            ]);
        } catch (err) {
            setAdminPreUsersError(err.message);
        } finally {
            setAdminPreUsersLoading(false);
        }
    };

    const refreshAdminConsole = async () => {
        if (!isAdmin) return;
        await Promise.all([loadAdminUsers(), loadAdminTeams(), loadAdminAudit(), loadAdminPreUsers()]);
    };

    const selectAdminUser = (row) => {
        setAdminSelectedUserId(row.id);
        setAdminUserDraft(buildAdminUserDraft(row));
        setAdminUserStatus(null);
    };

    const selectAdminPreUser = async (row) => {
        setAdminSelectedPreUserId(row.id);
        setAdminPreUserDraft(buildAdminPreUserDraft(row));
        setAdminPreUserStatus(null);
        setAdminPreUserIssuedInvite(null);
        await Promise.all([
            loadAdminPreUserHistory(row.id),
            loadAdminPreUserPublicIntakeSummary(row.id),
            loadAdminPreUserPublicSubmissionDetail(row.id),
        ]);
    };

    const createAdminPreUser = async () => {
        setAdminPreUserStatus(null);
        if (!isAdmin) {
            setAdminPreUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!authUser?.id) {
            setAdminPreUserStatus({ type: 'error', message: '로그인 사용자 정보가 없습니다.' });
            return;
        }
        if (!adminPreUserDraft.display_name.trim()) {
            setAdminPreUserStatus({ type: 'error', message: '이름은 필수입니다.' });
            return;
        }
        setAdminPreUserCreating(true);
        try {
            const rows = await createPreUser({
                display_name: adminPreUserDraft.display_name.trim(),
                email: adminPreUserDraft.email.trim() || null,
                phone: adminPreUserDraft.phone.trim() || null,
                external_ref: adminPreUserDraft.external_ref.trim() || null,
                organization: adminPreUserDraft.organization.trim() || null,
                status: adminPreUserDraft.status,
                created_by: authUser.id,
            });
            const created = normalizeRows(rows)[0];
            setAdminPreUserDraft(buildAdminPreUserDraft(null));
            setAdminPreUserStatus({ type: 'success', message: 'pre-user를 등록했습니다.' });
            await Promise.all([loadAdminPreUsers(), loadAdminAudit()]);
            if (created?.id) {
                setAdminSelectedPreUserId(created.id);
                setAdminPreUserIssuedInvite(null);
                await Promise.all([
                    loadAdminPreUserHistory(created.id),
                    loadAdminPreUserPublicIntakeSummary(created.id),
                    loadAdminPreUserPublicSubmissionDetail(created.id),
                ]);
            }
        } catch (err) {
            setAdminPreUserStatus({ type: 'error', message: `pre-user 등록 실패: ${err.message}` });
        } finally {
            setAdminPreUserCreating(false);
        }
    };

    const mapAdminPreUser = async () => {
        setAdminPreUserStatus(null);
        if (!isAdmin) {
            setAdminPreUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedPreUserId) {
            setAdminPreUserStatus({ type: 'error', message: '매핑할 pre-user를 선택하세요.' });
            return;
        }
        if (!adminPreUserMapTargetUserId) {
            setAdminPreUserStatus({ type: 'error', message: '연결할 사용자 계정을 선택하세요.' });
            return;
        }
        if (selectedAdminPreUser?.mapped_user_id) {
            setAdminPreUserStatus({ type: 'error', message: '이미 매핑된 pre-user입니다.' });
            return;
        }
        setAdminPreUserMapping(true);
        try {
            await mapPreUserToAccount({
                preUserId: adminSelectedPreUserId,
                userId: adminPreUserMapTargetUserId,
                reason: adminPreUserMapReason.trim() || null,
            });
            setAdminPreUserMapReason('');
            setAdminPreUserStatus({ type: 'success', message: 'pre-user 계정 매핑을 완료했습니다.' });
            await Promise.all([loadAdminPreUsers(), loadAdminAudit()]);
            await Promise.all([
                loadAdminPreUserHistory(adminSelectedPreUserId),
                loadAdminPreUserPublicIntakeSummary(adminSelectedPreUserId),
                loadAdminPreUserPublicSubmissionDetail(adminSelectedPreUserId),
            ]);
        } catch (err) {
            setAdminPreUserStatus({ type: 'error', message: `pre-user 매핑 실패: ${err.message}` });
        } finally {
            setAdminPreUserMapping(false);
        }
    };

    const issueAdminPreUserInvite = async () => {
        setAdminPreUserStatus(null);
        if (!isAdmin) {
            setAdminPreUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!selectedAdminPreUser) {
            setAdminPreUserStatus({ type: 'error', message: '공개 설문 링크를 발급할 pre-user를 선택하세요.' });
            return;
        }
        if (selectedAdminPreUser.mapped_user_id) {
            setAdminPreUserStatus({ type: 'error', message: '이미 매핑된 pre-user에는 공개 링크를 발급할 수 없습니다.' });
            return;
        }
        const expiresInHours = Number(adminPreUserInviteExpiresHours);
        const maxSubmissionCount = Number(adminPreUserInviteMaxSubmissionCount);
        if (!Number.isInteger(expiresInHours) || expiresInHours < 1 || expiresInHours > 720) {
            setAdminPreUserStatus({ type: 'error', message: '만료 시간은 1~720시간 범위로 입력하세요.' });
            return;
        }
        if (!Number.isInteger(maxSubmissionCount) || maxSubmissionCount < 1 || maxSubmissionCount > 10) {
            setAdminPreUserStatus({ type: 'error', message: '제출 횟수는 1~10 범위로 입력하세요.' });
            return;
        }
        setAdminPreUserInviteIssuing(true);
        try {
            const issued = normalizeSingleRow(await issuePublicIntakeInvite({
                preUserId: selectedAdminPreUser.id,
                expiresInHours,
                maxSubmissionCount,
            }));
            const inviteUrl = buildPublicIntakeUrl(issued?.plain_token || '');
            setAdminPreUserIssuedInvite({
                preUserId: selectedAdminPreUser.id,
                inviteId: issued?.invite_id ?? null,
                plainToken: issued?.plain_token ?? '',
                url: inviteUrl,
                expiresAt: issued?.expires_at ?? null,
                status: issued?.status ?? null,
            });
            setAdminPreUserStatus({ type: 'success', message: '공개 설문 링크를 발급했습니다. 토큰은 지금 한 번만 표시됩니다.' });
            await Promise.all([
                loadAdminPreUserPublicIntakeSummary(selectedAdminPreUser.id),
                loadAdminPreUserPublicSubmissionDetail(selectedAdminPreUser.id),
                loadAdminAudit(),
            ]);
        } catch (err) {
            setAdminPreUserStatus({ type: 'error', message: `공개 링크 발급 실패: ${err.message}` });
        } finally {
            setAdminPreUserInviteIssuing(false);
        }
    };

    const revokeAdminPreUserInvite = async () => {
        setAdminPreUserStatus(null);
        if (!isAdmin) {
            setAdminPreUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        const inviteId = adminPreUserPublicIntakeSummary?.invite?.id;
        if (!selectedAdminPreUser || !inviteId) {
            setAdminPreUserStatus({ type: 'error', message: '회수할 공개 설문 링크가 없습니다.' });
            return;
        }
        setAdminPreUserInviteRevoking(true);
        try {
            await revokePublicIntakeInvite({ inviteId });
            setAdminPreUserIssuedInvite(null);
            setAdminPreUserStatus({ type: 'success', message: '공개 설문 링크를 회수했습니다.' });
            await Promise.all([
                loadAdminPreUserPublicIntakeSummary(selectedAdminPreUser.id),
                loadAdminPreUserPublicSubmissionDetail(selectedAdminPreUser.id),
                loadAdminAudit(),
            ]);
        } catch (err) {
            setAdminPreUserStatus({ type: 'error', message: `공개 링크 회수 실패: ${err.message}` });
        } finally {
            setAdminPreUserInviteRevoking(false);
        }
    };

    const copyAdminPreUserInviteLink = async () => {
        setAdminPreUserStatus(null);
        const targetText = activeIssuedInvite?.url || activeIssuedInvite?.plainToken || '';
        if (!targetText) {
            setAdminPreUserStatus({ type: 'error', message: '복사할 공개 링크가 없습니다. 발급 직후 링크를 복사하세요.' });
            return;
        }
        if (!navigator?.clipboard?.writeText) {
            setAdminPreUserStatus({ type: 'error', message: '현재 브라우저에서 클립보드 복사를 지원하지 않습니다.' });
            return;
        }
        try {
            await navigator.clipboard.writeText(targetText);
            setAdminPreUserStatus({ type: 'success', message: '공개 설문 링크를 클립보드에 복사했습니다.' });
        } catch (err) {
            setAdminPreUserStatus({ type: 'error', message: `링크 복사 실패: ${err.message}` });
        }
    };

    const saveAdminUser = async () => {
        setAdminUserStatus(null);
        if (!isAdmin) {
            setAdminUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedUserId) {
            setAdminUserStatus({ type: 'error', message: '수정할 사용자를 선택하세요.' });
            return;
        }
        if (!adminUserDraft.name.trim()) {
            setAdminUserStatus({ type: 'error', message: '이름은 필수입니다.' });
            return;
        }
        setAdminUserSaving(true);
        try {
            const rows = await updateProfile(adminSelectedUserId, {
                name: adminUserDraft.name.trim(),
                role: adminUserDraft.role.trim() || 'Unassigned',
                team: adminUserDraft.team.trim() || null,
                job_family: adminUserDraft.job_family.trim() || null,
                level: adminUserDraft.level.trim() || null,
                status: adminUserDraft.status,
                app_role: adminUserDraft.app_role,
            });
            const updated = normalizeRows(rows)[0];
            if (updated) {
                setAdminUsers((prev) => prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)));
                setAdminUserDraft(buildAdminUserDraft(updated));
                setPeople((prev) => prev.map((person) => (
                    person.id === updated.id
                        ? { ...person, name: updated.name, role: updated.role }
                        : person
                )));
            }
            setAdminUserStatus({ type: 'success', message: '사용자 정보가 저장되었습니다.' });
            await loadAdminAudit();
        } catch (err) {
            setAdminUserStatus({ type: 'error', message: `저장 실패: ${err.message}` });
        } finally {
            setAdminUserSaving(false);
        }
    };

    const deactivateSelectedUser = async () => {
        setAdminUserStatus(null);
        if (!isAdmin) {
            setAdminUserStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedUserId) {
            setAdminUserStatus({ type: 'error', message: '대상 사용자를 선택하세요.' });
            return;
        }
        const confirmed = window.confirm('선택한 사용자를 inactive로 변경하시겠습니까?');
        if (!confirmed) return;
        setAdminUserDeactivating(true);
        try {
            const rows = await updateProfile(adminSelectedUserId, { status: 'inactive' });
            const updated = normalizeRows(rows)[0];
            if (updated) {
                setAdminUsers((prev) => prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)));
                setAdminUserDraft(buildAdminUserDraft(updated));
            }
            setAdminUserStatus({ type: 'success', message: '사용자를 inactive로 변경했습니다.' });
            await loadAdminAudit();
        } catch (err) {
            setAdminUserStatus({ type: 'error', message: `상태 변경 실패: ${err.message}` });
        } finally {
            setAdminUserDeactivating(false);
        }
    };

    const selectAdminTeam = async (row) => {
        setAdminSelectedTeamId(row.id);
        setAdminTeamDraft(buildAdminTeamDraft(row));
        setAdminTeamStatus(null);
        setAdminTeamSynergyStatus(null);
        setAdminTeamSynergyFeedbackCategory('threshold_adjustment');
        setAdminTeamSynergyFeedbackNote('');
        await Promise.all([
            loadAdminTeamMembers(row.id),
            loadAdminTeamSynergy(row.id),
        ]);
    };

    const appendAdminTeamSynergyFeedbackLog = (entry) => {
        if (!entry || typeof entry !== 'object') return;
        setAdminTeamSynergyFeedbackLog((prev) => [entry, ...prev].slice(0, 100));
    };

    const recomputeAdminTeamSynergy = async () => {
        setAdminTeamSynergyStatus(null);
        if (!isAdmin) {
            setAdminTeamSynergyStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedTeamId) {
            setAdminTeamSynergyStatus({ type: 'error', message: '대상 팀을 선택하세요.' });
            return;
        }
        setAdminTeamSynergyRecomputing(true);
        try {
            const result = await recomputeTeamSynergyReport({
                teamId: adminSelectedTeamId,
                reason: adminTeamSynergyReason.trim() || null,
            });
            const report = result?.report ?? result;
            if (report && typeof report === 'object') {
                setAdminTeamSynergyReport(report);
            }
            setAdminTeamSynergyReason('');
            setAdminTeamSynergyStatus({ type: 'success', message: '팀 시너지 리포트를 재계산했습니다.' });
            await Promise.all([
                loadAdminTeamSynergy(adminSelectedTeamId),
                loadAdminAudit(),
            ]);
        } catch (err) {
            setAdminTeamSynergyStatus({ type: 'error', message: `팀 시너지 재계산 실패: ${err.message}` });
        } finally {
            setAdminTeamSynergyRecomputing(false);
        }
    };

    const exportAdminTeamSynergyJson = () => {
        setAdminTeamSynergyStatus(null);
        if (!adminTeamSynergyReport) {
            setAdminTeamSynergyStatus({ type: 'error', message: '내보낼 팀 시너지 리포트가 없습니다.' });
            return;
        }
        const warnings = Array.isArray(adminTeamSynergyReport?.warnings)
            ? adminTeamSynergyReport.warnings
            : [];
        const warningSummary = warnings.reduce(
            (acc, warning) => {
                if (warning?.severity === 'high') acc.high += 1;
                if (warning?.severity === 'medium') acc.medium += 1;
                return acc;
            },
            { high: 0, medium: 0 }
        );
        const feedbackNote = adminTeamSynergyFeedbackNote.trim();
        const feedbackCategory = TEAM_SYNERGY_FEEDBACK_CATEGORIES.some((item) => item.value === adminTeamSynergyFeedbackCategory)
            ? adminTeamSynergyFeedbackCategory
            : 'threshold_adjustment';
        const nowIso = new Date().toISOString();
        const reportVersionToken = String(adminTeamSynergyReport?.report_version || 'v1')
            .replace(/[^0-9a-zA-Z._-]/g, '_');
        const exportPayload = {
            export_version: 'team_synergy_export_v1',
            exported_at: nowIso,
            team: {
                team_id: selectedAdminTeam?.id ?? adminSelectedTeamId ?? null,
                team_name: selectedAdminTeam?.name ?? null,
                member_count: adminTeamSynergyReport?.team?.member_count ?? null,
            },
            summary: {
                score_total: adminTeamSynergyReport?.score?.score_total ?? null,
                warning_total: warnings.length,
                warning_high: warningSummary.high,
                warning_medium: warningSummary.medium,
            },
            operator_feedback: {
                category: feedbackCategory,
                note: feedbackNote || null,
                recorded_at: nowIso,
                recorded_by: authUser?.id ?? null,
            },
            report: adminTeamSynergyReport,
        };
        appendAdminTeamSynergyFeedbackLog({
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            recorded_at: nowIso,
            team_id: selectedAdminTeam?.id ?? adminSelectedTeamId ?? null,
            team_name: selectedAdminTeam?.name ?? null,
            report_version: adminTeamSynergyReport?.report_version ?? 'v1',
            score_total: adminTeamSynergyReport?.score?.score_total ?? null,
            warning_total: warnings.length,
            warning_high: warningSummary.high,
            warning_medium: warningSummary.medium,
            category: feedbackCategory,
            note: feedbackNote || null,
            actor_id: authUser?.id ?? null,
        });
        const reportJson = JSON.stringify(exportPayload, null, 2);
        const blob = new Blob([reportJson], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        const dateToken = new Date().toISOString().slice(0, 10);
        const rawTeamToken = selectedAdminTeam?.name
            ? selectedAdminTeam.name.replace(/\s+/g, '-').toLowerCase()
            : (adminSelectedTeamId || 'team');
        const teamToken = rawTeamToken.replace(/[^a-z0-9-_]/g, '') || 'team';
        anchor.href = url;
        anchor.download = `team-synergy-report-${reportVersionToken}-${teamToken}-${dateToken}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        setAdminTeamSynergyStatus({
            type: 'success',
            message: `팀 시너지 리포트 JSON(v1 export)을 내보냈습니다. (경고 ${warnings.length}건)`,
        });
    };

    const exportAdminTeamSynergyFeedbackLogJson = () => {
        setAdminTeamSynergyStatus(null);
        if (!Array.isArray(adminTeamSynergyFeedbackLog) || adminTeamSynergyFeedbackLog.length === 0) {
            setAdminTeamSynergyStatus({ type: 'error', message: '내보낼 운영 피드백 로그가 없습니다.' });
            return;
        }
        const payload = {
            export_version: 'team_synergy_feedback_log_v1',
            exported_at: new Date().toISOString(),
            count: adminTeamSynergyFeedbackLog.length,
            feedback_log: adminTeamSynergyFeedbackLog,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        const dateToken = new Date().toISOString().slice(0, 10);
        anchor.href = url;
        anchor.download = `team-synergy-feedback-log-${dateToken}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        setAdminTeamSynergyStatus({ type: 'success', message: '운영 피드백 로그 JSON을 내보냈습니다.' });
    };

    const clearAdminTeamSynergyFeedbackLog = () => {
        setAdminTeamSynergyStatus(null);
        if (!Array.isArray(adminTeamSynergyFeedbackLog) || adminTeamSynergyFeedbackLog.length === 0) {
            return;
        }
        if (typeof window !== 'undefined' && !window.confirm('운영 피드백 로그를 모두 삭제할까요?')) {
            return;
        }
        setAdminTeamSynergyFeedbackLog([]);
        setAdminTeamSynergyStatus({ type: 'success', message: '운영 피드백 로그를 초기화했습니다.' });
    };

    const submitCreateTeam = async () => {
        setAdminTeamStatus(null);
        if (!isAdmin) {
            setAdminTeamStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminTeamDraft.name.trim()) {
            setAdminTeamStatus({ type: 'error', message: '팀 이름은 필수입니다.' });
            return;
        }
        setAdminTeamCreating(true);
        try {
            const rows = await createTeam({
                name: adminTeamDraft.name.trim(),
                purpose: adminTeamDraft.purpose.trim() || null,
                status: adminTeamDraft.status,
            });
            const created = normalizeRows(rows)[0];
            setAdminTeamStatus({ type: 'success', message: '팀이 생성되었습니다.' });
            await Promise.all([loadAdminTeams(created?.id ?? null), loadAdminAudit()]);
        } catch (err) {
            setAdminTeamStatus({ type: 'error', message: `팀 생성 실패: ${err.message}` });
        } finally {
            setAdminTeamCreating(false);
        }
    };

    const saveSelectedTeam = async () => {
        setAdminTeamStatus(null);
        if (!isAdmin) {
            setAdminTeamStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedTeamId) {
            setAdminTeamStatus({ type: 'error', message: '수정할 팀을 선택하세요.' });
            return;
        }
        if (!adminTeamDraft.name.trim()) {
            setAdminTeamStatus({ type: 'error', message: '팀 이름은 필수입니다.' });
            return;
        }
        setAdminTeamSaving(true);
        try {
            const rows = await updateTeam(adminSelectedTeamId, {
                name: adminTeamDraft.name.trim(),
                purpose: adminTeamDraft.purpose.trim() || null,
                status: adminTeamDraft.status,
            });
            const updated = normalizeRows(rows)[0];
            if (updated) {
                setAdminTeams((prev) => prev.map((row) => (row.id === updated.id ? { ...row, ...updated } : row)));
                setAdminTeamDraft(buildAdminTeamDraft(updated));
            }
            setAdminTeamStatus({ type: 'success', message: '팀 정보가 저장되었습니다.' });
            await Promise.all([loadAdminTeams(adminSelectedTeamId), loadAdminAudit()]);
        } catch (err) {
            setAdminTeamStatus({ type: 'error', message: `팀 저장 실패: ${err.message}` });
        } finally {
            setAdminTeamSaving(false);
        }
    };

    const addSelectedMemberToTeam = async () => {
        setAdminTeamStatus(null);
        if (!isAdmin) {
            setAdminTeamStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedTeamId) {
            setAdminTeamStatus({ type: 'error', message: '대상 팀을 선택하세요.' });
            return;
        }
        if (!adminTeamMemberUserId) {
            setAdminTeamStatus({ type: 'error', message: '팀에 추가할 사용자를 선택하세요.' });
            return;
        }
        setAdminTeamMemberSubmitting(true);
        try {
            await upsertTeamMember({
                teamId: adminSelectedTeamId,
                userId: adminTeamMemberUserId,
                roleInTeam: adminTeamMemberRole.trim() || null,
            });
            setAdminTeamStatus({ type: 'success', message: '팀 멤버가 반영되었습니다.' });
            await Promise.all([
                loadAdminTeamMembers(adminSelectedTeamId),
                loadAdminTeamSynergy(adminSelectedTeamId),
                loadAdminAudit(),
            ]);
        } catch (err) {
            setAdminTeamStatus({ type: 'error', message: `팀 멤버 반영 실패: ${err.message}` });
        } finally {
            setAdminTeamMemberSubmitting(false);
        }
    };

    const removeMemberFromTeam = async (memberUserId) => {
        setAdminTeamStatus(null);
        if (!isAdmin) {
            setAdminTeamStatus({ type: 'error', message: 'admin 권한이 필요합니다.' });
            return;
        }
        if (!adminSelectedTeamId) {
            setAdminTeamStatus({ type: 'error', message: '대상 팀을 선택하세요.' });
            return;
        }
        const confirmed = window.confirm('선택한 팀 멤버를 제외하시겠습니까?');
        if (!confirmed) return;
        setAdminTeamMemberRemovingId(memberUserId);
        try {
            await deactivateTeamMember({
                teamId: adminSelectedTeamId,
                userId: memberUserId,
            });
            setAdminTeamStatus({ type: 'success', message: '팀 멤버를 비활성화했습니다.' });
            await Promise.all([
                loadAdminTeamMembers(adminSelectedTeamId),
                loadAdminTeamSynergy(adminSelectedTeamId),
                loadAdminAudit(),
            ]);
        } catch (err) {
            setAdminTeamStatus({ type: 'error', message: `팀 멤버 제외 실패: ${err.message}` });
        } finally {
            setAdminTeamMemberRemovingId('');
        }
    };

    const openAdminView = async () => {
        setViewMode('admin');
        if (!isAdmin) return;
        await refreshAdminConsole();
    };

    const resetDashboardTeamSimulator = () => {
        setTeam([]);
        setDashboardTeamSelectionId('');
        setDashboardTeamDraft({ ...DASHBOARD_TEAM_DRAFT_DEFAULT });
        setDashboardTeamSource({ ...DASHBOARD_TEAM_SOURCE_DEFAULT });
        setDashboardTeamStatus(null);
    };

    const loadDashboardOperationTeam = async () => {
        setDashboardTeamStatus(null);
        if (!dashboardCanManageTeams) {
            setDashboardTeamStatus({ type: 'error', message: '운영 팀 불러오기는 admin 계정에서만 지원합니다.' });
            return;
        }
        if (!dashboardTeamSelectionId) {
            setDashboardTeamStatus({ type: 'error', message: '불러올 운영 팀을 선택하세요.' });
            return;
        }
        setDashboardTeamLoading(true);
        try {
            const rows = normalizeRows(await getTeamMembers(dashboardTeamSelectionId));
            const members = buildDashboardTeamFromMembers(rows);
            const teamRow = selectedDashboardTeam;
            setTeam(members);
            setSelectedUser(members[0] ?? null);
            if (teamRow) {
                setDashboardTeamDraft(buildAdminTeamDraft(teamRow));
            }
            setDashboardTeamSource({
                kind: 'operations',
                teamId: dashboardTeamSelectionId,
                teamName: teamRow?.name ?? dashboardTeamSelectionId,
            });
            setDashboardTeamStatus({
                type: 'success',
                message: `운영 팀 "${teamRow?.name ?? dashboardTeamSelectionId}"을 대시보드 조합으로 불러왔습니다.`,
            });
        } catch (err) {
            setDashboardTeamStatus({ type: 'error', message: `운영 팀 불러오기 실패: ${err.message}` });
        } finally {
            setDashboardTeamLoading(false);
        }
    };

    const syncDashboardTeamToOperations = async ({ createNew = false } = {}) => {
        setDashboardTeamStatus(null);
        if (!isAdmin) {
            setDashboardTeamStatus({ type: 'error', message: '운영 팀 저장은 admin 계정에서만 지원합니다.' });
            return;
        }
        if (team.length === 0) {
            setDashboardTeamStatus({ type: 'error', message: '저장할 시뮬레이션 조합이 없습니다.' });
            return;
        }
        if (!dashboardTeamDraft.name.trim()) {
            setDashboardTeamStatus({ type: 'error', message: '운영 팀 이름을 입력하세요.' });
            return;
        }
        if (!createNew && !dashboardTeamSelectionId) {
            setDashboardTeamStatus({ type: 'error', message: '업데이트할 운영 팀을 선택하세요.' });
            return;
        }

        setDashboardTeamSaving(true);
        try {
            const payload = {
                name: dashboardTeamDraft.name.trim(),
                purpose: dashboardTeamDraft.purpose.trim() || null,
                status: TEAM_STATUS_OPTIONS.includes(dashboardTeamDraft.status) ? dashboardTeamDraft.status : 'active',
            };

            let targetTeamId = createNew ? '' : dashboardTeamSelectionId;
            let targetTeamRow = createNew ? null : selectedDashboardTeam;

            if (createNew) {
                const createdRows = await createTeam(payload);
                targetTeamRow = normalizeRows(createdRows)[0] ?? null;
                targetTeamId = targetTeamRow?.id ?? '';
                if (!targetTeamId) {
                    throw new Error('운영 팀 생성 결과를 확인할 수 없습니다.');
                }
            } else {
                const updatedRows = await updateTeam(targetTeamId, payload);
                targetTeamRow = normalizeRows(updatedRows)[0] ?? targetTeamRow;
            }

            const currentMembers = normalizeRows(await getTeamMembers(targetTeamId));
            const currentMembersByUserId = new Map(currentMembers.map((member) => [member.user_id, member]));
            const targetMemberIds = new Set(team.map((member) => member.id));

            await Promise.all([
                ...team.map((member) => upsertTeamMember({
                    teamId: targetTeamId,
                    userId: member.id,
                    roleInTeam: currentMembersByUserId.get(member.id)?.role_in_team ?? member.role ?? null,
                })),
                ...currentMembers
                    .filter((member) => !targetMemberIds.has(member.user_id))
                    .map((member) => deactivateTeamMember({
                        teamId: targetTeamId,
                        userId: member.user_id,
                    })),
            ]);

            let recomputeError = null;
            try {
                await recomputeTeamSynergyReport({
                    teamId: targetTeamId,
                    reason: createNew ? 'dashboard_create' : 'dashboard_update',
                });
            } catch (err) {
                recomputeError = err;
            }

            await Promise.all([loadAdminTeams(targetTeamId), loadAdminAudit()]);
            const nextDraft = buildAdminTeamDraft(targetTeamRow ?? payload);
            setAdminSelectedTeamId(targetTeamId);
            setDashboardTeamSelectionId(targetTeamId);
            setDashboardTeamDraft(nextDraft);
            setDashboardTeamSource({
                kind: 'operations',
                teamId: targetTeamId,
                teamName: nextDraft.name || targetTeamId,
            });
            setDashboardTeamStatus({
                type: recomputeError ? 'error' : 'success',
                message: recomputeError
                    ? `운영 팀 저장은 완료했지만 리포트 재계산은 실패했습니다: ${recomputeError.message}`
                    : createNew
                        ? `현재 조합을 새 운영 팀 "${nextDraft.name}"으로 저장했습니다.`
                        : `현재 조합으로 운영 팀 "${nextDraft.name}"을 업데이트했습니다.`,
            });
        } catch (err) {
            setDashboardTeamStatus({ type: 'error', message: `운영 팀 저장 실패: ${err.message}` });
        } finally {
            setDashboardTeamSaving(false);
        }
    };

    // 팀에 멤버 추가/제거
    const toggleTeamMember = (user) => {
        setDashboardTeamStatus(null);
        setTeam((prev) => {
            if (prev.find((member) => member.id === user.id)) {
                return prev.filter((member) => member.id !== user.id);
            }
            return [...prev, user];
        });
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

    const teamSynergy = useMemo(() => {
        const count = team.length;
        if (count === 0) {
            return {
                scoreTotal: 0,
                balanceIndex: 0,
                roleDiversity: 0,
                psychSafety: 0,
                avgX: 0,
                avgY: 0,
                stdDevY: 0,
                warnings: [],
                insightSummary: '팀 멤버가 없어 시너지 리포트를 생성할 수 없습니다.',
                quadrant: { q1: 0, q2: 0, q3: 0, q4: 0 },
            };
        }

        const quadrant = { q1: 0, q2: 0, q3: 0, q4: 0 };
        const roleCounts = {};
        const yValues = [];

        team.forEach((member) => {
            const x = Number(member.x || 0);
            const y = Number(member.y || 0);
            if (x >= 50 && y >= 50) quadrant.q1 += 1;
            else if (x < 50 && y >= 50) quadrant.q2 += 1;
            else if (x < 50 && y < 50) quadrant.q3 += 1;
            else quadrant.q4 += 1;

            const role = (member.role || 'Unknown').trim() || 'Unknown';
            roleCounts[role] = (roleCounts[role] || 0) + 1;
            yValues.push(y);
        });

        const ideal = count / 4;
        const variance = (['q1', 'q2', 'q3', 'q4'].reduce((acc, key) => {
            const diff = quadrant[key] - ideal;
            return acc + diff * diff;
        }, 0)) / 4;
        const maxVariance = (3 / 16) * count * count;
        const balanceIndex = count < 2 || maxVariance === 0
            ? 0
            : clampPercent(100 * (1 - variance / maxVariance));

        const roleKeys = Object.keys(roleCounts);
        const roleDiversity = count < 2 || roleKeys.length === 0
            ? 0
            : (() => {
                const simpson = 1 - roleKeys.reduce((acc, role) => {
                    const p = roleCounts[role] / count;
                    return acc + p * p;
                }, 0);
                const maxSimpson = 1 - (1 / count);
                return maxSimpson > 0 ? clampPercent(100 * (simpson / maxSimpson)) : 0;
            })();

        const meanY = yValues.reduce((acc, value) => acc + value, 0) / count;
        const varianceY = yValues.reduce((acc, value) => acc + Math.pow(value - meanY, 2), 0) / count;
        const stdDevY = Math.sqrt(varianceY);
        const psychSafety = clampPercent(100 * (1 - Math.min(1, stdDevY / 50)));

        const scoreTotal = clampPercent(
            (balanceIndex * 0.4) + (roleDiversity * 0.3) + (psychSafety * 0.3)
        );
        const warnings = [];
        if (scoreTotal < 40) {
            warnings.push({
                warning_id: 'W_SCORE_TOTAL_LOW',
                severity: 'high',
                metric_key: 'score_total',
                message: '총합 점수가 낮습니다. 팀 구성 재설계가 필요합니다.',
                suggested_action: '분면/역할 편중을 함께 점검하고 최소 1개 축부터 보강하세요.',
            });
        }
        if (balanceIndex < 40) {
            warnings.push({
                warning_id: 'W_BALANCE_LOW',
                severity: 'high',
                metric_key: 'balance_index',
                message: '분면 편중이 큽니다. 특정 유형에 인원이 몰려 있습니다.',
                suggested_action: '부족한 분면 유형을 1명 이상 보강하세요.',
            });
        }
        if (roleDiversity < 40) {
            warnings.push({
                warning_id: 'W_ROLE_DIVERSITY_LOW',
                severity: 'medium',
                metric_key: 'role_diversity',
                message: '역할 다양성이 낮아 단일 직군 의존 리스크가 있습니다.',
                suggested_action: '다른 직무/역할을 보강해 역할 다양성을 높이세요.',
            });
        }
        if (psychSafety < 40) {
            warnings.push({
                warning_id: 'W_PSYCH_SAFETY_LOW',
                severity: 'medium',
                metric_key: 'psychological_safety_proxy',
                message: '성향 분산이 커 협업 마찰 위험이 있습니다.',
                suggested_action: '의사소통 규칙과 협업 방식 정렬 세션을 수행하세요.',
            });
        }
        if (meanY > 70) {
            warnings.push({
                warning_id: 'W_TRAIT_BIAS_HIGH',
                severity: 'medium',
                metric_key: 'avg_y',
                message: '진취 성향 편중이 높습니다.',
                suggested_action: '안정성 강점을 가진 역할을 보강해 리스크를 상쇄하세요.',
            });
        }
        if (meanY < 30) {
            warnings.push({
                warning_id: 'W_TRAIT_BIAS_LOW',
                severity: 'medium',
                metric_key: 'avg_y',
                message: '보수 성향 편중이 높습니다.',
                suggested_action: '실험/탐색 성향 역할을 보강해 변화 대응력을 높이세요.',
            });
        }

        let insightSummary = '현재 지표상 균형이 양호합니다. 신규 개발과 운영 업무를 함께 검토할 수 있는 구성입니다.';
        if (balanceIndex < 40) {
            insightSummary = '분면 편중이 큽니다. 부족한 분면 유형을 최소 1명 이상 보강하세요.';
        } else if (roleDiversity < 40) {
            insightSummary = '역할 다양성이 낮습니다. 직무 분포를 보강해 단일 역할 의존도를 낮추세요.';
        } else if (psychSafety < 40) {
            insightSummary = '성향 분산이 큽니다. 협업 규칙을 명확히 해 팀 마찰을 줄이세요.';
        } else if (meanY > 70) {
            insightSummary = '진취 성향이 높습니다. 안정성 역할 보강 시 실행 균형이 좋아집니다.';
        } else if (meanY < 30) {
            insightSummary = '안정 성향이 높습니다. 탐색 성향 보강 시 혁신 여지가 커집니다.';
        }

        return {
            scoreTotal,
            balanceIndex,
            roleDiversity,
            psychSafety,
            avgX: teamStats.avgX,
            avgY: Number(meanY.toFixed(2)),
            stdDevY: Number(stdDevY.toFixed(2)),
            warnings,
            insightSummary,
            quadrant,
        };
    }, [team, teamStats.avgX]);

    const synergyTone = teamSynergy.scoreTotal >= 70
        ? 'text-emerald-400'
        : teamSynergy.scoreTotal >= 40
            ? 'text-amber-400'
            : 'text-rose-400';
    const dashboardQuadrantCards = useMemo(
        () => DASHBOARD_QUADRANT_META.map((item) => ({
            ...item,
            count: teamSynergy.quadrant?.[item.key] ?? 0,
        })),
        [teamSynergy]
    );

    const adminTeamReportScore = adminTeamSynergyReport?.score ?? {};
    const adminTeamReportQuadrant = adminTeamSynergyReport?.quadrant_distribution ?? {};
    const adminTeamReportWarnings = useMemo(
        () => (Array.isArray(adminTeamSynergyReport?.warnings) ? adminTeamSynergyReport.warnings : []),
        [adminTeamSynergyReport]
    );
    const adminTeamWarningSummary = useMemo(
        () => adminTeamReportWarnings.reduce(
            (acc, warning) => {
                if (warning?.severity === 'high') acc.high += 1;
                if (warning?.severity === 'medium') acc.medium += 1;
                return acc;
            },
            { high: 0, medium: 0 }
        ),
        [adminTeamReportWarnings]
    );
    const adminTeamFeedbackSummary = useMemo(() => {
        const recent = Array.isArray(adminTeamSynergyFeedbackLog)
            ? adminTeamSynergyFeedbackLog.slice(0, TEAM_SYNERGY_TUNING_LOOKBACK_COUNT)
            : [];
        const counts = TEAM_SYNERGY_FEEDBACK_CATEGORIES.reduce(
            (acc, item) => ({ ...acc, [item.value]: 0 }),
            {}
        );
        let scoreTotalSum = 0;
        let scoreTotalCount = 0;
        recent.forEach((entry) => {
            const category = entry?.category;
            if (category && Object.prototype.hasOwnProperty.call(counts, category)) {
                counts[category] += 1;
            }
            const numericScore = Number(entry?.score_total);
            if (!Number.isNaN(numericScore)) {
                scoreTotalSum += numericScore;
                scoreTotalCount += 1;
            }
        });
        return {
            recentCount: recent.length,
            counts,
            avgScoreTotal: scoreTotalCount > 0 ? Number((scoreTotalSum / scoreTotalCount).toFixed(1)) : null,
        };
    }, [adminTeamSynergyFeedbackLog]);
    const adminTeamTuningRecommendations = useMemo(() => {
        const recentCount = adminTeamFeedbackSummary.recentCount;
        const counts = adminTeamFeedbackSummary.counts;
        const avgScore = adminTeamFeedbackSummary.avgScoreTotal;
        if (recentCount < TEAM_SYNERGY_TUNING_MIN_SAMPLES) {
            return [
                {
                    level: 'info',
                    message: `표본이 ${recentCount}건입니다. ${TEAM_SYNERGY_TUNING_MIN_SAMPLES}건 이상 누적 후 임계값 조정을 검토하세요.`,
                },
            ];
        }

        const ratio = (value) => value / recentCount;
        const recommendations = [];

        if (ratio(counts.threshold_adjustment) >= 0.35) {
            recommendations.push({
                level: 'high',
                message: '임계값 조정 요청이 높습니다(35%+). W_BALANCE_LOW/W_SCORE_TOTAL_LOW 기준 상향 또는 하향을 v1.2 후보로 등록하세요.',
            });
        }
        if (ratio(counts.message_clarity) >= 0.25) {
            recommendations.push({
                level: 'medium',
                message: '문구 개선 요청이 누적되었습니다(25%+). 경고 메시지와 suggested_action 문구를 우선 정제하세요.',
            });
        }
        if (counts.false_positive >= 3 && avgScore !== null && avgScore >= 60) {
            recommendations.push({
                level: 'medium',
                message: '고득점 팀에서 과탐지 피드백이 반복됩니다. 경고 임계값 완화 후보를 검토하세요.',
            });
        }
        if (counts.false_negative >= 3 && avgScore !== null && avgScore <= 50) {
            recommendations.push({
                level: 'medium',
                message: '저득점 팀에서 미탐지 피드백이 반복됩니다. 경고 임계값 강화 후보를 검토하세요.',
            });
        }

        if (recommendations.length === 0) {
            return [
                {
                    level: 'good',
                    message: '최근 피드백 기준으로 즉시 조정 필요 신호는 크지 않습니다. 현재 기준을 유지하고 로그를 계속 누적하세요.',
                },
            ];
        }
        return recommendations;
    }, [adminTeamFeedbackSummary]);
    const adminTeamReportGeneratedAt = adminTeamSynergyReport?.generated_at
        ? new Date(adminTeamSynergyReport.generated_at).toLocaleString('ko-KR')
        : '-';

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

    const handleSignIn = async () => {
        if (!supabase) return;
        setAuthStatus(null);
        const { error } = await supabase.auth.signInWithPassword({
            email: authEmail.trim(),
            password: authPassword,
        });
        if (error) {
            setAuthStatus({ type: 'error', message: error.message });
            return;
        }
        setAuthStatus({ type: 'success', message: '로그인 완료' });
    };

    const handleSignOut = async () => {
        if (!supabase) return;
        setAuthStatus(null);
        const { error } = await supabase.auth.signOut();
        if (error) {
            setAuthStatus({ type: 'error', message: error.message });
            return;
        }
        setAuthStatus({ type: 'success', message: '로그아웃 완료' });
    };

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
        if (!authUser) {
            setSurveyStatus({ type: 'error', message: '로그인이 필요합니다.' });
            return;
        }
        if (!userId) {
            setSurveyStatus({ type: 'error', message: '사용자 ID를 입력하세요.' });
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
            await postSurveyResponses({ userId, responses });
            const existing = await getMatrixScore(userId);
            const xScore = existing?.x_score ?? 0;
            await upsertMatrixScores({ userId, xScore, yScore: surveyScore });
            const profile = await getProfile(userId);
            setPeople((prev) => {
                const next = [...prev];
                const idx = next.findIndex((p) => p.id === userId);
                const entry = normalizeUser({ ...profile, user_id: userId, x_score: xScore, y_score: surveyScore });
                if (idx >= 0) {
                    next[idx] = { ...next[idx], ...entry };
                } else {
                    next.push(entry);
                }
                return next;
            });
            setSubmittedSurveyResult({
                values: { ...surveyValues },
                score: surveyScore,
                submittedAt: new Date().toISOString(),
            });
            setSurveyStatus({ type: 'success', message: '설문 제출 완료. 검토용 응답 경향 카드에서 확인하세요.' });
        } catch (err) {
            setSurveyStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

    const submitSkills = async () => {
        setSkillStatus(null);
        if (!authUser) {
            setSkillStatus({ type: 'error', message: '로그인이 필요합니다.' });
            return;
        }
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
            const existing = await getMatrixScore(userId);
            const yScore = existing?.y_score ?? 0;
            await upsertMatrixScores({ userId, xScore: skillScore, yScore });
            const profile = await getProfile(userId);
            setPeople((prev) => {
                const next = [...prev];
                const idx = next.findIndex((p) => p.id === userId);
                const entry = normalizeUser({ ...profile, user_id: userId, x_score: skillScore, y_score: yScore });
                if (idx >= 0) {
                    next[idx] = { ...next[idx], ...entry };
                } else {
                    next.push(entry);
                }
                return next;
            });
            setSubmittedSkillResult({
                items: trimmedItems,
                score: skillScore,
                submittedAt: new Date().toISOString(),
            });
            setSkillStatus({ type: 'success', message: '스킬 제출 완료. 검토용 응답 경향 카드에서 확인하세요.' });
        } catch (err) {
            setSkillStatus({ type: 'error', message: `제출 실패: ${err.message}` });
        }
    };

    const applyLocalMatrixUpdate = (targetId, xScore, yScore) => {
        const stats = buildStatsFromScores(xScore, yScore);
        setPeople((prev) => prev.map((p) => (
            p.id === targetId ? { ...p, x: xScore, y: yScore, stats } : p
        )));
        setTeam((prev) => prev.map((p) => (
            p.id === targetId ? { ...p, x: xScore, y: yScore, stats } : p
        )));
        setSelectedUser((prev) => (
            prev && prev.id === targetId ? { ...prev, x: xScore, y: yScore, stats } : prev
        ));
    };

    const submitAdminOverride = async () => {
        setAdminStatus(null);
        if (!canUseAdminActions) {
            setAdminStatus({ type: 'error', message: '관리자 권한이 필요합니다.' });
            return;
        }
        if (!authUser) {
            setAdminStatus({ type: 'error', message: '로그인이 필요합니다.' });
            return;
        }
        if (!adminTargetId) {
            setAdminStatus({ type: 'error', message: '대상 사용자 ID를 입력하세요.' });
            return;
        }
        if (adminXScore === '' || adminYScore === '') {
            setAdminStatus({ type: 'error', message: 'X/Y 점수를 입력하세요.' });
            return;
        }
        const xScore = Number(adminXScore);
        const yScore = Number(adminYScore);
        if (Number.isNaN(xScore) || Number.isNaN(yScore) || xScore < 0 || xScore > 100 || yScore < 0 || yScore > 100) {
            setAdminStatus({ type: 'error', message: 'X/Y 점수는 0~100 범위로 입력하세요.' });
            return;
        }
        if (!adminReason.trim()) {
            setAdminStatus({ type: 'error', message: '보정 사유를 입력하세요.' });
            return;
        }
        try {
            await postMatrixOverride({
                userId: adminTargetId,
                xScore,
                yScore,
                reason: adminReason.trim(),
            });
            applyLocalMatrixUpdate(adminTargetId, xScore, yScore);
            setAdminStatus({ type: 'success', message: '보정 완료. 감사 로그가 기록되었습니다.' });
        } catch (err) {
            setAdminStatus({ type: 'error', message: `보정 실패: ${err.message}` });
        }
    };

    const submitAdminApprove = async () => {
        setAdminStatus(null);
        if (!canUseAdminActions) {
            setAdminStatus({ type: 'error', message: '관리자 권한이 필요합니다.' });
            return;
        }
        if (!authUser) {
            setAdminStatus({ type: 'error', message: '로그인이 필요합니다.' });
            return;
        }
        if (!adminTargetId) {
            setAdminStatus({ type: 'error', message: '대상 사용자 ID를 입력하세요.' });
            return;
        }
        try {
            await postMatrixApprove({
                userId: adminTargetId,
                reason: adminReason.trim() || null,
            });
            setAdminStatus({ type: 'success', message: '승인 로그가 기록되었습니다.' });
        } catch (err) {
            setAdminStatus({ type: 'error', message: `승인 실패: ${err.message}` });
        }
    };

    const submittedSurveyButterflyData = useMemo(
        () => buildSurveyButterflyData(submittedSurveyResult?.values),
        [submittedSurveyResult]
    );
    const hasSubmittedSelfResult = Boolean(submittedSurveyResult || submittedSkillResult);

    const radarData = activeSelectedUser ? [
        { subject: '기술력', A: activeSelectedUser.stats.tech, fullMark: 100 },
        { subject: '속도', A: activeSelectedUser.stats.speed, fullMark: 100 },
        { subject: '소통', A: activeSelectedUser.stats.comm, fullMark: 100 },
        { subject: '문서화', A: activeSelectedUser.stats.docs, fullMark: 100 },
        { subject: '안정성', A: activeSelectedUser.stats.stability, fullMark: 100 },
        { subject: '혁신성', A: activeSelectedUser.stats.innovation, fullMark: 100 },
    ] : [];

    if (!isConfigured) {
        return (
            <div className="min-h-screen bg-slate-900 text-slate-100 font-sans p-6">
                <div className="max-w-2xl mx-auto bg-slate-800 border border-slate-700 rounded-xl p-6">
                    <h1 className="text-2xl font-bold mb-2 text-indigo-300">Supabase 설정 필요</h1>
                    <p className="text-sm text-slate-300 mb-4">
                        데모는 Supabase 데이터 기반으로만 동작합니다. `demo/.env`에 아래 값을 입력해주세요.
                    </p>
                    <pre className="bg-slate-900 border border-slate-700 rounded p-3 text-xs text-slate-200 whitespace-pre-wrap">
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
                    </pre>
                    <p className="text-xs text-slate-400 mt-3">
                        Supabase 대시보드 → Settings → API에서 Project URL/Keys 확인 가능
                    </p>
                </div>
            </div>
        );
    }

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
                            Supabase 데이터 로딩 중 오류가 발생했습니다.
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
                        {isAdmin && (
                            <button
                                onClick={openAdminView}
                                className={`px-3 py-1 text-sm rounded ${viewMode === 'admin' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'}`}
                            >
                                운영
                            </button>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400">전체 인원</p>
                        <p className="font-bold text-xl">{people.length}명</p>
                        {dataStatus.loading && (
                            <p className="text-[10px] text-slate-500 mt-1">데이터 불러오는 중...</p>
                        )}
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
                        <div className="mt-2">
                            <p className="text-[11px] text-slate-400">
                                표시 모드: <span className="text-slate-200">{effectiveMatrixDisplayMode}</span>
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1">
                                {MATRIX_DISPLAY_OPTIONS
                                    .filter((option) => canUseAdvancedDisplayMode || option.value === 'self_only')
                                    .map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => setMatrixDisplayMode(option.value)}
                                            className={`px-2 py-1 rounded text-[11px] border ${effectiveMatrixDisplayMode === option.value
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
                            {!canUseAdvancedDisplayMode && (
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
                                            stroke={activeSelectedUser?.id === entry.id ? '#fff' : 'none'}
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
                        {activeSelectedUser ? (
                            <div className="animate-fade-in">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="text-4xl">{activeSelectedUser.avatar}</div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white">{activeSelectedUser.name}</h3>
                                            <span className="text-sm bg-indigo-900 text-indigo-200 px-2 py-1 rounded">{activeSelectedUser.role}</span>
                                        </div>
                                        <button
                                            onClick={() => toggleTeamMember(activeSelectedUser)}
                                            className={`ml-auto px-3 py-1 rounded text-sm font-bold flex items-center gap-1 ${team.find(m => m.id === activeSelectedUser.id) ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                                        >
                                            {team.find(m => m.id === activeSelectedUser.id) ? <><X size={14} /> 제외</> : <><Plus size={14} /> 조합 추가</>}
                                        </button>
                                    </div>

                                <div className="h-[200px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                            <PolarGrid stroke="#475569" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                            <Radar name={activeSelectedUser.name} dataKey="A" stroke="#818cf8" fill="#818cf8" fillOpacity={0.6} />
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
                            <FlaskConical className="w-5 h-5 text-indigo-400" /> 간단 대시보드 팀 시뮬레이터
                        </h2>
                        <p className="text-xs text-slate-400 mb-4">
                            대시보드는 현재 프로필을 빠르게 조합해 보는 화면입니다. 저장 전까지 실제 운영 팀 데이터는 변경되지 않습니다.
                        </p>

                        <div className="mb-4 rounded-lg border border-indigo-500/20 bg-indigo-950/20 p-3 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-slate-100">현재 조합 상태</p>
                                    <p className="text-[11px] text-slate-400">{dashboardTeamSourceMessage}</p>
                                </div>
                                <button
                                    onClick={resetDashboardTeamSimulator}
                                    className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600"
                                >
                                    조합 초기화
                                </button>
                            </div>

                            {dashboardCanManageTeams ? (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-2 items-end">
                                        <label className="text-xs">
                                            운영 팀 불러오기
                                            <select
                                                value={dashboardTeamSelectionId}
                                                onChange={(e) => {
                                                    const nextId = e.target.value;
                                                    const nextTeam = adminTeams.find((row) => row.id === nextId) ?? null;
                                                    setDashboardTeamSelectionId(nextId);
                                                    if (nextTeam) {
                                                        setDashboardTeamDraft(buildAdminTeamDraft(nextTeam));
                                                    }
                                                    setDashboardTeamStatus(null);
                                                }}
                                                className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                            >
                                                <option value="">운영 팀 선택</option>
                                                {adminTeams.map((row) => (
                                                    <option key={row.id} value={row.id}>
                                                        {row.name} ({row.status})
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                        <button
                                            onClick={loadDashboardOperationTeam}
                                            disabled={!dashboardTeamSelectionId || dashboardTeamLoading || adminTeamsLoading}
                                            className="h-10 px-3 rounded bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                                        >
                                            {dashboardTeamLoading ? '불러오는 중...' : '운영 팀 불러오기'}
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr_140px] gap-2 items-end">
                                        <label className="text-xs">
                                            운영 팀 이름
                                            <input
                                                value={dashboardTeamDraft.name}
                                                onChange={(e) => {
                                                    setDashboardTeamDraft((prev) => ({ ...prev, name: e.target.value }));
                                                    setDashboardTeamStatus(null);
                                                }}
                                                className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                placeholder="예: Demo Tiger Team"
                                            />
                                        </label>
                                        <label className="text-xs">
                                            목적
                                            <input
                                                value={dashboardTeamDraft.purpose}
                                                onChange={(e) => {
                                                    setDashboardTeamDraft((prev) => ({ ...prev, purpose: e.target.value }));
                                                    setDashboardTeamStatus(null);
                                                }}
                                                className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                placeholder="운영 팀 목적"
                                            />
                                        </label>
                                        <label className="text-xs">
                                            상태
                                            <select
                                                value={dashboardTeamDraft.status}
                                                onChange={(e) => {
                                                    setDashboardTeamDraft((prev) => ({ ...prev, status: e.target.value }));
                                                    setDashboardTeamStatus(null);
                                                }}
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
                                            onClick={() => syncDashboardTeamToOperations({ createNew: true })}
                                            disabled={dashboardTeamSaving || dashboardTeamLoading}
                                            className="px-3 py-2 rounded bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                                        >
                                            {dashboardTeamSaving ? '저장 중...' : '새 운영 팀 저장'}
                                        </button>
                                        <button
                                            onClick={() => syncDashboardTeamToOperations({ createNew: false })}
                                            disabled={!dashboardTeamSelectionId || dashboardTeamSaving || dashboardTeamLoading}
                                            className="px-3 py-2 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold"
                                        >
                                            선택 팀 업데이트
                                        </button>
                                    </div>

                                    {adminTeamsLoading && (
                                        <p className="text-[11px] text-slate-500">운영 팀 목록을 불러오는 중입니다.</p>
                                    )}
                                </>
                            ) : (
                                <p className="text-[11px] text-slate-500">
                                    일반 사용자 대시보드는 본인 결과 조회와 로컬 조합 보기만 제공합니다.
                                </p>
                            )}

                            {dashboardTeamStatus && (
                                <p className={`text-xs ${dashboardTeamStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                    {dashboardTeamStatus.message}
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
                                        <span>분면 균형</span>
                                        <span className="text-slate-200">{teamSynergy.balanceIndex}점</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-1.5 rounded-full">
                                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${teamSynergy.balanceIndex}%` }}></div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span>역할 다양성</span>
                                        <span className="text-slate-200">{teamSynergy.roleDiversity}점</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-1.5 rounded-full">
                                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${teamSynergy.roleDiversity}%` }}></div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span>심리적 안전(추정)</span>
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
                                    {dashboardQuadrantCards.map((item) => (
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
                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-4 mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                                <label className="text-sm">
                                    로그인 이메일
                                    <input
                                        value={authEmail}
                                        onChange={(e) => setAuthEmail(e.target.value)}
                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                        placeholder="you@example.com"
                                        type="email"
                                        autoComplete="email"
                                    />
                                </label>
                                <label className="text-sm">
                                    비밀번호
                                    <input
                                        value={authPassword}
                                        onChange={(e) => setAuthPassword(e.target.value)}
                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                        placeholder="••••••••"
                                        type="password"
                                        autoComplete="current-password"
                                    />
                                </label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSignIn}
                                        className="px-3 py-2 bg-indigo-500 hover:bg-indigo-600 rounded text-sm font-semibold"
                                    >
                                        로그인
                                    </button>
                                    <button
                                        onClick={handleSignOut}
                                        className="px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm font-semibold"
                                    >
                                        로그아웃
                                    </button>
                                </div>
                            </div>
                            <div className="mt-3 text-xs text-slate-400">
                                {authUser
                                    ? `로그인됨: ${authUser.email} / ${authUser.id} / role=${authRole ?? 'loading'}`
                                    : '로그인 필요: Supabase Auth 사용자로 로그인하세요.'}
                            </div>
                            {authStatus && (
                                <p className={`mt-2 text-xs ${authStatus.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {authStatus.message}
                                </p>
                            )}
                        </div>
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
                            <div className="mt-4 flex items-center justify-between gap-3">
                                <span className="text-sm text-slate-500">응답 경향은 제출 후 검토용 카드에서 확인됩니다.</span>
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
                            <div className="mt-4 flex items-center justify-between gap-3">
                                <span className="text-sm text-slate-500">응답 경향은 제출 후 검토용 카드에서 확인됩니다.</span>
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

                    {hasSubmittedSelfResult && (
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
                                    {submittedSurveyResult ? `${submittedSurveyResult.score}/100` : '미제출'}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    {submittedSurveyResult ? `설문 제출: ${formatDateTime(submittedSurveyResult.submittedAt)}` : '설문 제출 후 표시'}
                                </p>
                            </div>
                            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3">
                                <p className="text-[11px] uppercase tracking-[0.24em] text-indigo-200/80">X Skill Preview</p>
                                <p className="mt-2 text-2xl font-bold text-indigo-300">
                                    {submittedSkillResult ? `${submittedSkillResult.score}/100` : '미제출'}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    {submittedSkillResult ? `스킬 제출: ${formatDateTime(submittedSkillResult.submittedAt)}` : '스킬 제출 후 표시'}
                                </p>
                            </div>
                        </div>

                        {submittedSurveyButterflyData.length > 0 && (
                            <div className="space-y-3">
                                {submittedSurveyButterflyData.map((item) => (
                                    <ButterflyTraitRow key={item.key} item={item} />
                                ))}
                            </div>
                        )}

                        {submittedSkillResult?.items?.length > 0 && (
                            <div className="mt-5 rounded-xl border border-slate-700 bg-slate-900/70 p-4">
                                <p className="text-sm font-semibold text-slate-100">제출된 스킬</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {submittedSkillResult.items.map((item) => (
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
                    )}

                    {canUseAdminActions && (
                        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                            <h3 className="font-bold text-lg mb-2">관리자 보정/승인</h3>
                            <p className="text-xs text-slate-400 mb-4">
                                manager/admin 계정만 보정/승인이 가능합니다. 보정은 사유 필수입니다.
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                                <label className="text-sm md:col-span-2">
                                    대상 사용자 ID
                                    <input
                                        value={adminTargetId}
                                        onChange={(e) => setAdminTargetId(e.target.value)}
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
                                        value={adminXScore}
                                        onChange={(e) => setAdminXScore(e.target.value)}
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
                                        value={adminYScore}
                                        onChange={(e) => setAdminYScore(e.target.value)}
                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                        placeholder="0-100"
                                    />
                                </label>
                            </div>
                            <label className="text-sm block mt-3">
                                보정/승인 사유 (보정 필수)
                                <input
                                    value={adminReason}
                                    onChange={(e) => setAdminReason(e.target.value)}
                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                    placeholder="예: 입력 오류 수정"
                                />
                            </label>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    onClick={submitAdminOverride}
                                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 rounded text-sm font-semibold"
                                >
                                    보정 적용
                                </button>
                                <button
                                    onClick={submitAdminApprove}
                                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded text-sm font-semibold"
                                >
                                    승인 기록
                                </button>
                            </div>
                            {adminStatus && (
                                <p className={`mt-3 text-sm ${adminStatus.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {adminStatus.message}
                                </p>
                            )}
                        </section>
                    )}
                </main>
            )}

            {viewMode === 'admin' && (
                <main className="flex-1 flex flex-col gap-6 overflow-y-auto pr-1">
                    {!isAdmin && (
                        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                            <h2 className="font-bold text-lg mb-2 flex items-center gap-2">
                                <Settings2 className="w-5 h-5 text-amber-400" /> 운영 콘솔
                            </h2>
                            <p className="text-sm text-rose-300">
                                admin 권한이 있어야 접근할 수 있습니다.
                            </p>
                        </section>
                    )}

                    {isAdmin && (
                        <>
                            <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-lg flex items-center gap-2">
                                        <Settings2 className="w-5 h-5 text-amber-400" /> 사용자 관리
                                    </h2>
                                    <button
                                        onClick={loadAdminUsers}
                                        disabled={adminUsersLoading}
                                        className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                    >
                                        <RefreshCcw size={14} /> 새로고침
                                    </button>
                                </div>
                                {adminUsersError && (
                                    <p className="text-xs text-rose-300 mb-3">사용자 조회 실패: {adminUsersError}</p>
                                )}
                                <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
                                    <div className="bg-slate-900/70 border border-slate-700 rounded-lg p-2 max-h-[360px] overflow-y-auto">
                                        <label className="block p-2">
                                            <input
                                                value={adminUserQuery}
                                                onChange={(e) => setAdminUserQuery(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                                                placeholder="사용자 검색 (이름/역할/팀/권한)"
                                            />
                                        </label>
                                        {adminUsersLoading ? (
                                            <p className="text-xs text-slate-400 p-2">불러오는 중...</p>
                                        ) : adminUsers.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">사용자가 없습니다.</p>
                                        ) : filteredAdminUsers.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">검색 결과가 없습니다.</p>
                                        ) : (
                                            filteredAdminUsers.map((row) => (
                                                <button
                                                    key={row.id}
                                                    onClick={() => selectAdminUser(row)}
                                                    className={`w-full text-left rounded px-2 py-2 mb-1 border ${adminSelectedUserId === row.id ? 'bg-indigo-600/20 border-indigo-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                                                >
                                                    <p className="text-sm font-semibold text-slate-100">{row.name}</p>
                                                    <p className="text-[11px] text-slate-400">{row.role || 'Unassigned'} / {row.app_role}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{row.id}</p>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <label className="text-sm">
                                                이름
                                                <input
                                                    value={adminUserDraft.name}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, name: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="이름"
                                                />
                                            </label>
                                            <label className="text-sm">
                                                직무 역할
                                                <input
                                                    value={adminUserDraft.role}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, role: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="Frontend / Backend ..."
                                                />
                                            </label>
                                            <label className="text-sm">
                                                팀
                                                <input
                                                    value={adminUserDraft.team}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, team: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="팀명"
                                                />
                                            </label>
                                            <label className="text-sm">
                                                직군(job_family)
                                                <input
                                                    value={adminUserDraft.job_family}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, job_family: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="Engineering"
                                                />
                                            </label>
                                            <label className="text-sm">
                                                레벨
                                                <input
                                                    value={adminUserDraft.level}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, level: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="L3"
                                                />
                                            </label>
                                            <label className="text-sm">
                                                상태
                                                <select
                                                    value={adminUserDraft.status}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, status: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                >
                                                    {USER_STATUS_OPTIONS.map((status) => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </label>
                                            <label className="text-sm md:col-span-2">
                                                앱 권한(app_role)
                                                <select
                                                    value={adminUserDraft.app_role}
                                                    onChange={(e) => setAdminUserDraft((prev) => ({ ...prev, app_role: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                >
                                                    {APP_ROLE_OPTIONS.map((role) => (
                                                        <option key={role} value={role}>{role}</option>
                                                    ))}
                                                </select>
                                            </label>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                onClick={saveAdminUser}
                                                disabled={adminUserSaving || adminUserDeactivating}
                                                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                            >
                                                {adminUserSaving ? '저장 중...' : '사용자 저장'}
                                            </button>
                                            <button
                                                onClick={deactivateSelectedUser}
                                                disabled={adminUserSaving || adminUserDeactivating}
                                                className="px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                            >
                                                {adminUserDeactivating ? '처리 중...' : 'inactive 처리'}
                                            </button>
                                        </div>
                                        {adminUserStatus && (
                                            <p className={`text-sm ${adminUserStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                                {adminUserStatus.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-lg flex items-center gap-2">
                                        <Users className="w-5 h-5 text-cyan-300" /> Pre-user 스테이징
                                    </h2>
                                    <button
                                        onClick={loadAdminPreUsers}
                                        disabled={adminPreUsersLoading}
                                        className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                    >
                                        <RefreshCcw size={14} /> 새로고침
                                    </button>
                                </div>
                                {adminPreUsersError && (
                                    <p className="text-xs text-rose-300 mb-3">pre-user 조회 실패: {adminPreUsersError}</p>
                                )}
                                <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-4">
                                    <div className="bg-slate-900/70 border border-slate-700 rounded-lg p-2 max-h-[360px] overflow-y-auto">
                                        <label className="block p-2">
                                            <input
                                                value={adminPreUserQuery}
                                                onChange={(e) => setAdminPreUserQuery(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                                                placeholder="pre-user 검색 (이름/상태/연락처)"
                                            />
                                        </label>
                                        {adminPreUsersLoading ? (
                                            <p className="text-xs text-slate-400 p-2">불러오는 중...</p>
                                        ) : adminPreUsers.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">등록된 pre-user가 없습니다.</p>
                                        ) : filteredAdminPreUsers.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">검색 결과가 없습니다.</p>
                                        ) : (
                                            filteredAdminPreUsers.map((row) => (
                                                <button
                                                    key={row.id}
                                                    onClick={() => selectAdminPreUser(row)}
                                                    className={`w-full text-left rounded px-2 py-2 mb-1 border ${adminSelectedPreUserId === row.id ? 'bg-cyan-600/20 border-cyan-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                                                >
                                                    <p className="text-sm font-semibold text-slate-100">{row.display_name}</p>
                                                    <p className="text-[11px] text-slate-400">{row.status}{row.mapped_user_id ? ' / mapped' : ''}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{row.id}</p>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <p className="text-sm font-semibold mb-2">신규 pre-user 등록</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <label className="text-sm">
                                                    이름
                                                    <input
                                                        value={adminPreUserDraft.display_name}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, display_name: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        placeholder="홍길동"
                                                    />
                                                </label>
                                                <label className="text-sm">
                                                    상태
                                                    <select
                                                        value={adminPreUserDraft.status}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, status: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    >
                                                        {PRE_USER_STATUS_OPTIONS.map((status) => (
                                                            <option key={status} value={status}>{status}</option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label className="text-sm">
                                                    이메일
                                                    <input
                                                        value={adminPreUserDraft.email}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, email: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        placeholder="name@example.com"
                                                    />
                                                </label>
                                                <label className="text-sm">
                                                    전화번호
                                                    <input
                                                        value={adminPreUserDraft.phone}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, phone: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        placeholder="010-0000-0000"
                                                    />
                                                </label>
                                                <label className="text-sm">
                                                    external_ref
                                                    <input
                                                        value={adminPreUserDraft.external_ref}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, external_ref: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        placeholder="채용/외부 시스템 참조"
                                                    />
                                                </label>
                                                <label className="text-sm">
                                                    조직
                                                    <input
                                                        value={adminPreUserDraft.organization}
                                                        onChange={(e) => setAdminPreUserDraft((prev) => ({ ...prev, organization: e.target.value }))}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        placeholder="조직/소속"
                                                    />
                                                </label>
                                            </div>
                                            <div className="mt-3">
                                                <button
                                                    onClick={createAdminPreUser}
                                                    disabled={adminPreUserCreating}
                                                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold text-slate-950"
                                                >
                                                    {adminPreUserCreating ? '등록 중...' : 'pre-user 등록'}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <div className="flex items-center justify-between mb-2 gap-2">
                                                <p className="text-sm font-semibold flex items-center gap-2">
                                                    <Link2 size={16} className="text-cyan-300" /> 공개 설문 링크 관리
                                                </p>
                                                <button
                                                    onClick={() => Promise.all([
                                                        loadAdminPreUserPublicIntakeSummary(adminSelectedPreUserId),
                                                        loadAdminPreUserPublicSubmissionDetail(adminSelectedPreUserId),
                                                    ])}
                                                    disabled={!selectedAdminPreUser || adminPreUserPublicIntakeLoading || adminPreUserPublicSubmissionLoading}
                                                    className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                                >
                                                    <RefreshCcw size={14} /> 상태 조회
                                                </button>
                                            </div>
                                            {!selectedAdminPreUser ? (
                                                <p className="text-xs text-slate-400">공개 설문 링크를 관리할 pre-user를 왼쪽 목록에서 선택하세요.</p>
                                            ) : (
                                                <div className="space-y-3">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <label className="text-sm">
                                                            링크 만료 시간(시간)
                                                            <input
                                                                value={adminPreUserInviteExpiresHours}
                                                                onChange={(e) => setAdminPreUserInviteExpiresHours(e.target.value)}
                                                                className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                                inputMode="numeric"
                                                                placeholder="168"
                                                            />
                                                        </label>
                                                        <label className="text-sm">
                                                            허용 제출 횟수
                                                            <input
                                                                value={adminPreUserInviteMaxSubmissionCount}
                                                                onChange={(e) => setAdminPreUserInviteMaxSubmissionCount(e.target.value)}
                                                                className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                                inputMode="numeric"
                                                                placeholder="1"
                                                            />
                                                        </label>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        <button
                                                            onClick={issueAdminPreUserInvite}
                                                            disabled={adminPreUserInviteIssuing || Boolean(selectedAdminPreUser.mapped_user_id)}
                                                            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold text-slate-950"
                                                        >
                                                            {adminPreUserInviteIssuing ? '발급 중...' : '공개 링크 발급'}
                                                        </button>
                                                        <button
                                                            onClick={revokeAdminPreUserInvite}
                                                            disabled={
                                                                !adminPreUserPublicIntakeSummary?.invite?.id
                                                                || adminPreUserInviteRevoking
                                                                || ['revoked', 'expired'].includes(adminPreUserPublicIntakeSummary?.invite?.status)
                                                            }
                                                            className="px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                                        >
                                                            {adminPreUserInviteRevoking ? '회수 중...' : '공개 링크 회수'}
                                                        </button>
                                                        <button
                                                            onClick={copyAdminPreUserInviteLink}
                                                            disabled={!activeIssuedInvite?.plainToken}
                                                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold flex items-center gap-2"
                                                        >
                                                            <Copy size={14} /> 발급 직후 링크 복사
                                                        </button>
                                                    </div>

                                                    {activeIssuedInvite && (
                                                        <div className="rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100 space-y-1">
                                                            <p>방금 발급된 링크입니다. 새로고침 후에는 토큰을 다시 볼 수 없습니다.</p>
                                                            <p className="break-all">URL: {activeIssuedInvite.url || '-'}</p>
                                                            <p className="break-all text-cyan-200/80">token: {activeIssuedInvite.plainToken || '-'}</p>
                                                            <p className="text-cyan-200/80">만료: {formatDateTime(activeIssuedInvite.expiresAt)}</p>
                                                        </div>
                                                    )}

                                                    {adminPreUserPublicIntakeLoading ? (
                                                        <p className="text-xs text-slate-400">공개 설문 상태 조회 중...</p>
                                                    ) : adminPreUserPublicIntakeError ? (
                                                        <p className="text-xs text-rose-300">상태 조회 실패: {adminPreUserPublicIntakeError}</p>
                                                    ) : (
                                                        <div className="space-y-3">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                                                <div className="bg-slate-800 border border-slate-700 rounded px-3 py-2 space-y-1">
                                                                    <p className="text-slate-400">현재 invite 상태</p>
                                                                    <p className="text-slate-100 font-semibold">
                                                                        {PUBLIC_INTAKE_STATUS_LABELS[adminPreUserPublicIntakeSummary?.invite?.status] || adminPreUserPublicIntakeSummary?.invite?.status || '없음'}
                                                                    </p>
                                                                    <p className="text-slate-500">만료: {formatDateTime(adminPreUserPublicIntakeSummary?.invite?.expires_at)}</p>
                                                                    <p className="text-slate-500">
                                                                        제출 수: {adminPreUserPublicIntakeSummary?.invite?.submission_count ?? 0}
                                                                        {' / '}
                                                                        {adminPreUserPublicIntakeSummary?.invite?.max_submission_count ?? 0}
                                                                    </p>
                                                                </div>
                                                                <div className="bg-slate-800 border border-slate-700 rounded px-3 py-2 space-y-1">
                                                                    <p className="text-slate-400">최근 staging preview</p>
                                                                    <p className="text-slate-100 font-semibold">
                                                                        X {formatMetricValue(adminPreUserPublicIntakeSummary?.latest_self_scores?.x_score)}
                                                                        {' / '}
                                                                        Y {formatMetricValue(adminPreUserPublicIntakeSummary?.latest_self_scores?.y_score)}
                                                                    </p>
                                                                    <p className="text-slate-500">운영 점수 자동 반영 없음</p>
                                                                    <p className="text-slate-500">
                                                                        최근 제출: {formatDateTime(adminPreUserPublicIntakeSummary?.latest_submission?.submitted_at)}
                                                                    </p>
                                                                    <p className="text-slate-500">
                                                                        AX 응답: {adminPreUserPublicIntakeSummary?.latest_submission?.ax_observation_count ?? 0}
                                                                    </p>
                                                                    <p className="text-slate-500">
                                                                        누적 제출: {adminPreUserPublicIntakeSummary?.submission_count_total ?? 0}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="bg-slate-800 border border-slate-700 rounded px-3 py-3 space-y-3 text-xs">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <p className="text-sm font-semibold text-slate-100">최근 제출 원문 / 핵심 요약</p>
                                                                    {adminPreUserPublicSubmissionLoading && (
                                                                        <p className="text-slate-500">불러오는 중...</p>
                                                                    )}
                                                                </div>
                                                                {adminPreUserPublicSubmissionError ? (
                                                                    <p className="text-rose-300">제출 상세 조회 실패: {adminPreUserPublicSubmissionError}</p>
                                                                ) : !adminPreUserPublicSubmissionDetail?.submission ? (
                                                                    <p className="text-slate-500">아직 self 제출 원문이 없습니다.</p>
                                                                ) : (
                                                                    <div className="space-y-3">
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                            <div className="bg-slate-900 border border-slate-700 rounded px-3 py-2 space-y-1">
                                                                                <p className="text-slate-400">응답자 / 제출 메타</p>
                                                                                <p className="text-slate-100 font-semibold">
                                                                                    {adminPreUserPublicSubmissionDetail.submission.respondent_name || '-'}
                                                                                </p>
                                                                                <p className="text-slate-500">
                                                                                    제출 #{adminPreUserPublicSubmissionDetail.submission.submission_no || '-'}
                                                                                    {' · '}
                                                                                    {formatDateTime(adminPreUserPublicSubmissionDetail.submission.submitted_at)}
                                                                                </p>
                                                                                <p className="text-slate-500">
                                                                                    문항 {adminPreUserPublicSubmissionDetail.submission.survey_answer_count ?? 0}
                                                                                    {' / '}스킬 {adminPreUserPublicSubmissionDetail.submission.skill_item_count ?? 0}
                                                                                    {' / '}AX {adminPreUserPublicSubmissionDetail.submission.ax_observation_count ?? 0}
                                                                                </p>
                                                                            </div>
                                                                            <div className="bg-slate-900 border border-slate-700 rounded px-3 py-2 space-y-1">
                                                                                <p className="text-slate-400">내부 검토용 preview</p>
                                                                                <p className="text-slate-100 font-semibold">
                                                                                    X {formatMetricValue(adminPreUserPublicSubmissionDetail.submission.preview_x_score)}
                                                                                    {' / '}
                                                                                    Y {formatMetricValue(adminPreUserPublicSubmissionDetail.submission.preview_y_score)}
                                                                                </p>
                                                                                <p className="text-slate-500">운영 점수 자동 반영 없음</p>
                                                                                <p className="text-slate-500">
                                                                                    상태: {adminPreUserPublicSubmissionDetail.submission.status || '-'}
                                                                                </p>
                                                                                <p className="text-slate-500 break-all">
                                                                                    summary: {adminPreUserPublicSubmissionDetail.submission.skill_summary || 'public intake self submission'}
                                                                                </p>
                                                                            </div>
                                                                        </div>

                                                                        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-3">
                                                                            <div className="bg-slate-900 border border-slate-700 rounded px-3 py-2">
                                                                                <p className="text-slate-400 mb-2">설문 응답 원문</p>
                                                                                {Array.isArray(adminPreUserPublicSubmissionDetail.responses) && adminPreUserPublicSubmissionDetail.responses.length > 0 ? (
                                                                                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                                                                        {adminPreUserPublicSubmissionDetail.responses.map((item) => (
                                                                                            <div key={`${item.question_id}-${item.order_index}`} className="rounded border border-slate-700 bg-slate-950 px-2 py-2">
                                                                                                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                                                                                                    <p className="text-slate-200 font-medium">{item.prompt_text || item.category || 'question'}</p>
                                                                                                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                                                                                                        {[item.domain_key, item.construct_key].filter(Boolean).join(' / ') || item.category || 'legacy'}
                                                                                                    </p>
                                                                                                </div>
                                                                                                <p className="text-slate-400 mt-1">1쪽: {item.prompt_left}</p>
                                                                                                <p className="text-slate-500">5쪽: {item.prompt_right}</p>
                                                                                                {item.interpretation_note ? (
                                                                                                    <p className="text-amber-100/80 mt-1">{item.interpretation_note}</p>
                                                                                                ) : null}
                                                                                                <p className="text-cyan-200 mt-1">응답값: {item.value}</p>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                ) : (
                                                                                    <p className="text-slate-500">응답 원문이 없습니다.</p>
                                                                                )}
                                                                            </div>
                                                                            <div className="bg-slate-900 border border-slate-700 rounded px-3 py-2">
                                                                                <p className="text-slate-400 mb-2">스킬 입력 원문</p>
                                                                                {Array.isArray(adminPreUserPublicSubmissionDetail.skills) && adminPreUserPublicSubmissionDetail.skills.length > 0 ? (
                                                                                    <div className="flex flex-wrap gap-2">
                                                                                        {adminPreUserPublicSubmissionDetail.skills.map((item) => (
                                                                                            <span
                                                                                                key={`${item.tag}-${item.proficiency}`}
                                                                                                className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-cyan-100"
                                                                                            >
                                                                                                {item.tag}
                                                                                                <span className="text-cyan-200/80">{item.proficiency}/10</span>
                                                                                            </span>
                                                                                        ))}
                                                                                    </div>
                                                                                ) : (
                                                                                    <p className="text-slate-500">스킬 원문이 없습니다.</p>
                                                                                )}
                                                                            </div>
                                                                        </div>

                                                                        <div className="bg-slate-900 border border-slate-700 rounded px-3 py-2">
                                                                            <p className="text-slate-400 mb-2">AI/AX self observation 원문</p>
                                                                            {Array.isArray(adminPreUserPublicSubmissionDetail.ax_observations) && adminPreUserPublicSubmissionDetail.ax_observations.length > 0 ? (
                                                                                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                                                                    {adminPreUserPublicSubmissionDetail.ax_observations.map((item) => (
                                                                                        <div key={item.capability_key} className="rounded border border-slate-700 bg-slate-950 px-2 py-2">
                                                                                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                                                                                                <p className="text-slate-200 font-medium">{item.prompt_text || item.capability_key}</p>
                                                                                                <p className="text-emerald-200">{item.value}/5</p>
                                                                                            </div>
                                                                                            <p className="text-slate-500 mt-1 break-all">{item.capability_key}</p>
                                                                                            {item.evidence_note ? (
                                                                                                <p className="text-slate-400 mt-1">사례: {item.evidence_note}</p>
                                                                                            ) : (
                                                                                                <p className="text-slate-600 mt-1">사례 메모 없음</p>
                                                                                            )}
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            ) : (
                                                                                <p className="text-slate-500">AI/AX self observation 원문이 없습니다.</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <p className="text-sm font-semibold mb-2">계정 매핑</p>
                                            {!selectedAdminPreUser ? (
                                                <p className="text-xs text-slate-400">매핑할 pre-user를 왼쪽 목록에서 선택하세요.</p>
                                            ) : (
                                                <div className="space-y-2">
                                                    <div className="text-xs text-slate-300">
                                                        <p>선택: {selectedAdminPreUser.display_name}</p>
                                                        <p>상태: {selectedAdminPreUser.status}</p>
                                                        <p>현재 매핑: {selectedAdminPreUser.mapped_user_id || '-'}</p>
                                                    </div>
                                                    <label className="block text-sm">
                                                        연결할 사용자 계정
                                                        <select
                                                            value={adminPreUserMapTargetUserId}
                                                            onChange={(e) => setAdminPreUserMapTargetUserId(e.target.value)}
                                                            className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                        >
                                                            <option value="">사용자 선택</option>
                                                            {adminUsers.map((row) => (
                                                                <option key={row.id} value={row.id}>
                                                                    {row.name} ({row.app_role}) - {row.id}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </label>
                                                    <label className="block text-sm">
                                                        매핑 사유(선택)
                                                        <input
                                                            value={adminPreUserMapReason}
                                                            onChange={(e) => setAdminPreUserMapReason(e.target.value)}
                                                            className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                            placeholder="예: 본인 계정 활성화 완료"
                                                        />
                                                    </label>
                                                    <button
                                                        onClick={mapAdminPreUser}
                                                        disabled={!selectedAdminPreUser || adminPreUserMapping || Boolean(selectedAdminPreUser.mapped_user_id)}
                                                        className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                                    >
                                                        {adminPreUserMapping ? '매핑 중...' : '계정 매핑 실행'}
                                                    </button>
                                                </div>
                                            )}

                                            <div className="mt-3">
                                                <p className="text-xs text-slate-400 mb-1">최근 매핑 이력</p>
                                                {adminPreUserHistoryLoading ? (
                                                    <p className="text-xs text-slate-400">이력 조회 중...</p>
                                                ) : adminPreUserHistoryError ? (
                                                    <p className="text-xs text-rose-300">이력 조회 실패: {adminPreUserHistoryError}</p>
                                                ) : adminPreUserHistory.length === 0 ? (
                                                    <p className="text-xs text-slate-500">이력이 없습니다.</p>
                                                ) : (
                                                    <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                                                        {adminPreUserHistory.map((item) => (
                                                            <div key={item.id} className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1.5">
                                                                <p className="text-slate-200">
                                                                    {new Date(item.mapped_at).toLocaleString('ko-KR')}
                                                                </p>
                                                                <p className="text-slate-400">
                                                                    {item.previous_user_id || '-'} → {item.mapped_user_id}
                                                                </p>
                                                                <p className="text-slate-500">{item.reason || '-'}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {adminPreUserStatus && (
                                                <p className={`mt-2 text-sm ${adminPreUserStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                                    {adminPreUserStatus.message}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-lg flex items-center gap-2">
                                        <Users className="w-5 h-5 text-emerald-400" /> 실제 운영 팀 관리
                                    </h2>
                                    <button
                                        onClick={loadAdminTeams}
                                        disabled={adminTeamsLoading}
                                        className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                    >
                                        <RefreshCcw size={14} /> 새로고침
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 mb-4">
                                    이 영역은 실제 저장된 운영 팀을 관리합니다. 대시보드 조합은 저장 버튼을 누르기 전까지 로컬 시뮬레이션 상태로 유지됩니다.
                                </p>
                                {adminTeamsError && (
                                    <p className="text-xs text-rose-300 mb-3">팀 조회 실패: {adminTeamsError}</p>
                                )}
                                <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-4">
                                    <div className="bg-slate-900/70 border border-slate-700 rounded-lg p-2 max-h-[360px] overflow-y-auto">
                                        <label className="block p-2">
                                            <input
                                                value={adminTeamQuery}
                                                onChange={(e) => setAdminTeamQuery(e.target.value)}
                                                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                                                placeholder="팀 검색 (이름/상태/목적)"
                                            />
                                        </label>
                                        {adminTeamsLoading ? (
                                            <p className="text-xs text-slate-400 p-2">불러오는 중...</p>
                                        ) : adminTeams.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">팀이 없습니다.</p>
                                        ) : filteredAdminTeams.length === 0 ? (
                                            <p className="text-xs text-slate-400 p-2">검색 결과가 없습니다.</p>
                                        ) : (
                                            filteredAdminTeams.map((row) => (
                                                <button
                                                    key={row.id}
                                                    onClick={() => selectAdminTeam(row)}
                                                    className={`w-full text-left rounded px-2 py-2 mb-1 border ${adminSelectedTeamId === row.id ? 'bg-emerald-600/20 border-emerald-500' : 'bg-slate-800 border-slate-700 hover:border-slate-500'}`}
                                                >
                                                    <p className="text-sm font-semibold text-slate-100">{row.name}</p>
                                                    <p className="text-[11px] text-slate-400">{row.status}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">{row.id}</p>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <label className="text-sm">
                                                팀 이름
                                                <input
                                                    value={adminTeamDraft.name}
                                                    onChange={(e) => setAdminTeamDraft((prev) => ({ ...prev, name: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="예: Growth Team"
                                                />
                                            </label>
                                            <label className="text-sm">
                                                상태
                                                <select
                                                    value={adminTeamDraft.status}
                                                    onChange={(e) => setAdminTeamDraft((prev) => ({ ...prev, status: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                >
                                                    {TEAM_STATUS_OPTIONS.map((status) => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </label>
                                            <label className="text-sm md:col-span-2">
                                                목적
                                                <input
                                                    value={adminTeamDraft.purpose}
                                                    onChange={(e) => setAdminTeamDraft((prev) => ({ ...prev, purpose: e.target.value }))}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm"
                                                    placeholder="팀 목적"
                                                />
                                            </label>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                onClick={submitCreateTeam}
                                                disabled={adminTeamCreating || adminTeamSaving || adminTeamMemberSubmitting}
                                                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                            >
                                                {adminTeamCreating ? '생성 중...' : '팀 생성'}
                                            </button>
                                            <button
                                                onClick={saveSelectedTeam}
                                                disabled={adminTeamCreating || adminTeamSaving || adminTeamMemberSubmitting}
                                                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                            >
                                                {adminTeamSaving ? '저장 중...' : '팀 저장'}
                                            </button>
                                        </div>

                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <p className="text-sm font-semibold mb-2">팀 멤버 관리</p>
                                            <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_auto] gap-2 items-end">
                                                <label className="text-xs">
                                                    사용자 선택
                                                    <select
                                                        value={adminTeamMemberUserId}
                                                        onChange={(e) => setAdminTeamMemberUserId(e.target.value)}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                    >
                                                        <option value="">사용자 선택</option>
                                                        {adminUsers.map((row) => (
                                                            <option key={row.id} value={row.id}>
                                                                {row.name} ({row.role || 'Unassigned'})
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label className="text-xs">
                                                    팀 역할
                                                    <input
                                                        value={adminTeamMemberRole}
                                                        onChange={(e) => setAdminTeamMemberRole(e.target.value)}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                        placeholder="member / manager"
                                                    />
                                                </label>
                                                <button
                                                    onClick={addSelectedMemberToTeam}
                                                    disabled={adminTeamMemberSubmitting || adminTeamMemberRemovingId !== ''}
                                                    className="h-10 px-3 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold"
                                                >
                                                    {adminTeamMemberSubmitting ? '반영 중...' : '멤버 반영'}
                                                </button>
                                            </div>
                                            {adminTeamMembersError && (
                                                <p className="text-xs text-rose-300 mt-2">{adminTeamMembersError}</p>
                                            )}
                                            <div className="mt-3 space-y-2 max-h-40 overflow-y-auto pr-1">
                                                {adminTeamMembersLoading ? (
                                                    <p className="text-xs text-slate-400">멤버 조회 중...</p>
                                                ) : adminTeamMembers.length === 0 ? (
                                                    <p className="text-xs text-slate-400">활성 멤버가 없습니다.</p>
                                                ) : (
                                                    adminTeamMembers.map((member) => (
                                                        <div key={member.id} className="flex items-center justify-between bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                            <div>
                                                                <p className="text-sm text-slate-100">{member.profiles?.name ?? member.user_id}</p>
                                                                <p className="text-[11px] text-slate-400">{member.role_in_team || 'member'}</p>
                                                            </div>
                                                            <button
                                                                onClick={() => removeMemberFromTeam(member.user_id)}
                                                                disabled={adminTeamMemberRemovingId === member.user_id}
                                                                className="text-xs px-2 py-1 rounded bg-rose-600/80 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {adminTeamMemberRemovingId === member.user_id ? '제외 중...' : '제외'}
                                                            </button>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div>
                                                    <p className="text-sm font-semibold">프로젝트 유형/역할 배치 권고</p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        Type A-F, 역할 공백, 보강 역할을 관리자 전용 프리뷰로 확인합니다. 결과 저장 없음.
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => setAdminFdeAxes({ ...FDE_PROJECT_AXIS_DEFAULTS })}
                                                    className="px-2.5 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600"
                                                >
                                                    초기화
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 mb-3">
                                                {Object.entries(FDE_PROJECT_AXIS_LABELS).map(([axisKey, label]) => (
                                                    <label key={axisKey} className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                        <span className="block text-slate-200 font-semibold">{label}</span>
                                                        <span className="block text-[11px] text-slate-500 mb-1">{FDE_PROJECT_AXIS_HELPERS[axisKey]}</span>
                                                        <select
                                                            value={adminFdeAxes[axisKey]}
                                                            onChange={(e) => setAdminFdeAxes((prev) => ({ ...prev, [axisKey]: e.target.value }))}
                                                            className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                                                        >
                                                            {AXIS_LEVELS.map((level) => (
                                                                <option key={level} value={level}>{level}</option>
                                                            ))}
                                                        </select>
                                                    </label>
                                                ))}
                                            </div>

                                            <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-3">
                                                <div className="bg-slate-800 border border-slate-700 rounded p-3">
                                                    <p className="text-xs text-slate-400 mb-1">프로젝트 유형</p>
                                                    <p className="text-lg font-bold text-cyan-200">{adminFdeClassification.primaryType}</p>
                                                    <p className="text-sm text-slate-100">{adminFdeClassification.primaryTypeLabel}</p>
                                                    <p className="text-xs text-slate-400 mt-2">
                                                        보조유형: {adminFdeClassification.secondaryType || '-'} / 신뢰도: {adminFdeClassification.confidence}
                                                    </p>
                                                    <p className="text-xs text-amber-200 mt-2">{adminFdeClassification.riskNote}</p>
                                                </div>

                                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                                                    <div className="bg-slate-800 border border-slate-700 rounded p-3">
                                                        <p className="text-xs text-slate-400 mb-2">필수 역할</p>
                                                        <div className="space-y-1">
                                                            {adminFdeClassification.requiredRoles.map((roleKey) => {
                                                                const missing = adminFdeCoverage.missingRequiredRoles.includes(roleKey);
                                                                return (
                                                                    <div
                                                                        key={roleKey}
                                                                        className={`text-xs rounded px-2 py-1 border ${missing ? 'border-rose-500/50 bg-rose-500/10 text-rose-100' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'}`}
                                                                    >
                                                                        {formatFdeRoleLabel(roleKey)}
                                                                        {' '}
                                                                        {missing ? '부족' : '확인'}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div className="bg-slate-800 border border-slate-700 rounded p-3">
                                                        <p className="text-xs text-slate-400 mb-2">권장 보강 역할</p>
                                                        <div className="space-y-1">
                                                            {adminFdeClassification.recommendedSupportRoles.map((roleKey) => {
                                                                const missing = adminFdeCoverage.missingSupportRoles.includes(roleKey);
                                                                return (
                                                                    <div
                                                                        key={roleKey}
                                                                        className={`text-xs rounded px-2 py-1 border ${missing ? 'border-amber-500/50 bg-amber-500/10 text-amber-100' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'}`}
                                                                    >
                                                                        {formatFdeRoleLabel(roleKey)}
                                                                        {' '}
                                                                        {missing ? '검토' : '확인'}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                    <div className="bg-slate-800 border border-slate-700 rounded p-3">
                                                        <p className="text-xs text-slate-400 mb-2">현재 팀 역할 신호</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {Object.entries(FDE_ROLE_DEFINITIONS).map(([roleKey, meta]) => {
                                                                const count = adminFdeCoverage.roleCounts[roleKey] ?? 0;
                                                                return (
                                                                    <span
                                                                        key={roleKey}
                                                                        className={`text-[11px] px-2 py-1 rounded border ${count > 0 ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-100' : 'border-slate-700 bg-slate-900 text-slate-500'}`}
                                                                    >
                                                                        {meta.shortLabel} {count}
                                                                    </span>
                                                                );
                                                            })}
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 mt-2">
                                                            내부 `role_in_team` 기준
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-3 bg-slate-950/70 border border-slate-700 rounded px-3 py-2">
                                                <p className="text-xs text-slate-400 mb-1">Guardrails</p>
                                                <p className="text-xs text-slate-300">
                                                    자동 역할 배정, public intake 문항 확장, participant-facing FDE 라벨, 운영 `matrix_scores` 동기화는 비활성 상태입니다.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3">
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <p className="text-sm font-semibold">팀 시너지 리포트 v1</p>
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        onClick={() => loadAdminTeamSynergy(adminSelectedTeamId)}
                                                        disabled={!adminSelectedTeamId || adminTeamSynergyLoading}
                                                        className="px-2.5 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {adminTeamSynergyLoading ? '조회 중...' : '리포트 새로고침'}
                                                    </button>
                                                    <button
                                                        onClick={recomputeAdminTeamSynergy}
                                                        disabled={!adminSelectedTeamId || adminTeamSynergyRecomputing}
                                                        className="px-2.5 py-1.5 text-xs rounded bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        {adminTeamSynergyRecomputing ? '재계산 중...' : '재계산/저장'}
                                                    </button>
                                                    <button
                                                        onClick={exportAdminTeamSynergyJson}
                                                        disabled={!adminTeamSynergyReport}
                                                        className="px-2.5 py-1.5 text-xs rounded bg-emerald-600/90 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        JSON 내보내기
                                                    </button>
                                                    <button
                                                        onClick={exportAdminTeamSynergyFeedbackLogJson}
                                                        disabled={adminTeamSynergyFeedbackLog.length === 0}
                                                        className="px-2.5 py-1.5 text-xs rounded bg-cyan-600/90 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        피드백 로그 내보내기
                                                    </button>
                                                </div>
                                            </div>

                                            <label className="block text-xs mb-3">
                                                재계산 사유(선택)
                                                <input
                                                    value={adminTeamSynergyReason}
                                                    onChange={(e) => setAdminTeamSynergyReason(e.target.value)}
                                                    className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                    placeholder="예: 분기별 팀 구성 재평가"
                                                />
                                            </label>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                                                <label className="block text-xs">
                                                    운영 피드백 카테고리
                                                    <select
                                                        value={adminTeamSynergyFeedbackCategory}
                                                        onChange={(e) => setAdminTeamSynergyFeedbackCategory(e.target.value)}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                    >
                                                        {TEAM_SYNERGY_FEEDBACK_CATEGORIES.map((item) => (
                                                            <option key={item.value} value={item.value}>{item.label}</option>
                                                        ))}
                                                    </select>
                                                </label>
                                                <label className="block text-xs">
                                                    운영 피드백 메모(선택)
                                                    <input
                                                        value={adminTeamSynergyFeedbackNote}
                                                        onChange={(e) => setAdminTeamSynergyFeedbackNote(e.target.value)}
                                                        className="mt-1 w-full bg-slate-900 border border-slate-700 rounded px-2 py-2 text-sm"
                                                        placeholder="예: W_BALANCE_LOW 기준 40 -> 45 검토 필요"
                                                    />
                                                </label>
                                            </div>

                                            {adminTeamSynergyError && (
                                                <p className="text-xs text-rose-300 mb-2">리포트 조회 실패: {adminTeamSynergyError}</p>
                                            )}

                                            {!adminTeamSynergyReport ? (
                                                <p className="text-xs text-slate-400">팀 선택 후 리포트를 조회하세요.</p>
                                            ) : (
                                                <div className="space-y-3">
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                            <p className="text-slate-400">총점</p>
                                                            <p className="text-slate-100 font-semibold">{adminTeamReportScore.score_total ?? 0}점</p>
                                                        </div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                            <p className="text-slate-400">분면 균형</p>
                                                            <p className="text-slate-100 font-semibold">{adminTeamReportScore.balance_index ?? 0}점</p>
                                                        </div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                            <p className="text-slate-400">역할 다양성</p>
                                                            <p className="text-slate-100 font-semibold">{adminTeamReportScore.role_diversity ?? 0}점</p>
                                                        </div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                            <p className="text-slate-400">심리적 안전</p>
                                                            <p className="text-slate-100 font-semibold">{adminTeamReportScore.psychological_safety_proxy ?? 0}점</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5">Q1: {adminTeamReportQuadrant.q1 ?? 0}</div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5">Q2: {adminTeamReportQuadrant.q2 ?? 0}</div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5">Q3: {adminTeamReportQuadrant.q3 ?? 0}</div>
                                                        <div className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5">Q4: {adminTeamReportQuadrant.q4 ?? 0}</div>
                                                    </div>

                                                    <div className="text-xs text-slate-300">
                                                        <p>생성 시각: {adminTeamReportGeneratedAt}</p>
                                                        <p>버전: {adminTeamSynergyReport?.report_version ?? '-'}</p>
                                                        <p>팀: {selectedAdminTeam?.name ?? '-'} / 인원: {adminTeamSynergyReport?.team?.member_count ?? 0}</p>
                                                    </div>

                                                    <div className="bg-slate-800 border border-slate-700 rounded p-2">
                                                        <p className="text-xs text-slate-400 mb-1">인사이트</p>
                                                        <p className="text-sm text-indigo-200">{adminTeamSynergyReport?.insight_summary || '-'}</p>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <p className="text-xs text-slate-400">
                                                            Warnings
                                                            {' '}
                                                            (high {adminTeamWarningSummary.high} / medium {adminTeamWarningSummary.medium})
                                                        </p>
                                                        {adminTeamReportWarnings.length === 0 ? (
                                                            <p className="text-xs text-emerald-300">경고 없음</p>
                                                        ) : (
                                                            adminTeamReportWarnings.map((warning) => (
                                                                <div key={warning.warning_id} className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-2">
                                                                    <p className={`${warning.severity === 'high' ? 'text-rose-300' : 'text-amber-300'} font-semibold`}>
                                                                        {warning.warning_id}
                                                                        {' '}
                                                                        ({TEAM_SYNERGY_WARNING_SEVERITY_LABELS[warning.severity] ?? warning.severity})
                                                                    </p>
                                                                    <p className="text-slate-400">
                                                                        지표:
                                                                        {' '}
                                                                        {TEAM_SYNERGY_WARNING_METRIC_LABELS[warning.metric_key] ?? warning.metric_key ?? '-'}
                                                                        {' '}
                                                                        (
                                                                        {formatMetricValue(getWarningMetricValue(adminTeamSynergyReport, warning.metric_key))}
                                                                        )
                                                                    </p>
                                                                    <p className="text-slate-200">{warning.message}</p>
                                                                    <p className="text-slate-400">{warning.suggested_action}</p>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-3">
                                                <p className="text-xs text-slate-400 mb-1">최근 이력</p>
                                                {adminTeamSynergyLoading ? (
                                                    <p className="text-xs text-slate-400">이력 조회 중...</p>
                                                ) : adminTeamSynergyHistory.length === 0 ? (
                                                    <p className="text-xs text-slate-500">이력이 없습니다.</p>
                                                ) : (
                                                    <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                                                        {adminTeamSynergyHistory.map((item) => (
                                                            <div key={item.id} className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1.5">
                                                                <p className="text-slate-200">
                                                                    {new Date(item.created_at).toLocaleString('ko-KR')} / 총점 {item.score_total}
                                                                </p>
                                                                <p className="text-slate-400">{item.reason || '-'}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-3">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <p className="text-xs text-slate-400">
                                                        운영 피드백 로그 (최근 {Math.min(adminTeamSynergyFeedbackLog.length, 5)} / 전체 {adminTeamSynergyFeedbackLog.length})
                                                    </p>
                                                    <button
                                                        onClick={clearAdminTeamSynergyFeedbackLog}
                                                        disabled={adminTeamSynergyFeedbackLog.length === 0}
                                                        className="px-2 py-1 text-[11px] rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        로그 초기화
                                                    </button>
                                                </div>
                                                {adminTeamSynergyFeedbackLog.length === 0 ? (
                                                    <p className="text-xs text-slate-500">아직 기록된 피드백 로그가 없습니다.</p>
                                                ) : (
                                                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                                                        {adminTeamSynergyFeedbackLog.slice(0, 5).map((entry) => (
                                                            <div key={entry.id} className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-1.5">
                                                                <p className="text-slate-200">
                                                                    {new Date(entry.recorded_at).toLocaleString('ko-KR')}
                                                                    {' / '}
                                                                    {entry.team_name || entry.team_id || '-'}
                                                                    {' / '}
                                                                    {entry.category}
                                                                </p>
                                                                <p className="text-slate-400">
                                                                    총점 {formatMetricValue(entry.score_total)} / 경고 {formatMetricValue(entry.warning_total)}건
                                                                </p>
                                                                <p className="text-slate-400">{entry.note || '-'}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-3 bg-slate-900/70 border border-slate-700 rounded p-2">
                                                <p className="text-xs text-slate-400 mb-1">
                                                    v1.2 튜닝 권고 (최근 {adminTeamFeedbackSummary.recentCount}건, 평균 총점 {formatMetricValue(adminTeamFeedbackSummary.avgScoreTotal)})
                                                </p>
                                                <div className="flex flex-wrap gap-1 mb-2">
                                                    {TEAM_SYNERGY_FEEDBACK_CATEGORIES.map((item) => (
                                                        <span key={item.value} className="text-[11px] px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                                                            {item.label}: {adminTeamFeedbackSummary.counts[item.value] ?? 0}
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="space-y-1">
                                                    {adminTeamTuningRecommendations.map((entry, index) => (
                                                        <p
                                                            key={`${entry.level}_${index}`}
                                                            className={`text-xs ${
                                                                entry.level === 'high'
                                                                    ? 'text-rose-300'
                                                                    : entry.level === 'medium'
                                                                        ? 'text-amber-300'
                                                                        : entry.level === 'good'
                                                                            ? 'text-emerald-300'
                                                                            : 'text-slate-300'
                                                            }`}
                                                        >
                                                            - {entry.message}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>

                                            {adminTeamSynergyStatus && (
                                                <p className={`mt-2 text-sm ${adminTeamSynergyStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                                    {adminTeamSynergyStatus.message}
                                                </p>
                                            )}
                                        </div>

                                        {adminTeamStatus && (
                                            <p className={`text-sm ${adminTeamStatus.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
                                                {adminTeamStatus.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="font-bold text-lg flex items-center gap-2">
                                        <ClipboardList className="w-5 h-5 text-indigo-300" /> 감사 로그
                                    </h2>
                                    <button
                                        onClick={loadAdminAudit}
                                        disabled={adminAuditLoading}
                                        className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                    >
                                        <RefreshCcw size={14} /> 새로고침
                                    </button>
                                </div>
                                {adminAuditError && (
                                    <p className="text-xs text-rose-300 mb-3">감사 로그 조회 실패: {adminAuditError}</p>
                                )}
                                <label className="block mb-3">
                                    <input
                                        value={adminAuditQuery}
                                        onChange={(e) => setAdminAuditQuery(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs"
                                        placeholder="감사 로그 검색 (action/target/reason/actor)"
                                    />
                                </label>
                                <div className="overflow-x-auto border border-slate-700 rounded-lg">
                                    <table className="w-full text-xs">
                                        <thead className="bg-slate-900 text-slate-300">
                                            <tr>
                                                <th className="text-left px-3 py-2">시각</th>
                                                <th className="text-left px-3 py-2">액션</th>
                                                <th className="text-left px-3 py-2">대상</th>
                                                <th className="text-left px-3 py-2">사유</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {adminAuditLoading ? (
                                                <tr>
                                                    <td colSpan="4" className="px-3 py-3 text-slate-400">불러오는 중...</td>
                                                </tr>
                                            ) : adminAuditLogs.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-3 py-3 text-slate-400">로그가 없습니다.</td>
                                                </tr>
                                            ) : filteredAdminAuditLogs.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-3 py-3 text-slate-400">검색 결과가 없습니다.</td>
                                                </tr>
                                            ) : (
                                                filteredAdminAuditLogs.map((log) => (
                                                    <tr key={log.id} className="border-t border-slate-700">
                                                        <td className="px-3 py-2 text-slate-300">
                                                            {new Date(log.created_at).toLocaleString('ko-KR')}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-100">{log.action}</span>
                                                        </td>
                                                        <td className="px-3 py-2 text-slate-300">
                                                            {log.target_type}:{' '}
                                                            <span className="text-slate-400">{log.target_id}</span>
                                                        </td>
                                                        <td className="px-3 py-2 text-slate-300">{log.reason || '-'}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </>
                    )}
                </main>
            )}
        </div>
    );
}
