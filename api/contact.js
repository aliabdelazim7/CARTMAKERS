// Contact endpoint for the CartMakers site (Vercel Node runtime).
// POST JSON -> {ok:true} or {ok:false,message}. Error messages are shown to visitors as they are,
// so they stay in Arabic. Package names and prices come from the shared catalogue, never from the client.

import {
  DETAILED_PACKAGES,
  ECOMMERCE_PACKAGES,
  COURSE_PACKAGES,
  TRAVEL_PACKAGES,
  CLINIC_PACKAGES,
} from '../src/data/packages.js';
import { RETRY_AFTER_SECONDS, clientIp, createLimiter, isSameOrigin, readBody } from '../server/guard.js';

const PACKAGES = new Map(
  [...DETAILED_PACKAGES, ...ECOMMERCE_PACKAGES, ...COURSE_PACKAGES, ...TRAVEL_PACKAGES, ...CLINIC_PACKAGES]
    .map((pkg) => [pkg.id, pkg]),
);
const PACKAGE_IDS_BY_NAME = new Map([...PACKAGES.values()].map((pkg) => [pkg.name, pkg.id]));

const ADDONS = new Map([
  ['media', ['Media Buying', 0]],
  ['content', ['Social & Content', 0]],
  ['creative', ['Creative & Design', 0]],
  ['tracking', ['Tracking & Analytics', 2500]],
  ['cro', ['CRO & Checkout Fixes', 3500]],
  ['photo', ['Product Photography', 0]],
]);

const MAX_BODY_BYTES = 20000;
const TELEGRAM_ATTEMPTS = 2;
const TELEGRAM_TIMEOUT_MS = 5000;

const rateLimited = createLimiter(5);

// Multi-line text: drops control and text-direction characters, keeps line breaks.
function text(value, max) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .trim()
    .slice(0, max);
}

