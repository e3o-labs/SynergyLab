import test from 'node:test';
import assert from 'node:assert/strict';

import {
    normalizeTraitQuestions,
    buildInitialSurveyValues,
    buildSurveyResponses,
    computeSurveyScore,
} from './traitSurveyQuestions.js';

const row = (overrides = {}) => ({
    id: 'q1',
    survey_id: 's1',
    category: 'tech_adoption',
    prompt_text: '프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은?',
    prompt_left: '레퍼런스가 많고 검증된 버전 선호',
    prompt_right: '베타라도 혁신 기능이 있으면 도입',
    order_index: 1,
    is_active: true,
    ...overrides,
});

test('normalizeTraitQuestions maps prompt_text/left/right to display fields', () => {
    const [question] = normalizeTraitQuestions([row()]);
    assert.equal(question.id, 'q1');
    assert.equal(question.text, '프로젝트에 새로운 라이브러리를 도입해야 할 때 기준은?');
    assert.equal(question.left, '레퍼런스가 많고 검증된 버전 선호');
    assert.equal(question.right, '베타라도 혁신 기능이 있으면 도입');
    assert.equal(question.orderIndex, 1);
});

test('normalizeTraitQuestions falls back to category when prompt_text is missing', () => {
    const [missing] = normalizeTraitQuestions([row({ prompt_text: null })]);
    assert.equal(missing.text, 'tech_adoption');
    const [blank] = normalizeTraitQuestions([row({ prompt_text: '   ', category: null })]);
    assert.equal(blank.text, '성향 문항');
});

test('normalizeTraitQuestions sorts by order_index and drops inactive/invalid rows', () => {
    const questions = normalizeTraitQuestions([
        row({ id: 'c', order_index: 3 }),
        row({ id: 'a', order_index: 1 }),
        row({ id: 'skip-inactive', order_index: 2, is_active: false }),
        row({ id: null, order_index: 0 }),
        row({ id: 'b', order_index: 2 }),
    ]);
    assert.deepEqual(questions.map((q) => q.id), ['a', 'b', 'c']);
});

test('normalizeTraitQuestions returns an empty array for non-array input', () => {
    assert.deepEqual(normalizeTraitQuestions(null), []);
    assert.deepEqual(normalizeTraitQuestions(undefined), []);
    assert.deepEqual(normalizeTraitQuestions({}), []);
});

test('buildInitialSurveyValues seeds every question with the neutral value', () => {
    const questions = normalizeTraitQuestions([row({ id: 'a', order_index: 1 }), row({ id: 'b', order_index: 2 })]);
    assert.deepEqual(buildInitialSurveyValues(questions), { a: 3, b: 3 });
    assert.deepEqual(buildInitialSurveyValues(questions, 5), { a: 5, b: 5 });
    assert.deepEqual(buildInitialSurveyValues([]), {});
});

test('buildSurveyResponses emits one numeric response per question in order', () => {
    const questions = normalizeTraitQuestions([row({ id: 'a', order_index: 1 }), row({ id: 'b', order_index: 2 })]);
    assert.deepEqual(buildSurveyResponses(questions, { a: 4, b: '2' }), [
        { question_id: 'a', value: 4 },
        { question_id: 'b', value: 2 },
    ]);
    assert.deepEqual(buildSurveyResponses(questions, {}), [
        { question_id: 'a', value: 0 },
        { question_id: 'b', value: 0 },
    ]);
});

test('computeSurveyScore normalizes any question count to 0-100', () => {
    const nine = normalizeTraitQuestions(
        Array.from({ length: 9 }, (_, i) => row({ id: `q${i}`, order_index: i + 1 }))
    );
    const allAt = (questions, value) => Object.fromEntries(questions.map((q) => [q.id, value]));

    assert.equal(computeSurveyScore(nine, allAt(nine, 1)), 0);
    assert.equal(computeSurveyScore(nine, allAt(nine, 3)), 50);
    assert.equal(computeSurveyScore(nine, allAt(nine, 5)), 100);

    const five = normalizeTraitQuestions(
        Array.from({ length: 5 }, (_, i) => row({ id: `q${i}`, order_index: i + 1 }))
    );
    assert.equal(computeSurveyScore(five, allAt(five, 1)), 0);
    assert.equal(computeSurveyScore(five, allAt(five, 3)), 50);
    assert.equal(computeSurveyScore(five, allAt(five, 5)), 100);
});

test('computeSurveyScore matches the legacy 9-question formula', () => {
    const nine = normalizeTraitQuestions(
        Array.from({ length: 9 }, (_, i) => row({ id: `q${i}`, order_index: i + 1 }))
    );
    const values = { q0: 1, q1: 2, q2: 3, q3: 4, q4: 5, q5: 3, q6: 2, q7: 4, q8: 3 };
    const sum = Object.values(values).reduce((acc, cur) => acc + cur, 0);
    const legacy = Math.round(Math.min(100, Math.max(0, ((sum - 9) / 36) * 100)));
    assert.equal(computeSurveyScore(nine, values), legacy);
});

test('computeSurveyScore returns 0 when there are no questions', () => {
    assert.equal(computeSurveyScore([], {}), 0);
    assert.equal(computeSurveyScore(null, null), 0);
});
