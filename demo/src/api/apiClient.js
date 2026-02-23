import { getAccessToken } from './supabaseClient.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const restBase = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1` : '';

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
    throw new Error(text || `HTTP ${res.status}`);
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
