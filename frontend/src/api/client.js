const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.isShowcaseOnly = response.status === 503;
    throw err;
  }

  return data;
}

export function getHealth() {
  return request('/api/v1/health');
}

export function getBenchmarks() {
  return request('/api/v1/benchmarks');
}

export function listRuns() {
  return request('/api/v1/monitoring/runs');
}

export function getRunDetail(runId) {
  return request(`/api/v1/monitoring/runs/${encodeURIComponent(runId)}`);
}

export function project2D({
  source = 'showcase_before_after',
  dim = 768,
  texts = null,
  topics = null,
} = {}) {
  const body = { source, dim };
  if (texts && texts.length > 0) body.texts = texts;
  if (topics && topics.length > 0) body.topics = topics;
  return request('/api/v1/geometry/project-2d', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function embedTexts({ texts, mode = 'query', dim = 768, model = 'trained' }) {
  return request('/api/v1/embed', {
    method: 'POST',
    body: JSON.stringify({ texts, mode, dim, model }),
  });
}

export function compareTexts({
  text_a,
  text_b,
  mode = 'query',
  dim = 768,
  include_baseline = true,
}) {
  return request('/api/v1/compare', {
    method: 'POST',
    body: JSON.stringify({ text_a, text_b, mode, dim, include_baseline }),
  });
}

export function semanticSearch({ query, dim = 768, top_k = 5, model = 'trained' }) {
  return request('/api/v1/search', {
    method: 'POST',
    body: JSON.stringify({ query, dim, top_k, model }),
  });
}

export function inspectTokens({ text, mode = 'query', max_length = 128 }) {
  return request('/api/v1/inspect', {
    method: 'POST',
    body: JSON.stringify({ text, mode, max_length }),
  });
}
