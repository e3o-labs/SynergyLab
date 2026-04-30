#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim().replace(/^"(.*)"$/, '$1');
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');
loadEnvFile(path.join(scriptDir, '.env'));
loadEnvFile(path.join(repoRoot, '.env'));
loadEnvFile(path.join(repoRoot, 'demo', '.env'));

if (!process.env.SUPABASE_URL && process.env.VITE_SUPABASE_URL) {
  process.env.SUPABASE_URL = process.env.VITE_SUPABASE_URL;
}
if (!process.env.SUPABASE_ANON_KEY && process.env.VITE_SUPABASE_ANON_KEY) {
  process.env.SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
}

const required = [
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'TEST_MANAGER_EMAIL',
  'TEST_MANAGER_PASSWORD',
];

const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing env vars:', missing.join(', '));
  process.exit(1);
}

const baseUrl = process.env.SUPABASE_URL.replace(/\/$/, '');
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const keepData = String(process.env.AGENT_PILOT_KEEP_DATA || 'false').toLowerCase() === 'true';
const cleanup = !keepData && String(process.env.SMOKE_CLEANUP || 'true').toLowerCase() !== 'false';
const personaLimit = Number.parseInt(process.env.AGENT_PILOT_PERSONA_COUNT || '', 10);
const publicIntakeBase = (
  process.env.PUBLIC_INTAKE_BASE_URL
  || `${baseUrl}/functions/v1/public-intake`
).replace(/\/$/, '');

const restBase = `${baseUrl}/rest/v1`;
const authBase = `${baseUrl}/auth/v1`;

const serviceHeaders = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
};

const publicHeaders = {
  apikey: anonKey,
  Authorization: `Bearer ${anonKey}`,
  'Content-Type': 'application/json',
};

const AX_PROMPTS = {
  ai_workflow_fluency: 'AI 도구를 업무 흐름에 맞게 선택하고 결과물을 실제 산출물로 연결한다.',
  automation_judgment: '반복 업무를 자동화할 때 비용, 위험, 사람 검토 필요성을 함께 판단한다.',
  context_engineering: 'AI에게 필요한 배경, 제약, 예시를 구조화해서 전달한다.',
  ai_output_evaluation: 'AI 결과를 그대로 쓰지 않고 근거, 오류, 보안/품질 위험을 확인한다.',
  human_ai_collaboration: 'AI 결과를 팀원과 공유하고 사람의 판단과 조합해 의사결정에 활용한다.',
  learning_velocity: '새 도구나 방식이 나왔을 때 빠르게 실험하고 팀에 맞는 사용법을 정리한다.',
};

