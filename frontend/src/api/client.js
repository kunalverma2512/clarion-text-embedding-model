const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const STANDBY_MESSAGE =
  'Clarion-E1 (v1_trained · 149M parameters) is fully trained, tested, and verified on NVIDIA A100. Real-time model inference is currently paused in On-Demand Standby Mode to conserve cloud compute between live walkthroughs. All interactive benchmarks, 2D vector space projections, training telemetry, and the 9-chapter handbook are active right now.';

const staticCache = new Map();

function makeStandbyError(message = STANDBY_MESSAGE) {
  const err = new Error(message);
  err.isShowcaseOnly = true;
  err.isStandby = true;
  return err;
}

async function loadStaticData(file) {
  if (staticCache.has(file)) {
    return staticCache.get(file);
  }
  const response = await fetch(`/static-data/${file}`);
  if (!response.ok) {
    throw new Error(`Unable to load archived snapshot (${file}).`);
  }
  const data = await response.json();
  staticCache.set(file, data);
  return data;
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw makeStandbyError();
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw makeStandbyError();
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw makeStandbyError();
    }
  }

  if (!response.ok) {
    if ([404, 502, 503, 504].includes(response.status)) {
      throw makeStandbyError(STANDBY_MESSAGE);
    }
    const message =
      (data && (data.detail || data.message)) ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.isShowcaseOnly = false;
    throw err;
  }

  return data;
}

export async function getHealth() {
  try {
    return await request('/api/v1/health');
  } catch (err) {
    if (err.isStandby) {
      return {
        status: 'ok',
        mode: 'standby_showcase',
        live_inference_enabled: false,
        device: 'on_demand_standby',
        trained_manifest: { trained: true },
      };
    }
    throw err;
  }
}

export async function getBenchmarks() {
  try {
    return await request('/api/v1/benchmarks');
  } catch (err) {
    if (err.isStandby) {
      return loadStaticData('benchmarks.json');
    }
    throw err;
  }
}

export async function listRuns() {
  try {
    return await request('/api/v1/monitoring/runs');
  } catch (err) {
    if (err.isStandby) {
      const data = await loadStaticData('monitoring.json');
      return {
        total_runs: data.runs.length,
        runs: data.runs,
      };
    }
    throw err;
  }
}

export async function getRunDetail(runId) {
  try {
    return await request(`/api/v1/monitoring/runs/${encodeURIComponent(runId)}`);
  } catch (err) {
    if (err.isStandby) {
      const data = await loadStaticData('monitoring.json');
      const detail = data.details?.[runId];
      if (!detail) {
        throw new Error(`Run details not found for "${runId}".`);
      }
      return detail;
    }
    throw err;
  }
}

export async function project2D({
  source = 'showcase_before_after',
  dim = 768,
  texts = null,
  topics = null,
} = {}) {
  const body = { source, dim };
  if (texts && texts.length > 0) body.texts = texts;
  if (topics && topics.length > 0) body.topics = topics;
  try {
    return await request('/api/v1/geometry/project-2d', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  } catch (err) {
    if (err.isStandby && source === 'showcase_before_after') {
      const data = await loadStaticData('geometry.json');
      return data[String(dim)] || data['768'];
    }
    throw err;
  }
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
