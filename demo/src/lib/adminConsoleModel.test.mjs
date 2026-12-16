import test from 'node:test';
import assert from 'node:assert/strict';

import {
    ADMIN_SEARCH_FIELDS,
    buildAdminPreUserDraft,
    buildAdminTeamDraft,
    buildAdminUserDraft,
    dashboardTeamSourceMessage,
    filterRowsByQuery,
} from './adminConsoleModel.js';

const users = [
    { id: 'u-1', name: 'Kim', role: 'Backend', team: 'Platform', app_role: 'user' },
    { id: 'u-2', name: 'Lee', role: 'PM', team: null, app_role: 'manager' },
];

test('filterRowsByQuery returns the same array for an empty query', () => {
    assert.equal(filterRowsByQuery(users, '', ADMIN_SEARCH_FIELDS.users), users);
    assert.equal(filterRowsByQuery(users, '   ', ADMIN_SEARCH_FIELDS.users), users);
    assert.equal(filterRowsByQuery(users, undefined, ADMIN_SEARCH_FIELDS.users), users);
});

test('filterRowsByQuery matches any listed field, case-insensitively, trimmed', () => {
    assert.deepEqual(filterRowsByQuery(users, ' PLATFORM ', ADMIN_SEARCH_FIELDS.users), [users[0]]);
    assert.deepEqual(filterRowsByQuery(users, 'manag', ADMIN_SEARCH_FIELDS.users), [users[1]]);
    assert.deepEqual(filterRowsByQuery(users, 'u-', ADMIN_SEARCH_FIELDS.users), users);
    assert.deepEqual(filterRowsByQuery(users, 'nobody', ADMIN_SEARCH_FIELDS.users), []);
    // fields outside the list are not searched
    assert.deepEqual(filterRowsByQuery([{ secret: 'x', name: 'a' }], 'x', ['name']), []);
    assert.deepEqual(filterRowsByQuery(null, 'x', ['name']), []);
});

test('each admin list searches the fields it did before', () => {
    assert.deepEqual(ADMIN_SEARCH_FIELDS.preUsers, ['display_name', 'email', 'phone', 'external_ref', 'organization', 'status', 'id']);
    const logs = [{ action: 'team_update', target_type: 'team', target_id: 't1', reason: '정리', actor_id: 'a1' }];
    assert.equal(filterRowsByQuery(logs, '정리', ADMIN_SEARCH_FIELDS.auditLogs).length, 1);
});

test('draft builders fall back to safe defaults for unknown enum values', () => {
    assert.deepEqual(buildAdminUserDraft(null), {
        name: '', role: '', team: '', job_family: '', level: '', status: 'active', app_role: 'user',
    });
    assert.equal(buildAdminUserDraft({ status: 'leave', app_role: 'registrar' }).app_role, 'registrar');
    assert.equal(buildAdminUserDraft({ status: 'deleted', app_role: 'root' }).app_role, 'user');
    assert.equal(buildAdminUserDraft({ status: 'deleted' }).status, 'active');
    assert.deepEqual(buildAdminTeamDraft({ name: 'T', status: 'archived' }), { name: 'T', purpose: '', status: 'archived' });
    assert.equal(buildAdminTeamDraft({ status: 'weird' }).status, 'active');
    assert.equal(buildAdminPreUserDraft({ status: 'draft' }).status, 'draft');
    assert.equal(buildAdminPreUserDraft({ status: 'mapped' }).status, 'staged');
});

test('dashboardTeamSourceMessage says whether the simulator holds a copy of a real team', () => {
    assert.match(dashboardTeamSourceMessage({ kind: 'operations', teamName: 'Alpha' }), /운영 팀 "Alpha"/);
    assert.match(dashboardTeamSourceMessage({ kind: 'operations', teamName: '' }), /임시 시뮬레이션/);
    assert.match(dashboardTeamSourceMessage(undefined), /임시 시뮬레이션/);
});
