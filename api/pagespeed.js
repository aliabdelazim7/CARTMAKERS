// Google's own mobile speed test for the same store: POST {url} -> {ok:true, speed} or {ok:false}.
// It takes up to a minute, so the page asks for it after showing the quick result.
// Off until PAGESPEED_API_KEY is set: Google gives no free quota without a key.
import { clientIp, createLimiter, isSameOrigin, readBody } from '../server/guard.js';
import { storeUrl } from '../server/inspect-store.js';

const ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const limited = createLimiter(5);

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status) => res.status(status).json({ ok: false });
  if (req.method !== 'POST') return fail(405);
  if (!isSameOrigin(req)) return fail(403);
  const key = process.env.PAGESPEED_API_KEY;
  if (!key) return fail(503);
  const body = readBody(req);
  if (typeof body?.url !== 'string') return fail(400);
  let url;
  try { url = storeUrl(body.url); } catch { return fail(422); }
  if (limited(clientIp(req))) return fail(429);
  try {
    const query = new URLSearchParams({ url: url.href, strategy: 'mobile', category: 'performance' });
    const response = await fetch(`${ENDPOINT}?${query}`, { headers: { 'X-Goog-Api-Key': key }, signal: AbortSignal.timeout(75_000) });
    const { lighthouseResult } = await response.json();
    const lcp = lighthouseResult?.audits?.['largest-contentful-paint']?.numericValue;
    const score = lighthouseResult?.categories?.performance?.score;
    if (!response.ok || !Number.isFinite(lcp) || !Number.isFinite(score)) {
      console.error('PageSpeed gave no result', { status: response.status, reason: lighthouseResult?.runtimeError?.code });
      return fail(502);
    }
    return res.status(200).json({ ok: true, speed: { lcpMs: Math.round(lcp), score: Math.round(score * 100) } });
  } catch (error) {
    console.error('PageSpeed request error', { error: error?.name });
    return fail(502);
  }
}
