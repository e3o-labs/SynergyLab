import test from 'node:test';
import assert from 'node:assert/strict';

import { buildStatsFromScores } from './dashboardModel.js';
import {
    applyScores,
    buildTeamPayload,
    planTeamMemberSync,
    teamSaveBlocker,
    toggleTeamMember,
    upsertPerson,
} from './teamSimulator.js';

const a = { id: 'a', name: 'A', role: 'PM', x: 10, y: 20 };
const b = { id: 'b', name: 'B', role: 'QA', x: 30, y: 40 };

test('upsertPerson merges by id or appends, without mutating', () => {
    const people = [a, b];
    const merged = upsertPerson(people, { id: 'a', x: 99 });
    assert.deepEqual(merged, [{ ...a, x: 99 }, b]);
    assert.deepEqual(upsertPerson([a], b), [a, b]);
    assert.deepEqual(people, [a, b]);
});

test('applyScores updates one person and derives the radar stats again', () => {
    const [first, second] = applyScores([a, b], 'a', 80, 60);
    assert.equal(first.x, 80);
    assert.equal(first.y, 60);
    assert.equal(first.name, 'A');
    assert.deepEqual(first.stats, buildStatsFromScores(80, 60));
    assert.equal(second, b);
});

test('toggleTeamMember adds, then removes', () => {
    assert.deepEqual(toggleTeamMember([a], b), [a, b]);
    assert.deepEqual(toggleTeamMember([a, b], { id: 'a' }), [b]);
});

test('buildTeamPayload trims and falls back to a known status', () => {
    assert.deepEqual(buildTeamPayload({ name: ' T ', purpose: '  ', status: 'weird' }), {
        name: 'T', purpose: null, status: 'active',
    });
    assert.deepEqual(buildTeamPayload({ name: 'T', purpose: ' p ', status: 'archived' }), {
        name: 'T', purpose: 'p', status: 'archived',
    });
});

test('teamSaveBlocker reports the first problem, admin rights first', () => {
    const ok = { isAdmin: true, team: [a], draft: { name: 'T' }, selectedTeamId: 't1', createNew: false };
    assert.equal(teamSaveBlocker(ok), null);
    assert.match(teamSaveBlocker({ ...ok, isAdmin: false, team: [] }), /admin 계정/);
    assert.match(teamSaveBlocker({ ...ok, team: [] }), /조합이 없습니다/);
    assert.match(teamSaveBlocker({ ...ok, draft: { name: ' ' } }), /이름을 입력/);
    assert.match(teamSaveBlocker({ ...ok, selectedTeamId: '' }), /선택하세요/);
    assert.equal(teamSaveBlocker({ ...ok, selectedTeamId: '', createNew: true }), null);
});

test('planTeamMemberSync keeps existing team roles and deactivates only missing members', () => {
    const plan = planTeamMemberSync([a, b], [
        { user_id: 'a', role_in_team: 'Team Lead' },
        { user_id: 'gone', role_in_team: 'Quality' },
    ]);
    assert.deepEqual(plan.upserts, [
        { userId: 'a', roleInTeam: 'Team Lead' },
        { userId: 'b', roleInTeam: 'QA' },
    ]);
    assert.deepEqual(plan.deactivateUserIds, ['gone']);
});

test('planTeamMemberSync for a new team adds everyone and removes nobody', () => {
    assert.deepEqual(planTeamMemberSync([a, { id: 'c' }], []), {
        upserts: [{ userId: 'a', roleInTeam: 'PM' }, { userId: 'c', roleInTeam: null }],
        deactivateUserIds: [],
    });
});
