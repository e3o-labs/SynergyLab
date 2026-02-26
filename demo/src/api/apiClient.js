import { getAccessToken } from './supabaseClient.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const restBase = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1` : '';

function formatErrorMessage(text, status) {
  if (!text) return `HTTP ${status}`;
  try {
    const parsed = JSON.parse(text);
    if (typeof parsed === 'string') return parsed;
    if (parsed?.error?.message) return parsed.error.message;
    if (parsed?.message) return parsed.message;
    if (parsed?.details) return `${parsed.message || '요청 실패'} (${parsed.details})`;
    return JSON.stringify(parsed);
  } catch {
    return text;
  }
}

async function baseHeaders(extra) {
  if (!SUPABASE_ANON_KEY) {
    throw new Error('Supabase keys are not configured.');
  }
  const accessToken = await getAccessToken();
  const authToken = accessToken || SUPABASE_ANON_KEY;
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${authToken}`,
    'Content-Type': 'application/json',
    ...(extra || {}),
  };
}

async function request(method, path, body, extraHeaders) {
  if (!restBase) {
    throw new Error('Supabase URL is not configured.');
  }
  const headers = await baseHeaders(extraHeaders);
  const res = await fetch(`${restBase}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(formatErrorMessage(text, res.status));
  }
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function getProfile(userId) {
  const rows = await request('GET', `/profiles?select=id,name,role,app_role&id=eq.${userId}`);
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

export async function getMatrix() {
  return request('GET', '/matrix_scores?select=user_id,x_score,y_score,profiles(name,role)');
}

export async function getMatrixScore(userId) {
  const rows = await request('GET', `/matrix_scores?select=user_id,x_score,y_score&user_id=eq.${userId}`);
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

export async function upsertMatrixScores({ userId, xScore, yScore }) {
  return request(
    'POST',
    `/matrix_scores?on_conflict=user_id`,
    { user_id: userId, x_score: xScore, y_score: yScore },
    { Prefer: 'resolution=merge-duplicates,return=representation' }
  );
}

export async function postSurveyResponses({ userId, responses }) {
  return request('POST', '/trait_responses', responses.map((r) => ({
    user_id: userId,
    question_id: r.question_id,
    value: r.value,
  })));
}

export async function postSkills({ userId, source, summary, items }) {
  const assessmentRows = await request(
    'POST',
    '/skill_assessments',
    { user_id: userId, source, summary },
    { Prefer: 'return=representation' }
  );
  const assessmentId = Array.isArray(assessmentRows) && assessmentRows.length ? assessmentRows[0].id : null;
  if (!assessmentId) {
    throw new Error('Failed to create skill assessment.');
  }
  return request(
    'POST',
    '/skill_items',
    items.map((item) => ({
      assessment_id: assessmentId,
      tag: item.tag,
      proficiency: item.proficiency,
    }))
  );
}

export async function postMatrixOverride({ userId, xScore, yScore, reason }) {
  return request('POST', '/rpc/apply_matrix_override', {
    target_user_id: userId,
    new_x_score: xScore,
    new_y_score: yScore,
    reason,
  });
}

export async function postMatrixApprove({ userId, reason }) {
  return request('POST', '/rpc/apply_matrix_approve', {
    target_user_id: userId,
    reason,
  });
}

export async function getProfiles() {
  return request(
    'GET',
    '/profiles?select=id,name,role,team,job_family,level,status,join_date,app_role,created_at&order=created_at.desc'
  );
}

export async function updateProfile(userId, payload) {
  return request(
    'PATCH',
    `/profiles?id=eq.${encodeURIComponent(userId)}`,
    payload,
    { Prefer: 'return=representation' }
  );
}

export async function getTeams() {
  return request(
    'GET',
    '/teams?select=id,name,purpose,status,created_at,updated_at&order=created_at.desc'
  );
}

export async function createTeam(payload) {
  return request('POST', '/teams', payload, { Prefer: 'return=representation' });
}

export async function updateTeam(teamId, payload) {
  return request(
    'PATCH',
    `/teams?id=eq.${encodeURIComponent(teamId)}`,
    payload,
    { Prefer: 'return=representation' }
  );
}

export async function getTeamMembers(teamId) {
  return request(
    'GET',
    `/team_members?select=id,team_id,user_id,role_in_team,is_active,joined_at,removed_at,profiles(id,name,role,app_role)&team_id=eq.${encodeURIComponent(teamId)}&is_active=eq.true&order=joined_at.asc`
  );
}

export async function upsertTeamMember({ teamId, userId, roleInTeam }) {
  return request(
    'POST',
    '/team_members?on_conflict=team_id,user_id',
    {
      team_id: teamId,
      user_id: userId,
      role_in_team: roleInTeam || null,
      is_active: true,
      joined_at: new Date().toISOString(),
      removed_at: null,
    },
    { Prefer: 'resolution=merge-duplicates,return=representation' }
  );
}

export async function deactivateTeamMember({ teamId, userId }) {
  return request(
    'PATCH',
    `/team_members?team_id=eq.${encodeURIComponent(teamId)}&user_id=eq.${encodeURIComponent(userId)}`,
    {
      is_active: false,
      removed_at: new Date().toISOString(),
    },
    { Prefer: 'return=representation' }
  );
}

export async function getAdminAuditLogs(limit = 50) {
  return request(
    'GET',
    `/admin_audit_log?select=id,created_at,actor_id,action,target_type,target_id,reason,before_json,after_json&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function getMemberCards(limit = 100) {
  return request(
    'GET',
    `/member_cards?select=id,display_name,email,phone,external_ref,organization,status,linked_user_id,created_by,created_at,updated_at&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function createMemberCard(payload) {
  return request('POST', '/member_cards', payload, { Prefer: 'return=representation' });
}

export async function updateMemberCard(cardId, payload) {
  return request(
    'PATCH',
    `/member_cards?id=eq.${encodeURIComponent(cardId)}`,
    payload,
    { Prefer: 'return=representation' }
  );
}

export async function linkMemberCardToUser({ cardId, userId, reason }) {
  return request('POST', '/rpc/link_member_card_to_user', {
    target_card_id: cardId,
    target_user_id: userId,
    reason: reason || null,
  });
}

export async function getPreUsers(limit = 100) {
  return request(
    'GET',
    `/pre_users?select=id,display_name,email,phone,external_ref,organization,status,mapped_user_id,created_by,created_at,updated_at&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function createPreUser(payload) {
  return request('POST', '/pre_users', payload, { Prefer: 'return=representation' });
}

export async function updatePreUser(preUserId, payload) {
  return request(
    'PATCH',
    `/pre_users?id=eq.${encodeURIComponent(preUserId)}`,
    payload,
    { Prefer: 'return=representation' }
  );
}

export async function mapPreUserToAccount({ preUserId, userId, reason }) {
  return request('POST', '/rpc/map_pre_user_to_account', {
    target_pre_user_id: preUserId,
    target_user_id: userId,
    reason: reason || null,
  });
}

export async function getPreUserTraitResponses(preUserId, limit = 200) {
  return request(
    'GET',
    `/pre_trait_responses?select=id,pre_user_id,question_id,value,source,recorded_by,responded_at&pre_user_id=eq.${encodeURIComponent(preUserId)}&order=responded_at.desc&limit=${Number(limit)}`
  );
}

export async function postPreUserTraitResponses({ preUserId, responses, source = 'manager', recordedBy = null }) {
  return request(
    'POST',
    '/pre_trait_responses',
    responses.map((r) => ({
      pre_user_id: preUserId,
      question_id: r.question_id,
      value: r.value,
      source,
      recorded_by: recordedBy,
    }))
  );
}

export async function getPreUserSkillAssessments(preUserId, limit = 50) {
  return request(
    'GET',
    `/pre_skill_assessments?select=id,pre_user_id,source,summary,recorded_by,created_at,updated_at&pre_user_id=eq.${encodeURIComponent(preUserId)}&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function postPreUserSkills({ preUserId, source = 'manager', summary, items, recordedBy = null }) {
  const assessmentRows = await request(
    'POST',
    '/pre_skill_assessments',
    {
      pre_user_id: preUserId,
      source,
      summary: summary || null,
      recorded_by: recordedBy,
    },
    { Prefer: 'return=representation' }
  );
  const assessmentId = Array.isArray(assessmentRows) && assessmentRows.length ? assessmentRows[0].id : null;
  if (!assessmentId) {
    throw new Error('Failed to create pre-user skill assessment.');
  }
  return request(
    'POST',
    '/pre_skill_items',
    items.map((item) => ({
      assessment_id: assessmentId,
      tag: item.tag,
      proficiency: item.proficiency,
    }))
  );
}

export async function getMemberCardTraitResponses(cardId, limit = 200) {
  return request(
    'GET',
    `/member_trait_responses?select=id,member_card_id,question_id,value,source,recorded_by,responded_at&member_card_id=eq.${encodeURIComponent(cardId)}&order=responded_at.desc&limit=${Number(limit)}`
  );
}

export async function postMemberCardTraitResponses({ cardId, responses, source = 'manager', recordedBy = null }) {
  return request(
    'POST',
    '/member_trait_responses',
    responses.map((r) => ({
      member_card_id: cardId,
      question_id: r.question_id,
      value: r.value,
      source,
      recorded_by: recordedBy,
    }))
  );
}

export async function getMemberCardSkillAssessments(cardId, limit = 50) {
  return request(
    'GET',
    `/member_skill_assessments?select=id,member_card_id,source,summary,recorded_by,created_at,updated_at&member_card_id=eq.${encodeURIComponent(cardId)}&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function postMemberCardSkills({ cardId, source, summary, items, recordedBy = null }) {
  const assessmentRows = await request(
    'POST',
    '/member_skill_assessments',
    {
      member_card_id: cardId,
      source,
      summary: summary || null,
      recorded_by: recordedBy,
    },
    { Prefer: 'return=representation' }
  );
  const assessmentId = Array.isArray(assessmentRows) && assessmentRows.length ? assessmentRows[0].id : null;
  if (!assessmentId) {
    throw new Error('Failed to create member skill assessment.');
  }
  return request(
    'POST',
    '/member_skill_items',
    items.map((item) => ({
      assessment_id: assessmentId,
      tag: item.tag,
      proficiency: item.proficiency,
    }))
  );
}
