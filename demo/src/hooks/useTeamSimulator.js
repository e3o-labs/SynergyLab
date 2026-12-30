import { useState } from 'react';

import {
    createTeam,
    deactivateTeamMember,
    getTeamMembers,
    recomputeTeamSynergyReport,
    updateTeam,
    upsertTeamMember,
} from '../api/apiClient.js';
import {
    DASHBOARD_TEAM_DRAFT_DEFAULT,
    DASHBOARD_TEAM_SOURCE_DEFAULT,
    buildAdminTeamDraft,
    dashboardTeamSourceMessage,
} from '../lib/adminConsoleModel.js';
import { buildDashboardTeamFromMembers, normalizeRows } from '../lib/dashboardModel.js';
import {
    applyScores,
    buildTeamPayload,
    planTeamMemberSync,
    teamSaveBlocker,
    toggleTeamMember,
} from '../lib/teamSimulator.js';

// The dashboard's team sandbox. Adding, removing and loading only change local
// state; `saveTeam` is the one call that writes to a real team (admins only,
// and RLS enforces the same on the server).
export function useTeamSimulator({ userId, isAdmin, people, teams, onSelectPerson, onTeamSaved }) {
    const [team, setTeam] = useState([]);
    const [selectedTeamId, setSelectedTeamId] = useState('');
    const [draft, setDraft] = useState({ ...DASHBOARD_TEAM_DRAFT_DEFAULT });
    const [source, setSource] = useState({ ...DASHBOARD_TEAM_SOURCE_DEFAULT });
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const findTeam = (teamId) => teams.find((row) => row.id === teamId) ?? null;

    const reset = () => {
        setTeam([]);
        setSelectedTeamId('');
        setDraft({ ...DASHBOARD_TEAM_DRAFT_DEFAULT });
        setSource({ ...DASHBOARD_TEAM_SOURCE_DEFAULT });
        setStatus(null);
    };

    // Another account (or nobody) must not see the last one's composition.
    const [ownerId, setOwnerId] = useState(userId);
    if (ownerId !== userId) {
        setOwnerId(userId);
        reset();
    }

    const selectTeam = (teamId) => {
        const teamRow = findTeam(teamId);
        setSelectedTeamId(teamId);
        if (teamRow) {
            setDraft(buildAdminTeamDraft(teamRow));
        }
        setStatus(null);
    };

    const updateDraft = (patch) => {
        setDraft((prev) => ({ ...prev, ...patch }));
        setStatus(null);
    };

    const toggleMember = (person) => {
        setStatus(null);
        setTeam((prev) => toggleTeamMember(prev, person));
    };

    const loadSelectedTeam = async () => {
        setStatus(null);
        if (!isAdmin) {
            setStatus({ type: 'error', message: '운영 팀 불러오기는 admin 계정에서만 지원합니다.' });
            return;
        }
        if (!selectedTeamId) {
            setStatus({ type: 'error', message: '불러올 운영 팀을 선택하세요.' });
            return;
        }
        setLoading(true);
        try {
            const members = buildDashboardTeamFromMembers(await getTeamMembers(selectedTeamId), people);
            const teamRow = findTeam(selectedTeamId);
            const teamName = teamRow?.name ?? selectedTeamId;
            setTeam(members);
            onSelectPerson(members[0] ?? null);
            if (teamRow) {
                setDraft(buildAdminTeamDraft(teamRow));
            }
            setSource({ kind: 'operations', teamId: selectedTeamId, teamName });
            setStatus({ type: 'success', message: `운영 팀 "${teamName}"을 대시보드 조합으로 불러왔습니다.` });
        } catch (err) {
            setStatus({ type: 'error', message: `운영 팀 불러오기 실패: ${err.message}` });
        } finally {
            setLoading(false);
        }
    };

    const saveTeam = async ({ createNew = false } = {}) => {
        const blocker = teamSaveBlocker({ isAdmin, team, draft, selectedTeamId, createNew });
        if (blocker) {
            setStatus({ type: 'error', message: blocker });
            return;
        }

        setStatus(null);
        setSaving(true);
        try {
            const payload = buildTeamPayload(draft);
            let teamId = selectedTeamId;
            let teamRow;
            if (createNew) {
                teamRow = normalizeRows(await createTeam(payload))[0] ?? null;
                teamId = teamRow?.id ?? '';
                if (!teamId) {
                    throw new Error('운영 팀 생성 결과를 확인할 수 없습니다.');
                }
            } else {
                teamRow = normalizeRows(await updateTeam(teamId, payload))[0] ?? findTeam(teamId);
            }

            const { upserts, deactivateUserIds } = planTeamMemberSync(team, normalizeRows(await getTeamMembers(teamId)));
            await Promise.all([
                ...upserts.map((member) => upsertTeamMember({ teamId, ...member })),
                ...deactivateUserIds.map((userId) => deactivateTeamMember({ teamId, userId })),
            ]);

            let recomputeError = null;
            try {
                await recomputeTeamSynergyReport({
                    teamId,
                    reason: createNew ? 'dashboard_create' : 'dashboard_update',
                });
            } catch (err) {
                recomputeError = err;
            }

            await onTeamSaved(teamId);
            const nextDraft = buildAdminTeamDraft(teamRow ?? payload);
            setSelectedTeamId(teamId);
            setDraft(nextDraft);
            setSource({ kind: 'operations', teamId, teamName: nextDraft.name || teamId });
            setStatus({
                type: recomputeError ? 'error' : 'success',
                message: recomputeError
                    ? `운영 팀 저장은 완료했지만 리포트 재계산은 실패했습니다: ${recomputeError.message}`
                    : createNew
                        ? `현재 조합을 새 운영 팀 "${nextDraft.name}"으로 저장했습니다.`
                        : `현재 조합으로 운영 팀 "${nextDraft.name}"을 업데이트했습니다.`,
            });
        } catch (err) {
            setStatus({ type: 'error', message: `운영 팀 저장 실패: ${err.message}` });
        } finally {
            setSaving(false);
        }
    };

    return {
        team,
        selectedTeamId,
        draft,
        status,
        loading,
        saving,
        sourceMessage: dashboardTeamSourceMessage(source),
        hasMember: (personId) => team.some((member) => member.id === personId),
        reset,
        selectTeam,
        updateDraft,
        toggleMember,
        loadSelectedTeam,
        saveTeam,
        updateMemberScores: (id, xScore, yScore) => setTeam((prev) => applyScores(prev, id, xScore, yScore)),
    };
}
