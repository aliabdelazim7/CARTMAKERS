// Contact endpoint for the CartMakers site.
// Runs on Vercel's Node runtime (no PHP runtime dependency). Same contract as before:
// POST JSON -> {ok:true} or {ok:false,message}; prices are computed here from ids only.

const PACKAGES = {
  'wp-5000': ['WordPress', 'Starter Website', 5000],
  'wp-7000': ['WordPress', 'Business Website', 7000],
  'wp-10000': ['WordPress', 'Premium Website', 10000],
  'wc-5000': ['WooCommerce', 'Starter Store', 5000],
  'wc-7000': ['WooCommerce', 'Business Store', 7000],
  'wc-10000': ['WooCommerce', 'Premium Store', 10000],
};
const ADDONS = {
  media: ['Media Buying', 0],
  content: ['Social & Content', 0],
  creative: ['Creative & Design', 0],
  tracking: ['Tracking & Analytics', 2500],
  cro: ['CRO & Checkout Fixes', 3500],
  photo: ['Product Photography', 0],
};

const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => t > now - windowMs);
  if (list.length >= 5) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

function str(value, max) {
  const out = typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim() : '';
  return max ? out.slice(0, max) : out;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, message: 'Method not allowed' });
    return;
  }

  const origin = String(req.headers.origin || '');
  if (origin && !/^https:\/\/(www\.)?cart-makers\.com$/.test(origin) && !/^http:\/\/localhost(:\d+)?$/.test(origin)) {
    res.status(403).json({ ok: false, message: 'Forbidden' });
    return;
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    res.status(415).json({ ok: false, message: 'Unsupported content type' });
    return;
  }
  if (Number(req.headers['content-length'] || 0) > 20000) {
    res.status(413).json({ ok: false, message: 'Request too large' });
    return;
  }

  const body = parseBody(req);
  const name = str(body.name, 100);
  const email = str(body.email, 160);
  const company = str(body.company, 160);
  const phone = str(body.phone, 40);
  const projectType = str(body.project_type, 100);
  const budget = str(body.budget, 100);
  const timeline = str(body.timeline, 100);
  const message = str(body.message, 3000);
  const website = str(body.website, 200);

  if (website !== '') {
    res.status(422).json({ ok: false, message: 'Invalid submission.' });
    return;
  }
  const phoneOk = /^[0-9\u0660-\u0669+\s().-]{7,40}$/u.test(phone);
  if (!name || (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) || !phoneOk) {
    res.status(422).json({ ok: false, message: 'Please provide your name and a valid phone number.' });
    return;
  }

  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    res.setHeader('Retry-After', '600');
    res.status(429).json({ ok: false, message: 'Too many requests. Please try again later.' });
    return;
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || '';
  if (!botToken || !chatId) {
    console.error('Telegram contact integration is not configured.');
    res.status(503).json({ ok: false, message: 'The contact channel is temporarily unavailable.' });
    return;
  }

  const packageId = str(body.package_id, 40);
  const pkg = PACKAGES[packageId];
  const addonIds = Array.isArray(body.addon_ids) ? body.addon_ids.slice(0, 10) : [];
  let estimatedTotal = pkg ? pkg[2] : 0;
  const addonLabels = [];
  for (const id of addonIds) {
    if (typeof id === 'string' && ADDONS[id]) {
      const [label, price] = ADDONS[id];
      addonLabels.push(escapeHtml(label + (price > 0 ? ` (+ ${price.toLocaleString('en-US')} EGP)` : ' (حسب النطاق)')));
      estimatedTotal += price;
    }
  }
  const source = str(body.source, 60).replace(/[^a-z0-9\-_/]/gi, '');
  const diagnostic = body.diagnostic && typeof body.diagnostic === 'object' ? body.diagnostic : {};

  const lines = ['<b>رسالة جديدة من موقع CartMakers</b>', ''];
  lines.push(`<b>الاسم:</b> ${escapeHtml(name)}`);
  lines.push(`<b>البريد:</b> ${escapeHtml(email !== '' ? email : 'سيتم أخذه في المكالمة')}`);
  lines.push(`<b>الشركة:</b> ${escapeHtml(company !== '' ? company : 'غير مذكور')}`);
  lines.push(`<b>واتساب:</b> ${escapeHtml(phone !== '' ? phone : 'غير مذكور')}`);
  lines.push(`<b>نوع الطلب:</b> ${escapeHtml(projectType !== '' ? projectType : 'غير محدد')}`);
  lines.push(`<b>الميزانية:</b> ${escapeHtml(budget !== '' ? budget : 'غير محددة')}`);
  lines.push(`<b>التوقيت:</b> ${escapeHtml(timeline !== '' ? timeline : 'غير محدد')}`);
  if (pkg) lines.push(`<b>الباقة:</b> ${escapeHtml(`${pkg[0]} — ${pkg[1]}`)}`);
  if (addonLabels.length) lines.push(`<b>الإضافات:</b> ${addonLabels.join('، ')}`);
  if (estimatedTotal > 0) lines.push(`<b>الإجمالي المبدئي:</b> ${estimatedTotal.toLocaleString('en-US')} جنيه`);
  if (diagnostic.recommendation) lines.push(`<b>نتيجة التشخيص:</b> ${escapeHtml(String(diagnostic.recommendation))}`);
  if (diagnostic.insight) lines.push(`<b>Insight:</b> ${escapeHtml(String(diagnostic.insight))}`);
  lines.push(message !== '' ? `<b>الرسالة:</b> ${escapeHtml(message.slice(0, 1000))}` : '<b>التفاصيل:</b> سيتم استكمالها في المكالمة');
  if (source !== '') lines.push(`<b>من صفحة:</b> ${escapeHtml(source)}`);

  const form = new URLSearchParams({
    chat_id: chatId,
    text: lines.join('\n'),
    parse_mode: 'HTML',
    disable_web_page_preview: 'true',
  });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || !result.ok) {
      console.error('Telegram delivery failed', response.status, result && result.description);
      res.status(502).json({ ok: false, message: 'Could not deliver the brief. Please try again.' });
      return;
    }
  } catch (error) {
    console.error('Telegram request error', error && error.message);
    res.status(502).json({ ok: false, message: 'Could not deliver the brief. Please try again.' });
    return;
  }

  res.status(200).json({ ok: true, message: 'Thanks — your brief was sent to the CartMakers team.' });
}
