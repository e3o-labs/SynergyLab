// Pure helpers for the admin console: option lists, edit drafts and the
// free-text search used by every admin list. Unit-tested in adminConsoleModel.test.mjs.

export const USER_STATUS_OPTIONS = ['active', 'inactive', 'leave'];
export const APP_ROLE_OPTIONS = ['user', 'registrar', 'manager', 'admin'];
export const TEAM_STATUS_OPTIONS = ['active', 'inactive', 'archived'];
export const PRE_USER_STATUS_OPTIONS = ['draft', 'staged'];
export const PUBLIC_INTAKE_STATUS_LABELS = {
    issued: '발급됨',
    opened: '열람됨',
    submitted: '제출완료',
    expired: '만료',
    revoked: '회수됨',
};

export const DASHBOARD_TEAM_DRAFT_DEFAULT = { name: '', purpose: '', status: 'active' };
export const DASHBOARD_TEAM_SOURCE_DEFAULT = { kind: 'simulation', teamId: '', teamName: '' };

// Fields each admin list searches, in the order they were matched before.
export const ADMIN_SEARCH_FIELDS = {
    users: ['name', 'role', 'team', 'app_role', 'id'],
    teams: ['name', 'status', 'purpose', 'id'],
    preUsers: ['display_name', 'email', 'phone', 'external_ref', 'organization', 'status', 'id'],
    auditLogs: ['action', 'target_type', 'target_id', 'reason', 'actor_id'],
};

// Case-insensitive substring match on any of `fields`. An empty query returns
// the original array (same reference), so memoised consumers don't re-render.
export const filterRowsByQuery = (rows, query, fields) => {
    const needle = String(query ?? '').trim().toLowerCase();
    if (!needle) return rows;
    return (rows || []).filter((row) => fields
        .map((field) => row?.[field])
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle)));
};

export const buildAdminUserDraft = (row) => ({
    name: row?.name ?? '',
    role: row?.role ?? '',
    team: row?.team ?? '',
    job_family: row?.job_family ?? '',
    level: row?.level ?? '',
    status: USER_STATUS_OPTIONS.includes(row?.status) ? row.status : 'active',
    app_role: APP_ROLE_OPTIONS.includes(row?.app_role) ? row.app_role : 'user',
});

export const buildAdminTeamDraft = (row) => ({
    name: row?.name ?? '',
    purpose: row?.purpose ?? '',
    status: TEAM_STATUS_OPTIONS.includes(row?.status) ? row.status : 'active',
});

export const buildAdminPreUserDraft = (row) => ({
    display_name: row?.display_name ?? '',
    email: row?.email ?? '',
    phone: row?.phone ?? '',
    external_ref: row?.external_ref ?? '',
    organization: row?.organization ?? '',
    status: PRE_USER_STATUS_OPTIONS.includes(row?.status) ? row.status : 'staged',
});

export const dashboardTeamSourceMessage = (source) => {
    if (source?.kind === 'operations' && source.teamName) {
        return `운영 팀 "${source.teamName}"에서 불러온 복사본입니다. 저장 전까지 실제 팀은 바뀌지 않습니다.`;
    }
    return '현재 조합은 대시보드 임시 시뮬레이션입니다. 저장 전까지 실제 운영 팀은 바뀌지 않습니다.';
};
