// Store checkup: POST {url} -> {ok:true, facts, pagespeed} or {ok:false, code, message}.
// Messages are shown to visitors as they are.
import { RETRY_AFTER_SECONDS, clientIp, createLimiter, isSameOrigin, readBody } from '../server/guard.js';
import { inspectStore, storeUrl } from '../server/inspect-store.js';

const CACHE_MS = 10 * 60 * 1000;
const MAX_CACHED = 200;
const MAX_RUNNING = 6;
const visitorLimited = createLimiter(8);
const storeLimited = createLimiter(4);
const cache = new Map();
let running = 0;

const MESSAGES = {
  invalid: 'اللينك ده مش مظبوط. اكتبه كده: mystore.com',
  private: 'اللينك ده مش متجر مفتوح للناس.',
  social: 'ده لينك صفحة سوشيال، والفحص بيشتغل على المتاجر والمواقع. لو لسه مالكش متجر، كلمنا ونبدأه سوا.',
  notfound: 'مفيش موقع على العنوان ده. راجع الحروف وجرب تاني.',
  certificate: 'شهادة الأمان بتاعة الموقع منتهية أو مش بتاعته. المتصفح بيطلع لزوارك تحذير قبل ما يدخلوا، ودي أول حاجة تتصلح.',
  slow: 'الموقع أخد وقت طويل ومردش علينا. جرب تاني بعد شوية.',
  unreachable: 'ما عرفناش نوصل للموقع. اتأكد إنه شغال وجرب تاني.',
  refused: 'الموقع مانع الفحص الآلي، فما قدرناش نقيسه. ابعتلنا اللينك ونبص عليه بنفسنا.',
  missing: 'الصفحة دي مش موجودة على الموقع. جرب لينك الصفحة الرئيسية.',
  down: 'الموقع رد علينا برسالة عطل. لو زوارك شايفين نفس الحاجة، كلمنا دلوقتي.',
  nothtml: 'اللينك ده مش صفحة موقع. جرب لينك الصفحة الرئيسية.',
  redirects: 'الموقع بيحول من صفحة لصفحة من غير ما يفتح.',
  locked: 'المتجر لسه مقفول بباسورد، فالزوار مش هيشوفوه. افتحه الأول وارجع افحصه.',
};

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, code, message = MESSAGES[code]) => res.status(status).json({ ok: false, code, message });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'method', 'الطريقة دي مش مدعومة.');
  }
  if (!isSameOrigin(req)) return fail(403, 'origin', 'الفحص بيشتغل من موقع CartMakers بس.');
  if (Number(req.headers['content-length'] || 0) > 2000) return fail(413, 'invalid');
  const body = readBody(req);
  if (typeof body?.url !== 'string') return fail(400, 'invalid');

  let url;
  try { url = storeUrl(body.url); } catch (error) { return fail(422, MESSAGES[error.code] ? error.code : 'invalid'); }

  const reply = (facts) => res.status(200).json({ ok: true, facts, pagespeed: Boolean(process.env.PAGESPEED_API_KEY) });
  const cached = cache.get(url.href);
  if (cached && cached.until > Date.now()) return reply(cached.facts);

  // The second limit protects the store: nobody can use us to flood one site.
  if (visitorLimited(clientIp(req)) || storeLimited(url.hostname)) {
    res.setHeader('Retry-After', RETRY_AFTER_SECONDS);
    return fail(429, 'limit', 'فحوصات كتير في وقت قصير. جرب تاني بعد 10 دقايق.');
  }
  if (running >= MAX_RUNNING) return fail(503, 'busy', 'في فحوصات كتير شغالة دلوقتي. جرب تاني بعد دقيقة.');

  running += 1;
  try {
    const facts = await inspectStore(url.href);
    if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value);
    cache.set(url.href, { facts, until: Date.now() + CACHE_MS });
    return reply(facts);
  } catch (error) {
    if (MESSAGES[error.code]) return fail(422, error.code);
    console.error('Checkup failed', { error: error?.name, code: error?.code });
    return fail(422, 'unreachable');
  } finally {
    running -= 1;
  }
}
