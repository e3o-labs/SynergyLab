// Pure list and save logic behind the matrix and the team simulator hooks.
// Unit-tested in teamSimulator.test.mjs.

import { TEAM_STATUS_OPTIONS } from './adminConsoleModel.js';
import { buildStatsFromScores } from './dashboardModel.js';

// Adds a person, or merges into the existing entry with the same id.
export const upsertPerson = (people, entry) => (
    people.some((person) => person.id === entry.id)
        ? people.map((person) => (person.id === entry.id ? { ...person, ...entry } : person))
        : [...people, entry]
);

// New matrix scores for one person, with the radar stats derived again.
export const applyScores = (people, targetId, xScore, yScore) => people.map((person) => (
    person.id === targetId
        ? { ...person, x: xScore, y: yScore, stats: buildStatsFromScores(xScore, yScore) }
        : person
));

export const toggleTeamMember = (team, person) => (
    team.some((member) => member.id === person.id)
        ? team.filter((member) => member.id !== person.id)
        : [...team, person]
);

export const buildTeamPayload = (draft) => ({
    name: draft.name.trim(),
    purpose: draft.purpose.trim() || null,
    status: TEAM_STATUS_OPTIONS.includes(draft.status) ? draft.status : 'active',
});

// Why the current composition can't be saved, or null when it can.
export const teamSaveBlocker = ({ isAdmin, team, draft, selectedTeamId, createNew }) => {
    if (!isAdmin) return '운영 팀 저장은 admin 계정에서만 지원합니다.';
    if (team.length === 0) return '저장할 시뮬레이션 조합이 없습니다.';
    if (!draft.name.trim()) return '운영 팀 이름을 입력하세요.';
    if (!createNew && !selectedTeamId) return '업데이트할 운영 팀을 선택하세요.';
    return null;
};

// What a save does to the real team's membership. People already in the team
// keep their role_in_team; members missing from the simulation are deactivated.
export const planTeamMemberSync = (team, currentMembers) => {
    const currentByUserId = new Map(currentMembers.map((member) => [member.user_id, member]));
    const targetIds = new Set(team.map((member) => member.id));
    return {
        upserts: team.map((member) => ({
            userId: member.id,
            roleInTeam: currentByUserId.get(member.id)?.role_in_team ?? member.role ?? null,
        })),
        deactivateUserIds: currentMembers
            .filter((member) => !targetIds.has(member.user_id))
            .map((member) => member.user_id),
    };
};
