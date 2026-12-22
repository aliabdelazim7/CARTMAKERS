// Checks shared by the endpoints in api/.

const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRACKED = 5000;
export const RETRY_AFTER_SECONDS = String(WINDOW_MS / 1000);

// Best effort only: each serverless instance keeps its own counter.
// The hard limit belongs in a Vercel WAF rate limiting rule on /api/.
export function createLimiter(max) {
  const hits = new Map();
  return function limited(key) {
    const now = Date.now();
    if (hits.size >= MAX_TRACKED) {
      for (const [k, times] of hits) {
        if (times[times.length - 1] <= now - WINDOW_MS) hits.delete(k);
      }
      if (hits.size >= MAX_TRACKED) hits.clear();
    }
    const recent = (hits.get(key) || []).filter((time) => time > now - WINDOW_MS);
    const over = recent.length >= max;
    if (!over) recent.push(now);
    hits.set(key, recent);
    return over;
  };
}

export function isSameOrigin(req) {
  try {
    return new URL(String(req.headers.origin)).host === String(req.headers.host);
  } catch {
    return false;
  }
}

// Vercel parses the body lazily and throws from the getter when the JSON is invalid.
export function readBody(req) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export const clientIp = (req) => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