// Single-line text: a line break here could fake extra fields in the Telegram message.
function line(value, max) {
  return text(value, max * 2).replace(/\s+/g, ' ').slice(0, max);
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toLatinDigits(value) {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return /^[0-9+\s().-]+$/.test(phone) && digits.length >= 7 && digits.length <= 15;
}

// Returns a wa.me link when the number is clearly an Egyptian mobile or fully international.
function whatsappLink(phone) {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  if (/^01[0125]\d{8}$/.test(digits)) return `https://wa.me/2${digits}`;
  if (/^201[0125]\d{8}$/.test(digits)) return `https://wa.me/${digits}`;
  if (/^(\+|00)/.test(phone) && digits.length >= 10) return `https://wa.me/${digits}`;
  return '';
}

function object(value) {
  return value && typeof value === 'object' ? value : {};
}

function readLead(body) {
  const requested = object(body.package);
  const packageName = line(requested.name, 80);
  const pkg = PACKAGES.get(line(body.package_id, 40) || PACKAGE_IDS_BY_NAME.get(packageName));
  const addonIds = new Set(Array.isArray(body.addon_ids) ? body.addon_ids.slice(0, 10) : []);
  const diagnostic = object(body.diagnostic);
  return {
    name: line(body.name, 100),
    phone: toLatinDigits(line(body.phone, 40)),
    email: line(body.email, 160),
    company: line(body.company, 160),
    service: line(body.service_type, 100) || line(body.project_type, 100),
    platform: line(body.platform, 60),
    budget: line(body.budget, 100),
    timeline: line(body.timeline, 100),
    message: text(body.notes, 2000) || text(body.message, 2000),
    source: line(body.source, 60).replace(/[^a-z0-9\-_/]/gi, ''),
    cameFrom: line(body.came_from, 250),
    recommendation: line(diagnostic.recommendation, 300),
    insight: line(diagnostic.insight, 300),
    pkg,
    customPackage: pkg ? '' : packageName,
    addons: [...addonIds].filter((id) => ADDONS.has(id)).map((id) => ADDONS.get(id)),
  };
}

function formatLead(lead) {
  const egp = (amount) => `${amount.toLocaleString('en-US')} جنيه`;
  const total = lead.addons.reduce((sum, [, price]) => sum + price, lead.pkg ? lead.pkg.price : 0);
  const isTest = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
  const fields = [
    ['الاسم', lead.name],
    ['الموبايل', lead.phone],
    ['واتساب', whatsappLink(lead.phone)],
    ['البريد', lead.email],
    ['الشركة', lead.company],
    ['نوع الخدمة', lead.service],
    ['المنصة', lead.platform],
    ['الباقة', lead.pkg ? `${lead.pkg.platform} — ${lead.pkg.name} (${egp(lead.pkg.price)})` : lead.customPackage],
    ['الإضافات', lead.addons.map(([label, price]) => `${label} (${price ? egp(price) : 'حسب النطاق'})`).join('، ')],
    ['الإجمالي المبدئي', total ? egp(total) : ''],
    ['الميزانية', lead.budget],
    ['التوقيت', lead.timeline],
    ['نتيجة التشخيص', lead.recommendation],
    ['ملاحظة التشخيص', lead.insight],
    ['من صفحة', lead.source],
    ['جه منين', lead.cameFrom || 'مش معروف'],
    ['التفاصيل', lead.message],
  ];
  return [
    `<b>${isTest ? 'تجربة من نسخة Preview — مش عميل' : 'رسالة جديدة من موقع CartMakers'}</b>`,
    '',
    ...fields.filter(([, value]) => value).map(([label, value]) => `<b>${label}:</b> ${escapeHtml(value)}`),
  ].join('\n');
}

// Retries once on network errors, timeouts, 429 and 5xx. A duplicate message is better than a lost lead.
async function sendToTelegram(botToken, chatId, message) {
  for (let attempt = 1; attempt <= TELEGRAM_ATTEMPTS; attempt += 1) {
    let retryable = true;
    try {
      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.ok) return true;
      console.error('Telegram delivery failed', { attempt, status: response.status, reason: result?.description });
      retryable = response.status === 429 || response.status >= 500;
    } catch (error) {
      // Log the error name only: the request URL holds the bot token.
      console.error('Telegram request error', { attempt, error: error?.name });
    }
    if (!retryable) return false;
    if (attempt < TELEGRAM_ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const fail = (status, message) => res.status(status).json({ ok: false, message });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'الطريقة دي مش مدعومة.');
  }
  if (!isSameOrigin(req)) return fail(403, 'الطلب لازم يتبعت من موقع CartMakers.');
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return fail(415, 'صيغة الطلب مش مدعومة.');
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    return fail(413, 'الرسالة أطول من المسموح. اختصرها وحاول تاني.');
  }

  const body = readBody(req);
  if (!body) return fail(400, 'البيانات وصلت ناقصة. حاول تاني.');
  if (body.website) return fail(422, 'الطلب ما اتقبلش. حدّث الصفحة وحاول تاني.');

  const lead = readLead(body);
  if (lead.name.length < 2) return fail(422, 'من فضلك اكتب اسمك.');
  if (!isValidPhone(lead.phone)) return fail(422, 'من فضلك اكتب رقم موبايل أو واتساب صحيح.');
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) {
    return fail(422, 'من فضلك اكتب بريد إلكتروني صحيح.');
  }

  if (rateLimited(clientIp(req))) {
    res.setHeader('Retry-After', RETRY_AFTER_SECONDS);
    return fail(429, 'بعت طلبات كتير في وقت قصير. حاول تاني بعد 10 دقايق.');
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.error('Telegram contact integration is not configured.');
    return fail(503, 'الإرسال مش متاح دلوقتي.');
  }

  const delivered = await sendToTelegram(botToken, chatId, formatLead(lead));
  if (!delivered) return fail(502, 'الطلب ما وصلش للفريق.');
  return res.status(200).json({ ok: true, message: 'وصلنا طلبك.' });
}
