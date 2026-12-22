import assert from 'node:assert/strict';
import dns from 'node:dns';
import { EventEmitter } from 'node:events';
import https from 'node:https';
import { test } from 'node:test';
import handler from '../api/checkup.js';
import pagespeed from '../api/pagespeed.js';
import { createAgents, isPublicAddress, publicLookup, publicUrl, safeFetch } from '../server/safe-fetch.js';
import { readPage, readTracking, storeUrl, tagsOf } from '../server/inspect-store.js';
import { buildReport, reportText } from '../src/data/checkup.js';

console.error = () => {};
let nextIp = 1;
async function post(body, { headers = {}, ip = `10.1.0.${nextIp++}`, method = 'POST', to = handler } = {}) {
  const result = { headers: {} };
  const res = { setHeader(k, v) { result.headers[k] = v; }, status(code) { result.status = code; return res; }, json(payload) { result.body = payload; return res; } };
  await to({ method, body, headers: { host: 'www.cart-makers.com', origin: 'https://www.cart-makers.com', 'x-real-ip': ip, ...headers } }, res);
  return result;
}

test('internal and reserved addresses are never public', () => {
  for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.4.4', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '198.18.0.1', '224.0.0.1', '255.255.255.255',
    '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:a9fe:a9fe', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:0:1::1', 'nonsense']) assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ['1.1.1.1', '76.76.21.21', '2606:4700::1111', '2a00:1450:4001:81b::200e']) assert.equal(isPublicAddress(ip), true, ip);
});

test('only ordinary web addresses are accepted', () => {
  for (const url of ['http://127.0.0.1', 'http://2130706433/', 'http://0x7f.1/', 'http://[::1]/', 'https://localhost/', 'https://db.internal/', 'https://store.com:8443/', 'https://user:pass@store.com/', 'file:///etc/passwd', 'gopher://store.com/', 'https://intranet/', '']) {
    assert.throws(() => publicUrl(url), { code: 'invalid' }, url);
  }
  assert.equal(storeUrl(' MyStore.com/shop#top ').href, 'https://mystore.com/shop');
  assert.throws(() => storeUrl('https://www.instagram.com/mystore'), { code: 'social' });
});

test('a public name that points inside is refused when connecting', async (t) => {
  t.mock.method(dns, 'lookup', (_host, _options, done) => done(null, [{ address: '93.184.216.34', family: 4 }, { address: '169.254.169.254', family: 4 }]));
  await assert.rejects(new Promise((resolve, reject) => publicLookup('store.com', { all: true }, (e, v) => (e ? reject(e) : resolve(v)))), { code: 'private' });
  const { agents, close } = createAgents();
  await assert.rejects(safeFetch('https://store.com/', { agents }), { code: 'private' });
  close();
});

test('a redirect cannot lead to an internal address', async (t) => {
  let calls = 0;
  t.mock.method(https, 'request', () => {
    calls += 1;
    const req = new EventEmitter();
    req.end = () => { const res = new EventEmitter(); Object.assign(res, { statusCode: 302, headers: { location: 'http://169.254.169.254/latest/meta-data/' }, destroy() {} }); req.emit('response', res); };
    return req;
  });
  await assert.rejects(safeFetch('https://store.com/', { agents: {} }), { code: 'invalid' });
  assert.equal(calls, 1);
});

test('the Pixel is found however a platform writes it', () => {
  const found = (code) => readTracking(code).pixelIds;
  assert.deepEqual(found("fbq('init', '1234567890123456');"), ['1234567890123456']);
  assert.deepEqual(found('"vtp_html":"\\u003Cscript\\u003Efbq(\\"init\\",\\"1234567890123456\\")"'), ['1234567890123456']);
  assert.deepEqual(found('<img src="https://www.facebook.com/tr?id=1234567890123456&ev=PageView">'), ['1234567890123456']);
  assert.deepEqual(found('"configuration":"{\\"pixel_id\\":\\"1234567890123456\\",\\"pixel_type\\":\\"facebook_pixel\\"}"'), ['1234567890123456']);
  assert.deepEqual(found('pysOptions = {"facebook":{"pixelIds":["1234567890123456"]}}'), ['1234567890123456']);
  assert.deepEqual(found('"pixel_id":"1234567890123456","pixel_type":"tiktok"'), []);
  assert.deepEqual(readTracking("(function(){})('GTM-ABC1234')").containers, ['GTM-ABC1234']);
});

test('the page is read the way a phone sees it', () => {
  const page = readPage(`<html><head><title>متجر</title><meta name=viewport content="width=device-width"><meta property="og:image" content="/s.jpg">
    <script src="/a.js"></script><script>var x = "<img src=/not-a-picture.jpg>";</script><!-- <img src="/hidden.jpg"> --></head><body>
    <img src="/big.jpg" srcset="/s.jpg 300w, /m.jpg 800w, /l.jpg 2000w"><img src="/lazy.jpg" loading="lazy"><img src="data:image/gif;base64,x" data-src="/later.jpg">
    <img src="http://127.0.0.1/x.jpg"><a href="https://wa.me/201">x</a></body></html>`, new URL('https://store.com/'));
  assert.deepEqual(page.files.map((f) => f.url), ['https://store.com/a.js', 'https://store.com/m.jpg', 'https://store.com/lazy.jpg', 'https://store.com/later.jpg']);
  assert.equal(page.viewport, 'width=device-width');
  assert.equal(page.whatsapp && page.shareImage, true);
  assert.equal(page.eagerImages, 2);
});

