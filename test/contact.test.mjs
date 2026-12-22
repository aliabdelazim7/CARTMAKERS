import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import handler from '../api/contact.js';

const LEAD = { name: 'أحمد علي', phone: '01012345678' };
let sent;
let telegram;
let nextIp = 1;

beforeEach(() => {
  sent = [];
  telegram = [];
  process.env.TELEGRAM_BOT_TOKEN = 'test-token';
  process.env.TELEGRAM_CHAT_ID = 'test-chat';
  process.env.VERCEL_ENV = 'production';
  console.error = () => {};
  globalThis.fetch = async (url, options) => {
    sent.push(JSON.parse(options.body).text);
    const reply = telegram.shift() || { status: 200, body: { ok: true } };
    if (reply instanceof Error) throw reply;
    return new Response(JSON.stringify(reply.body), { status: reply.status });
  };
});

async function post(body, { method = 'POST', headers = {}, ip = `10.0.0.${nextIp++}` } = {}) {
  const req = {
    method,
    body,
    headers: {
      host: 'www.cart-makers.com',
      origin: 'https://www.cart-makers.com',
      'content-type': 'application/json',
      'x-real-ip': ip,
      ...headers,
    },
  };
  const result = { headers: {} };
  const res = {
    setHeader(name, value) { result.headers[name] = value; },
    status(code) { result.status = code; return res; },
    json(payload) { result.body = payload; return res; },
  };
  await handler(req, res);
  return result;
}

test('the contact page payload arrives with package, platform, service and notes', async () => {
  const result = await post({
    ...LEAD,
    platform: 'WooCommerce',
    service_type: 'المتاجر الإلكترونية',
    package: { platform: 'WooCommerce', name: 'Business Store', price: 1 },
    notes: 'سطر أول\nسطر تاني',
    website: '',
    source: 'contact-page',
  });
  assert.equal(result.status, 200);
  assert.match(sent[0], /<b>المنصة:<\/b> WooCommerce/);
  assert.match(sent[0], /Business Store \(7,000 جنيه\)/);
  assert.match(sent[0], /المتاجر الإلكترونية/);
  assert.match(sent[0], /سطر أول\nسطر تاني/);
  assert.match(sent[0], /https:\/\/wa\.me\/201012345678/);
});

test('every package category is priced by the server', async () => {
  const prices = { 'wp-5000': '5,000', 'wc-10000': '10,000', 'lms-15000': '15,000', 'trv-7000': '7,000', 'cln-5000': '5,000' };
  for (const [id, price] of Object.entries(prices)) {
    await post({ ...LEAD, package_id: id });
    assert.ok(sent.at(-1).includes(`<b>الإجمالي المبدئي:</b> ${price} جنيه`), id);
  }
});

test('a custom scope keeps its label and has no price', async () => {
  await post({ ...LEAD, package_id: 'custom', package: { name: 'Custom Scope', price: 0 } });
  assert.match(sent[0], /<b>الباقة:<\/b> Custom Scope/);
  assert.doesNotMatch(sent[0], /الإجمالي/);
});

test('repeated and inherited ids do not change the total or crash', async () => {
  const result = await post({ ...LEAD, package_id: 'constructor', addon_ids: ['cro', 'cro', 'constructor', {}] });
  assert.equal(result.status, 200);
  assert.match(sent[0], /<b>الإجمالي المبدئي:<\/b> 3,500 جنيه/);
});

test('markup is escaped and a single-line field cannot fake another field', async () => {
  await post({ ...LEAD, name: '<a href="x">A</a>\nالباقة: مجانًا' });
  assert.match(sent[0], /&lt;a href=&quot;x&quot;&gt;A&lt;\/a&gt; الباقة: مجانًا/);
});

test('oversized fields stay under the Telegram message limit', async () => {
  const long = 'x'.repeat(9000);
  const result = await post({
    name: long, phone: '01012345678', company: long, service_type: long, platform: long, budget: long,
    timeline: long, notes: long, source: long, package_id: 'wc-10000', addon_ids: ['media', 'content', 'creative', 'tracking', 'cro', 'photo'],
    diagnostic: { recommendation: long, insight: long },
  });
  assert.equal(result.status, 200);
  assert.ok(sent[0].length <= 4096, `message length ${sent[0].length}`);
});

test('bad requests are refused before anything is sent', async () => {
  const cases = [
    [405, LEAD, { method: 'GET' }],
    [403, LEAD, { headers: { origin: 'https://evil.example' } }],
    [403, LEAD, { headers: { origin: undefined } }],
    [415, LEAD, { headers: { 'content-type': 'text/plain' } }],
    [413, LEAD, { headers: { 'content-length': '20001' } }],
    [400, '{broken', {}],
    [422, { ...LEAD, website: 'spam' }, {}],
    [422, { ...LEAD, name: ' ' }, {}],
    [422, { ...LEAD, phone: '-------' }, {}],
    [422, { ...LEAD, email: 'nope' }, {}],
  ];
  for (const [status, body, options] of cases) {
    assert.equal((await post(body, options)).status, status);
  }
  assert.equal(sent.length, 0);
});

test('Arabic digits are accepted', async () => {
  const result = await post({ ...LEAD, phone: '٠١٠١٢٣٤٥٦٧٨' });
  assert.equal(result.status, 200);
  assert.match(sent[0], /01012345678/);
});

test('the sixth request from one address within the window is limited', async () => {
  for (let i = 0; i < 5; i += 1) assert.equal((await post(LEAD, { ip: '10.9.9.9' })).status, 200);
  const result = await post(LEAD, { ip: '10.9.9.9' });
  assert.equal(result.status, 429);
  assert.equal(result.headers['Retry-After'], '600');
});

test('a temporary Telegram failure is retried once', async () => {
  telegram = [new TypeError('network'), { status: 200, body: { ok: true } }];
  assert.equal((await post(LEAD)).status, 200);
  assert.equal(sent.length, 2);
});

test('a lead that was not delivered is never reported as sent', async () => {
  telegram = [{ status: 500, body: {} }, { status: 500, body: {} }];
  assert.equal((await post(LEAD)).status, 502);
  telegram = [{ status: 400, body: { ok: false } }];
  sent = [];
  assert.equal((await post(LEAD)).status, 502);
  assert.equal(sent.length, 1);
  delete process.env.TELEGRAM_CHAT_ID;
  assert.equal((await post(LEAD)).status, 503);
});

test('a preview deployment works on its own host and labels the message as a test', async () => {
  process.env.VERCEL_ENV = 'preview';
  const headers = { host: 'cartmakers-preview.vercel.app', origin: 'https://cartmakers-preview.vercel.app' };
  assert.equal((await post(LEAD, { headers })).status, 200);
  assert.match(sent[0], /Preview/);
});

test('the message says where the visitor came from, and says so when it is unknown', async () => {
  await post({ ...LEAD, came_from: 'facebook / <b>paid</b>\nالاسم: مزور' });
  assert.match(sent[0], /<b>جه منين:<\/b> facebook \/ &lt;b&gt;paid&lt;\/b&gt; الاسم: مزور/);
  await post(LEAD);
  assert.match(sent[1], /<b>جه منين:<\/b> مش معروف/);
});
