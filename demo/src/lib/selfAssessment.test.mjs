import test from 'node:test';
import assert from 'node:assert/strict';

import {
    DEFAULT_SKILL_ITEMS,
    approvalBlocker,
    cleanSkillItems,
    overrideBlocker,
    skillsBlocker,
    surveyBlocker,
} from './selfAssessment.js';

const me = { signedIn: true, userId: 'u1' };

test('surveyBlocker checks sign-in, user id, questions, then range', () => {
    const responses = [{ value: 1 }, { value: 5 }];
    assert.equal(surveyBlocker({ ...me, responses }), null);
    assert.match(surveyBlocker({ signedIn: false, userId: '', responses: [] }), /로그인/);
    assert.match(surveyBlocker({ signedIn: true, userId: '', responses: [] }), /사용자 ID/);
    assert.match(surveyBlocker({ ...me, responses: [] }), /문항을 불러오지/);
    assert.match(surveyBlocker({ ...me, responses: [{ value: 0 }] }), /1~5/);
    assert.match(surveyBlocker({ ...me, responses: [{ value: 6 }] }), /1~5/);
});

test('cleanSkillItems trims tags and drops blank rows', () => {
    assert.deepEqual(cleanSkillItems([{ tag: ' SQL ', proficiency: 5 }, { tag: '  ', proficiency: 9 }]), [
        { tag: 'SQL', proficiency: 5 },
    ]);
});

test('skillsBlocker needs three skills rated 1 to 10', () => {
    assert.equal(skillsBlocker({ ...me, items: DEFAULT_SKILL_ITEMS }), null);
    assert.match(skillsBlocker({ signedIn: false, userId: 'u1', items: DEFAULT_SKILL_ITEMS }), /로그인/);
    assert.match(skillsBlocker({ ...me, items: DEFAULT_SKILL_ITEMS.slice(1) }), /3개 이상/);
    for (const proficiency of [0, 11]) {
        assert.match(skillsBlocker({ ...me, items: [...DEFAULT_SKILL_ITEMS, { tag: 'Go', proficiency }] }), /1~10/);
    }
});

test('approvalBlocker checks rights before anything else', () => {
    assert.match(approvalBlocker({ canReview: false, signedIn: false, targetId: '' }), /관리자 권한/);
    assert.match(approvalBlocker({ canReview: true, signedIn: false, targetId: '' }), /로그인/);
    assert.match(approvalBlocker({ canReview: true, signedIn: true, targetId: '' }), /대상 사용자/);
    assert.equal(approvalBlocker({ canReview: true, signedIn: true, targetId: 'u2' }), null);
});

test('overrideBlocker accepts 0 and 100, rejects blanks, bad numbers and a missing reason', () => {
    const ok = { canReview: true, signedIn: true, targetId: 'u2', xScore: '0', yScore: '100', reason: 'fix' };
    assert.equal(overrideBlocker(ok), null);
    assert.match(overrideBlocker({ ...ok, canReview: false }), /관리자 권한/);
    assert.match(overrideBlocker({ ...ok, xScore: '' }), /점수를 입력/);
    assert.match(overrideBlocker({ ...ok, yScore: '101' }), /0~100/);
    assert.match(overrideBlocker({ ...ok, xScore: '-1' }), /0~100/);
    assert.match(overrideBlocker({ ...ok, xScore: 'abc' }), /0~100/);
    assert.match(overrideBlocker({ ...ok, reason: '  ' }), /사유/);
});