test('a page built to stall the reader does not', () => {
  const started = Date.now();
  for (const evil of ['<img'.repeat(500_000), '<img '.repeat(500_000) + '>', '<!--'.repeat(500_000), `<img ${'a="'.repeat(500_000)}>`, '<script>'.repeat(300_000), `<img srcset="${', '.repeat(500_000)}">`]) {
    for (const tag of tagsOf(evil)) void tag;
    readPage(evil, new URL('https://store.com/'));
    readTracking(evil);
  }
  readTracking('fbq('.repeat(500_000) + '\\'.repeat(500_000) + 'facebook.com/tr?'.repeat(100_000));
  assert.ok(Date.now() - started < 8000, `${Date.now() - started} ms`);
});

const FACTS = {
  url: 'https://store.com/', host: 'store.com', platform: 'WooCommerce', region: 'fra1', responseMs: 400, pageBytes: 1e6, scripts: 5, images: 4, eagerImages: 2, heavyImages: [], oldFormatImages: 0,
  uncached: 0, compressed: true, https: true, redirectsToHttps: true, viewport: 'width=device-width, initial-scale=1', title: true, description: true, noindex: false, shareImage: true, whatsapp: true, phone: true,
  pixelIds: ['1234567890123456'], pixelCode: true, containers: [], analytics: true, tiktok: false, snapchat: false,
};

test('a healthy store gets no invented problems', () => {
  const report = buildReport(FACTS);
  assert.deepEqual(report.cards.map((c) => c.status), ['good', 'good', 'good']);
  assert.equal(report.issues, 0);
});

test('problems are graded from what was measured', () => {
  const facts = { ...FACTS, responseMs: 2500, viewport: null, pixelIds: [], pixelCode: false, heavyImages: [{ name: 'a.png', bytes: 2e6 }], https: false, redirectsToHttps: false };
  const report = buildReport(facts);
  assert.deepEqual(report.cards.map((c) => c.status), ['bad', 'bad', 'bad']);
  assert.equal(report.cards[0].value, '2.5 ثانية');
  assert.equal(report.issues, 2);
  assert.match(reportText(facts, report), /https:\/\/store\.com\//);
  assert.equal(buildReport({ ...facts, platform: 'سلة' }).cards[2].status, 'unknown');
  assert.equal(buildReport(FACTS, { lcpMs: 5100, score: 31 }).cards[0].status, 'bad');
  assert.equal(buildReport({ ...FACTS, viewport: 'width=device-width, maximum-scale=1.0' }).cards[1].status, 'warn');
  assert.equal(buildReport({ ...FACTS, viewport: 'width=device-width, maximum-scale=10' }).cards[1].status, 'good');
});

test('the endpoint refuses other sites, bad links and floods', async (t) => {
  assert.equal((await post({ url: 'store.com' }, { method: 'GET' })).status, 405);
  assert.equal((await post({ url: 'store.com' }, { headers: { origin: 'https://evil.example' } })).status, 403);
  assert.equal((await post({})).status, 400);
  const social = await post({ url: 'facebook.com/store' });
  assert.deepEqual([social.status, social.body.code], [422, 'social']);
  let lookups = 0;
  t.mock.method(dns, 'lookup', (_host, _options, done) => { lookups += 1; done(null, [{ address: '10.0.0.5', family: 4 }]); });
  for (let i = 0; i < 4; i += 1) assert.equal((await post({ url: `one-store.com/${i}` })).body.code, 'private');
  assert.equal((await post({ url: 'one-store.com/5' })).status, 429);
  for (let i = 0; i < 8; i += 1) assert.equal((await post({ url: `s${i}.com` }, { ip: '10.9.9.9' })).status, 422);
  assert.equal((await post({ url: 's9.com' }, { ip: '10.9.9.9' })).status, 429);
  assert.equal(lookups, 12);
});

test('Google PageSpeed stays off without a key and keeps the key out of the address', async (t) => {
  delete process.env.PAGESPEED_API_KEY;
  assert.equal((await post({ url: 'store.com' }, { to: pagespeed })).status, 503);
  process.env.PAGESPEED_API_KEY = 'secret';
  t.after(() => { delete process.env.PAGESPEED_API_KEY; });
  let asked;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    asked = { url: String(url), key: options.headers['X-Goog-Api-Key'] };
    return new Response(JSON.stringify({ lighthouseResult: { audits: { 'largest-contentful-paint': { numericValue: 4321.7 } }, categories: { performance: { score: 0.42 } } } }));
  });
  assert.deepEqual((await post({ url: 'store.com' }, { to: pagespeed })).body, { ok: true, speed: { lcpMs: 4322, score: 42 } });
  assert.equal(asked.key, 'secret');
  assert.doesNotMatch(asked.url, /secret/);
});
