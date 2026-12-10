import { getAccessToken } from './supabaseClient.js';
import { normalizeEmail } from '../lib/accountAccess.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const PUBLIC_INTAKE_FUNCTION_BASE_URL = import.meta.env.VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL
  ? import.meta.env.VITE_PUBLIC_INTAKE_FUNCTION_BASE_URL.replace(/\/$/, '')
  : import.meta.env.VITE_PUBLIC_INTAKE_BASE_URL
    ? import.meta.env.VITE_PUBLIC_INTAKE_BASE_URL.replace(/\/$/, '')
  : (SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/public-intake` : '');

const restBase = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1` : '';
const ACCOUNT_ACCESS_FUNCTION_URL = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/account-access` : '';
const MATRIX_DISPLAY_MODES = ['self_only', 'weighted_mix', 'manager_only'];
const PRIVILEGED_ROLES = new Set(['manager', 'admin']);

export function normalizeMatrixDisplayMode(displayMode, appRole = 'user') {
  const mode = MATRIX_DISPLAY_MODES.includes(displayMode) ? displayMode : 'self_only';
  if (!PRIVILEGED_ROLES.has(appRole)) {
    return 'self_only';
  }
  return mode;
}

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

function getPublicIntakePageBaseUrl() {
  if (import.meta.env.VITE_PUBLIC_INTAKE_PAGE_BASE_URL) {
    return import.meta.env.VITE_PUBLIC_INTAKE_PAGE_BASE_URL.replace(/\/$/, '');
  }
  if (typeof window === 'undefined') {
    return '';
  }
  return `${window.location.origin.replace(/\/$/, '')}/public/intake`;
}

async function publicFunctionRequest(method, path, body) {
  if (!PUBLIC_INTAKE_FUNCTION_BASE_URL) {
    throw new Error('Public intake function URL is not configured.');
  }
  if (!SUPABASE_ANON_KEY) {
    throw new Error('Supabase anon key is not configured.');
  }
  const res = await fetch(`${PUBLIC_INTAKE_FUNCTION_BASE_URL}${path}`, {
    method,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    const error = new Error(formatErrorMessage(text, res.status));
    try {
      const parsed = JSON.parse(text);
      error.code = parsed?.error?.code ?? null;
      error.details = parsed?.error?.details ?? null;
    } catch {
      error.code = null;
      error.details = null;
    }
    throw error;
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

export async function getMatrix({ displayMode = 'self_only', appRole = 'user' } = {}) {
  const normalizedMode = normalizeMatrixDisplayMode(displayMode, appRole);
  const rows = await request('POST', '/rpc/get_matrix_view', {
    display_mode: normalizedMode,
  });
  if (Array.isArray(rows)) {
    return rows.map((row) => ({
      user_id: row.user_id,
      x_score: row.x_score,
      y_score: row.y_score,
      profiles: {
        name: row.name,
        role: row.role,
      },
    }));
  }
  return rows;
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

export async function getTraitSurveyQuestions(surveyId) {
  if (!surveyId) {
    throw new Error('Survey id is required.');
  }
  return request(
    'GET',
    `/trait_questions?select=id,survey_id,category,prompt_text,prompt_left,prompt_right,order_index,is_active&survey_id=eq.${encodeURIComponent(surveyId)}&is_active=eq.true&order=order_index.asc`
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

export async function getTeamSynergyReport(teamId) {
  return request('POST', '/rpc/get_team_synergy_report', {
    target_team_id: teamId,
  });
}

export async function recomputeTeamSynergyReport({ teamId, reason = null }) {
  return request('POST', '/rpc/recompute_team_synergy_report', {
    target_team_id: teamId,
    reason,
  });
}

export async function getTeamSynergyHistory(teamId, limit = 20) {
  return request(
    'GET',
    `/team_synergy_history?select=id,team_id,score_total,metrics_json,reason,created_at&team_id=eq.${encodeURIComponent(teamId)}&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function getAdminAuditLogs(limit = 50) {
  return request(
    'GET',
    `/admin_audit_log?select=id,created_at,actor_id,action,target_type,target_id,reason,before_json,after_json&order=created_at.desc&limit=${Number(limit)}`
  );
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

export async function mapPreUserToAccount({ preUserId, userId, reason = null }) {
  return request('POST', '/rpc/map_pre_user_to_account', {
    target_pre_user_id: preUserId,
    target_user_id: userId,
    reason,
  });
}

export async function getPreUserMappingHistory(preUserId, limit = 20) {
  return request(
    'GET',
    `/pre_user_mapping_history?select=id,pre_user_id,previous_user_id,mapped_user_id,mapped_by,reason,mapped_at&pre_user_id=eq.${encodeURIComponent(preUserId)}&order=mapped_at.desc&limit=${Number(limit)}`
  );
}

export async function issuePublicIntakeInvite({
  preUserId,
  surveyId = null,
  expiresInHours = 168,
  maxSubmissionCount = 1,
  respondentAlias = null,
}) {
  return request('POST', '/rpc/issue_public_intake_invite', {
    target_pre_user_id: preUserId,
    target_survey_id: surveyId,
    expires_in_hours: expiresInHours,
    max_submission_count: maxSubmissionCount,
    respondent_alias: respondentAlias,
  });
}

export async function revokePublicIntakeInvite({ inviteId, reason = null }) {
  return request('POST', '/rpc/revoke_public_intake_invite', {
    target_invite_id: inviteId,
    reason,
  });
}

export async function getPreUserPublicIntakeSummary(preUserId) {
  return request('POST', '/rpc/get_pre_user_public_intake_summary', {
    target_pre_user_id: preUserId,
  });
}

export async function getPreUserPublicSubmissionDetail(preUserId, submissionId = null) {
  return request('POST', '/rpc/get_pre_user_public_submission_detail', {
    target_pre_user_id: preUserId,
    target_submission_id: submissionId,
  });
}

export function buildPublicIntakeUrl(token) {
  const pageBaseUrl = getPublicIntakePageBaseUrl();
  if (!token || !pageBaseUrl) return '';
  return `${pageBaseUrl}/${encodeURIComponent(token)}`;
}

export async function getPublicIntakeLink(token) {
  if (!token) {
    throw new Error('Public intake token is required.');
  }
  return publicFunctionRequest('GET', `/${encodeURIComponent(token)}`);
}

export async function submitPublicIntake({
  token,
  respondentName,
  responses,
  skills,
  axObservations = [],
  consentVersion = 'public-intake-v1',
}) {
  if (!token) {
    throw new Error('Public intake token is required.');
  }
  return publicFunctionRequest('POST', `/${encodeURIComponent(token)}/submit`, {
    respondent_name: respondentName,
    responses,
    skills,
    ax_observations: axObservations,
    consent_version: consentVersion,
  });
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

// ---------------------------------------------------------------------------
// 이메일 인증 기반 계정 접근 (docs/specs/account-access-update-2026-12-07.sql)
// ---------------------------------------------------------------------------

// 로그인 전에 호출한다. 관리자가 허용한 이메일이면 인증 메일(초대 또는 비밀번호 재설정)이 발송된다.
// 허용 여부는 응답으로 구분되지 않는다(항상 같은 안내 문구).
export async function requestAccountAccess(email) {
  if (!ACCOUNT_ACCESS_FUNCTION_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase URL/키가 설정되지 않았습니다.');
  }
  const res = await fetch(ACCOUNT_ACCESS_FUNCTION_URL, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: normalizeEmail(email),
      redirect_to: typeof window !== 'undefined' ? `${window.location.origin}/` : undefined,
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(formatErrorMessage(text, res.status));
  }
  try {
    return JSON.parse(text);
  } catch {
    return { ok: true, message: '' };
  }
}

// 아래 3개는 admin 전용(RLS: signup_allowlist_admin_all).
export async function getSignupAllowlist(limit = 200) {
  return request(
    'GET',
    `/signup_allowlist?select=email,note,invited_by,created_at,last_request_at,request_count&order=created_at.desc&limit=${Number(limit)}`
  );
}

export async function addSignupAllowlistEmail({ email, note }) {
  const trimmedNote = String(note ?? '').trim();
  return request(
    'POST',
    '/signup_allowlist',
    { email: normalizeEmail(email), note: trimmedNote || null },
    { Prefer: 'return=representation' }
  );
}

export async function removeSignupAllowlistEmail(email) {
  return request('DELETE', `/signup_allowlist?email=eq.${encodeURIComponent(normalizeEmail(email))}`);
}
