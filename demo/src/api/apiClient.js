const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(method, path, body) {
  if (!API_BASE) {
    throw new Error('API base URL is not configured.');
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json().catch(() => ({}));
}

export async function postSurveyResponses({ surveyId, userId, responses }) {
  return request('POST', `/surveys/${surveyId}/responses`, { user_id: userId, responses });
}

export async function postSkills({ userId, source, summary, items }) {
  return request('POST', `/skills/${userId}`, { source, summary, items });
}

export async function getMatrix() {
  return request('GET', '/matrix');
}
