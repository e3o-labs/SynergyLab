import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SAMPLE_PEOPLE,
  SAMPLE_TEAMS,
  SAMPLE_NAME_SUFFIX,
  SAMPLE_TEAM_PREFIX,
  isSampleEmail,
  sampleEmail,
  skillValuesForScore,
  spreadIntegers,
  traitValuesForScore,
  weightedMix,
} from './seed-local-demo.mjs';
import { computeTeamSynergy } from '../../demo/src/lib/teamSynergyMetrics.js';

const avg = (values) => values.reduce((a, b) => a + b, 0) / values.length;
// the same formulas get_matrix_view uses
const yFromTraits = (values) => ((avg(values) - 1) / 4) * 100;
const xFromSkills = (values) => ((avg(values) - 1) / 9) * 100;

test('spreadIntegers stays in range and hits the closest total', () => {
  assert.deepEqual(spreadIntegers(4, 2.5, 1, 5), [3, 3, 2, 2]);
  assert.deepEqual(spreadIntegers(3, 9, 1, 5), [5, 5, 5]);
  assert.deepEqual(spreadIntegers(3, -2, 1, 5), [1, 1, 1]);
  const values = spreadIntegers(9, 3.84, 1, 5);
  assert.equal(values.reduce((a, b) => a + b, 0), Math.round(9 * 3.84));
  for (const v of values) assert.ok(v >= 1 && v <= 5);
});

test('generated answers reproduce each sample score within the scale resolution', () => {
  for (const person of SAMPLE_PEOPLE) {
    for (const [x, y] of [person.self, person.manager]) {
      // 9 answers on 1..5: one step = 100 / 36; 4 ratings on 1..10: one step = 100 / 36
      assert.ok(Math.abs(yFromTraits(traitValuesForScore(y, 9)) - y) <= 100 / 36 / 2 + 1e-9, `${person.key} y`);
      assert.ok(Math.abs(xFromSkills(skillValuesForScore(x)) - x) <= 100 / 36 / 2 + 1e-9, `${person.key} x`);
    }
  }
});

test('sample people are clearly marked and stay on the sample e-mail domain', () => {
  const keys = new Set();
  for (const person of SAMPLE_PEOPLE) {
    assert.ok(!keys.has(person.key), `duplicate key ${person.key}`);
    keys.add(person.key);
    assert.ok(isSampleEmail(sampleEmail(person.key)));
    assert.ok(`${person.name}${SAMPLE_NAME_SUFFIX}`.endsWith('(샘플)'));
    for (const score of [...person.self, ...person.manager]) assert.ok(score >= 0 && score <= 100);
  }
  assert.equal(isSampleEmail('admin@synergylab.local'), false);
  assert.equal(isSampleEmail('someone@sample.synergylab.local.example.com'), false);
});

test('sample teams use known people and are marked as samples', () => {
  const keys = new Set(SAMPLE_PEOPLE.map((p) => p.key));
  for (const team of SAMPLE_TEAMS) {
    assert.ok(team.name.startsWith(SAMPLE_TEAM_PREFIX));
    assert.match(team.purpose, /샘플/);
    for (const [key] of team.members) assert.ok(keys.has(key), `${team.name}: unknown ${key}`);
    assert.equal(new Set(team.members.map(([k]) => k)).size, team.members.length);
  }
});

function teamInput(team) {
  const byKey = Object.fromEntries(SAMPLE_PEOPLE.map((p) => [p.key, p]));
  return team.members.map(([key, roleInTeam]) => {
    const p = byKey[key];
    return { x: weightedMix(p.self[0], p.manager[0]), y: weightedMix(p.self[1], p.manager[1]), role: roleInTeam };
  });
}

test('the balanced sample team covers all four quadrants and the skewed one does not', () => {
  const [balanced, skewed] = SAMPLE_TEAMS;
  const b = computeTeamSynergy(teamInput(balanced));
  assert.deepEqual(Object.values(b.quadrant).filter((n) => n > 0).length, 4);
  const s = computeTeamSynergy(teamInput(skewed));
  assert.equal(Object.values(s.quadrant).filter((n) => n > 0).length, 1);
  assert.ok(s.warnings.length > b.warnings.length, 'skewed team should show more warnings');
  assert.ok(s.scoreTotal < b.scoreTotal);
});