const PERSONAS = [
  {
    key: 'rapid_prototyper',
    name: 'Agent Rapid Prototyper',
    role: '빠른 프로토타입과 고객 피드백 반영을 선호하는 AX 빌더',
    traitValues: [5, 4, 5, 4, 4, 5, 4, 5, 5],
    skills: [
      ['Prototyping', 9],
      ['Prompt design', 8],
      ['React', 7],
      ['Customer discovery', 7],
    ],
    axValues: {
      ai_workflow_fluency: 5,
      automation_judgment: 4,
      context_engineering: 5,
      ai_output_evaluation: 3,
      human_ai_collaboration: 4,
      learning_velocity: 5,
    },
  },
  {
    key: 'quality_sentinel',
    name: 'Agent Quality Sentinel',
    role: '품질, 보안, 리스크 검토를 우선하는 검증 담당자',
    traitValues: [1, 2, 2, 1, 2, 2, 2, 2, 2],
    skills: [
      ['QA strategy', 9],
      ['Risk review', 9],
      ['Test automation', 8],
      ['Security basics', 7],
    ],
    axValues: {
      ai_workflow_fluency: 3,
      automation_judgment: 5,
      context_engineering: 4,
      ai_output_evaluation: 5,
      human_ai_collaboration: 4,
      learning_velocity: 3,
    },
  },
  {
    key: 'automation_operator',
    name: 'Agent Automation Operator',
    role: '반복 업무 자동화와 운영 효율 개선을 강하게 선호하는 오퍼레이터',
    traitValues: [4, 5, 4, 3, 3, 4, 3, 4, 3],
    skills: [
      ['Workflow automation', 9],
      ['Data cleanup', 8],
      ['API integration', 8],
      ['Operations', 7],
    ],
    axValues: {
      ai_workflow_fluency: 5,
      automation_judgment: 5,
      context_engineering: 4,
      ai_output_evaluation: 4,
      human_ai_collaboration: 3,
      learning_velocity: 4,
    },
  },
  {
    key: 'customer_bridge',
    name: 'Agent Customer Bridge',
    role: '고객 언어를 팀 실행 항목으로 번역하는 커뮤니케이터',
    traitValues: [3, 3, 4, 3, 3, 3, 4, 4, 4],
    skills: [
      ['Stakeholder interview', 9],
      ['Facilitation', 8],
      ['Service design', 7],
      ['Documentation', 8],
    ],
    axValues: {
      ai_workflow_fluency: 4,
      automation_judgment: 3,
      context_engineering: 5,
      ai_output_evaluation: 4,
      human_ai_collaboration: 5,
      learning_velocity: 4,
    },
  },
  {
    key: 'legacy_stabilizer',
    name: 'Agent Legacy Stabilizer',
    role: '레거시 안정화와 점진적 개선을 선호하는 유지보수 담당자',
    traitValues: [1, 2, 2, 1, 1, 2, 2, 2, 2],
    skills: [
      ['Legacy analysis', 9],
      ['Backend maintenance', 8],
      ['Incident response', 8],
      ['SQL', 7],
    ],
    axValues: {
      ai_workflow_fluency: 3,
      automation_judgment: 4,
      context_engineering: 3,
      ai_output_evaluation: 5,
      human_ai_collaboration: 3,
      learning_velocity: 3,
    },
  },
  {
    key: 'learning_scout',
    name: 'Agent Learning Scout',
    role: '신규 도구와 방법론을 빠르게 실험하고 팀에 공유하는 탐색자',
    traitValues: [5, 4, 5, 4, 4, 5, 4, 5, 5],
    skills: [
      ['Tech scouting', 9],
      ['Knowledge sharing', 8],
      ['LLM evaluation', 7],
      ['Experiment design', 8],
    ],
    axValues: {
      ai_workflow_fluency: 5,
      automation_judgment: 3,
      context_engineering: 4,
      ai_output_evaluation: 4,
      human_ai_collaboration: 4,
      learning_velocity: 5,
    },
  },
  {
    key: 'delivery_coordinator',
    name: 'Agent Delivery Coordinator',
    role: '일정, 역할, 커뮤니케이션을 정리해 실행 안정성을 만드는 코디네이터',
    traitValues: [2, 3, 3, 2, 2, 2, 3, 3, 3],
    skills: [
      ['Project coordination', 9],
      ['Backlog grooming', 8],
      ['Meeting facilitation', 8],
      ['Release planning', 7],
    ],
    axValues: {
      ai_workflow_fluency: 4,
      automation_judgment: 4,
      context_engineering: 4,
      ai_output_evaluation: 4,
      human_ai_collaboration: 5,
      learning_velocity: 3,
    },
  },
  {
    key: 'governance_reviewer',
    name: 'Agent Governance Reviewer',
    role: 'AI 사용 기준, 개인정보, 의사결정 책임선을 점검하는 거버넌스 리뷰어',
    traitValues: [2, 2, 3, 1, 2, 2, 2, 2, 3],
    skills: [
      ['AI governance', 9],
      ['Policy review', 8],
      ['Data privacy', 8],
      ['Risk communication', 7],
    ],
    axValues: {
      ai_workflow_fluency: 3,
      automation_judgment: 5,
      context_engineering: 4,
      ai_output_evaluation: 5,
      human_ai_collaboration: 4,
      learning_velocity: 3,
    },
  },
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function firstRow(data) {
  return Array.isArray(data) ? (data[0] ?? null) : data;
}

async function request(method, url, { headers, body, allowStatuses } = {}) {
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok && !allowStatuses?.includes(res.status)) {
    const err = new Error(`HTTP ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return { status: res.status, data };
}

function authHeaders(token, extra = {}) {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function requestWithToken(method, pathName, token, body, extraHeaders) {
  const { data } = await request(method, `${restBase}/${pathName}`, {
    headers: authHeaders(token, extraHeaders),
    body,
  });
  return data;
}

async function adminCreateUser(email, password) {
  try {
    const { data } = await request('POST', `${authBase}/admin/users`, {
      headers: serviceHeaders,
      body: { email, password, email_confirm: true },
    });
    return data;
  } catch (err) {
    if (err.status === 422) return null;
    throw err;
  }
}

async function signIn(email, password) {
  const { data } = await request('POST', `${authBase}/token?grant_type=password`, {
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
    },
    body: { email, password },
  });
  return data;
}

async function getProfileById(userId) {
  const { data } = await request('GET', `${restBase}/profiles?select=id,app_role&id=eq.${userId}`, {
    headers: serviceHeaders,
  });
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function setProfileRole(userId, appRole) {
  await request('PATCH', `${restBase}/profiles?id=eq.${userId}`, {
    headers: serviceHeaders,
    body: { app_role: appRole },
  });
}

function buildResponses(questions, persona) {
  return questions.map((question, index) => ({
    question_id: question.id,
    value: Number(persona.traitValues[index] ?? 3),
  }));
}

function buildSkills(persona) {
  return persona.skills.map(([tag, proficiency]) => ({ tag, proficiency }));
}

function buildAxObservations(persona) {
  return Object.entries(AX_PROMPTS).map(([capabilityKey, promptText]) => ({
    capability_key: capabilityKey,
    prompt_text: promptText,
    value: Number(persona.axValues[capabilityKey] ?? 3),
    evidence_note: `${persona.key}: ${persona.role}`,
    source: 'self_report',
    model_version: 'ax-capability-v1',
  }));
}

async function cleanupPilotData({ preUserRefs, inviteIds }) {
  if (!cleanup) return;
  for (const inviteId of inviteIds) {
    await request('DELETE', `${restBase}/admin_audit_log?target_id=eq.${encodeURIComponent(inviteId)}`, {
      headers: serviceHeaders,
      allowStatuses: [404],
    });
  }
  for (const externalRef of preUserRefs) {
    await request('DELETE', `${restBase}/pre_users?external_ref=eq.${encodeURIComponent(externalRef)}`, {
      headers: serviceHeaders,
      allowStatuses: [404],
    });
  }
}

function selectPersonas() {
  if (Number.isFinite(personaLimit) && personaLimit > 0) {
    return PERSONAS.slice(0, Math.min(personaLimit, PERSONAS.length));
  }
  return PERSONAS;
}

async function runPersona({ persona, runId, managerAuth, managerId, preUserRefs, inviteIds }) {
  const externalRef = `${runId}_${persona.key}`;
  const preUser = firstRow(await requestWithToken(
    'POST',
    'pre_users',
    managerAuth.access_token,
    {
      display_name: `${persona.name} ${runId.slice(-6)}`,
      status: 'staged',
      external_ref: externalRef,
      organization: 'SynergyLab Agent Pilot',
      created_by: managerId,
    },
    { Prefer: 'return=representation' }
  ));
  assert(preUser?.id, `Failed to create pre-user for persona ${persona.key}.`);
  preUserRefs.push(externalRef);

  const issuedInvite = firstRow(await requestWithToken(
    'POST',
    'rpc/issue_public_intake_invite',
    managerAuth.access_token,
    {
      target_pre_user_id: preUser.id,
      expires_in_hours: 24,
      max_submission_count: 1,
    }
  ));
  assert(
    issuedInvite?.invite_id && issuedInvite?.plain_token,
    `Failed to issue public intake invite for persona ${persona.key}.`
  );
  inviteIds.push(issuedInvite.invite_id);

  const publicUrl = `${publicIntakeBase}/${encodeURIComponent(issuedInvite.plain_token)}`;
  const linkResult = await request('GET', publicUrl, { headers: publicHeaders });
  const questions = Array.isArray(linkResult.data?.survey?.questions)
    ? linkResult.data.survey.questions
    : [];
  assert(questions.length > 0, `Public link returned no questions for persona ${persona.key}.`);
  assert(
    questions.every((question) => question.prompt_text && question.prompt_left && question.prompt_right),
    `Public link did not expose question prompt metadata for persona ${persona.key}.`
  );

  const responses = buildResponses(questions, persona);
  const skills = buildSkills(persona);
  const axObservations = buildAxObservations(persona);
  const submitResult = await request('POST', `${publicUrl}/submit`, {
    headers: {
      ...publicHeaders,
      'user-agent': 'agent-public-intake-pilot',
    },
    body: {
      respondent_name: persona.name,
      responses,
      skills,
      ax_observations: axObservations,
      consent_version: 'agent-pilot-v1',
    },
  });
  assert(
    submitResult.status === 201
      && submitResult.data?.accepted === true
      && submitResult.data?.invite_id === issuedInvite.invite_id,
    `Public intake submission failed for persona ${persona.key}.`
  );

  const summary = await requestWithToken(
    'POST',
    'rpc/get_pre_user_public_intake_summary',
    managerAuth.access_token,
    { target_pre_user_id: preUser.id }
  );
  assert(
    summary?.invite?.status === 'submitted'
      && summary?.latest_submission?.id === submitResult.data?.submission_id
      && summary?.latest_submission?.respondent_name === persona.name,
    `Admin summary did not reflect submitted state for persona ${persona.key}.`
  );

  const detail = await requestWithToken(
    'POST',
    'rpc/get_pre_user_public_submission_detail',
    managerAuth.access_token,
    { target_pre_user_id: preUser.id }
  );
  assert(
    detail?.submission?.id === submitResult.data?.submission_id
      && Array.isArray(detail.responses)
      && detail.responses.length === questions.length
      && Array.isArray(detail.skills)
      && detail.skills.length >= 3
      && Array.isArray(detail.ax_observations)
      && detail.ax_observations.length === axObservations.length,
    `Admin detail did not expose raw submission data for persona ${persona.key}.`
  );

  return {
    persona_key: persona.key,
    respondent_name: persona.name,
    pre_user_id: preUser.id,
    external_ref: externalRef,
    invite_id: issuedInvite.invite_id,
    submission_id: submitResult.data?.submission_id,
    preview_x_score: summary?.latest_submission?.preview_x_score ?? null,
    preview_y_score: summary?.latest_submission?.preview_y_score ?? null,
    response_count: detail.responses.length,
    skill_count: detail.skills.length,
    ax_observation_count: detail.ax_observations.length,
  };
}

async function main() {
  const runId = `agent_public_intake_pilot_${Date.now()}`;
  const selectedPersonas = selectPersonas();
  assert(selectedPersonas.length > 0, 'No personas selected for agent pilot.');

  await adminCreateUser(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);
  const managerAuth = await signIn(process.env.TEST_MANAGER_EMAIL, process.env.TEST_MANAGER_PASSWORD);
  const managerId = managerAuth.user?.id;
  assert(managerId, 'Failed to resolve manager id from auth response.');

  const managerProfile = await getProfileById(managerId);
  assert(managerProfile, 'Manager profile not found.');

  const prevManagerRole = managerProfile.app_role || 'manager';
  const preUserRefs = [];
  const inviteIds = [];
  const results = [];

  await setProfileRole(managerId, 'admin');
  try {
    for (const persona of selectedPersonas) {
      const result = await runPersona({
        persona,
        runId,
        managerAuth,
        managerId,
        preUserRefs,
        inviteIds,
      });
      results.push(result);
    }
  } finally {
    await setProfileRole(managerId, prevManagerRole);
    await cleanupPilotData({ preUserRefs, inviteIds });
  }

  const xScores = results.map((item) => Number(item.preview_x_score)).filter(Number.isFinite);
  const yScores = results.map((item) => Number(item.preview_y_score)).filter(Number.isFinite);
  const output = {
    run_id: runId,
    persona_count: results.length,
    data_retained_for_admin_review: !cleanup,
    note: 'Synthetic agent pilot only. This validates flow and review surfaces, not algorithm accuracy or scientific validity.',
    preview_range: {
      x_min: xScores.length ? Math.min(...xScores) : null,
      x_max: xScores.length ? Math.max(...xScores) : null,
      y_min: yScores.length ? Math.min(...yScores) : null,
      y_max: yScores.length ? Math.max(...yScores) : null,
    },
    submissions: results,
  };

  console.log(JSON.stringify(output, null, 2));
  console.log('Agent public intake pilot passed.');
}

main().catch((err) => {
  console.error('Agent public intake pilot failed.');
  console.error(err.body || err.message || err);
  process.exit(1);
});
