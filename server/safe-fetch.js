// Fetches addresses that visitors type. Every connection goes to a public address on port 80 or 443,
// checked at the moment of connecting, so neither a redirect nor a DNS record can lead it inside.
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';
import zlib from 'node:zlib';

const USER_AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 CartMakersCheckup/1.0 (+https://www.cart-makers.com/checkup)';
const MAX_REDIRECTS = 5;

const blocked = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3],
]) blocked.addSubnet(net, bits, 'ipv4');
// Inside the global IPv6 range, these carry an IPv4 address or lead nowhere public.
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) blocked.addSubnet(net, bits, 'ipv6');
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');

export function isPublicAddress(address) {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, 'ipv4');
  return family === 6 && globalV6.check(address, 'ipv6') && !blocked.check(address, 'ipv6');
}

export class CheckError extends Error {
  constructor(code) { super(code); this.code = code; }
}

// Returns a URL that may be fetched, or throws. Bare IP addresses are never a store.
export function publicUrl(value, base) {
  let url;
  try { url = new URL(value, base); } catch { throw new CheckError('invalid'); }
  const host = url.hostname.replace(/\.$/, '');
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || url.password) throw new CheckError('invalid');
  if (!host.includes('.') || host.startsWith('[') || isIP(host)) throw new CheckError('invalid');
  if (/\.(local|localhost|internal|intranet|lan|home|corp|test|example|invalid|onion)$/i.test(host)) throw new CheckError('invalid');
  url.hash = '';
  return url;
}

// Node connects to exactly what this returns, so the address checked is the address used.
export function publicLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error);
    if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) return callback(new CheckError('private'));
    if (options.all) return callback(null, addresses);
    return callback(null, addresses[0].address, addresses[0].family);
  });
}

export function createAgents() {
  const options = { keepAlive: true, maxSockets: 10, lookup: publicLookup };
  const agents = { 'http:': new http.Agent(options), 'https:': new https.Agent(options) };
  return { agents, close: () => { agents['http:'].destroy(); agents['https:'].destroy(); } };
}

const DECODERS = { gzip: zlib.createGunzip, 'x-gzip': zlib.createGunzip, deflate: zlib.createInflate, br: zlib.createBrotliDecompress };

// One request, no redirects followed. Resolves with the status, headers, time to first byte and bytes on the wire.
// `text` caps the decoded text that is kept; without it the body is only counted, up to `maxBytes`.
function requestOnce(url, { agents, signal, accept, text = 0, maxBytes }) {
  return new Promise((resolve, reject) => {
    const started = performance.now();
    const req = (url.protocol === 'https:' ? https : http).request(url, {
      agent: agents[url.protocol],
      signal,
      headers: { 'User-Agent': USER_AGENT, Accept: accept, 'Accept-Encoding': 'gzip, deflate, br', 'Accept-Language': 'ar-EG,ar;q=0.9,en;q=0.8' },
    });
    req.on('error', reject);
    req.on('response', (res) => {
      const result = { url, status: res.statusCode, headers: res.headers, ttfb: performance.now() - started, bytes: 0, capped: false, body: '' };
      const declared = Number(res.headers['content-length']);
      const done = () => { result.bytes = Math.max(result.bytes, declared || 0); res.destroy(); resolve(result); };
      res.on('error', reject);
      if (res.statusCode >= 300 && res.statusCode < 400) return done();
      if (!text && declared) return done();
      const cap = () => { result.capped = true; done(); };
      res.on('data', (chunk) => { result.bytes += chunk.length; if (result.bytes > maxBytes) cap(); });
      if (!text) { res.on('end', done); return undefined; }
      const encoding = String(res.headers['content-encoding'] || '').trim().toLowerCase();
      const stream = DECODERS[encoding] ? res.pipe(DECODERS[encoding]()) : res;
      const chunks = [];
      let size = 0;
      const finish = () => { result.body = Buffer.concat(chunks).toString('utf8', 0, text); };
      stream.on('error', reject);
      stream.on('data', (chunk) => {
        if (size >= text) return;
        chunks.push(chunk);
        size += chunk.length;
        if (size >= text) { finish(); if (stream !== res) stream.destroy(); cap(); }
      });
      stream.on('end', () => { finish(); done(); });
      return undefined;
    });
    req.end();
  });
}

// Follows redirects by hand, so that every step passes the same checks as the first address.
export async function safeFetch(start, { timeout = 8000, signal, ...options }) {
  const signals = AbortSignal.any([AbortSignal.timeout(timeout), ...(signal ? [signal] : [])]);
  let url = publicUrl(start);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const result = await requestOnce(url, { accept: '*/*', maxBytes: 5_000_000, ...options, signal: signals });
    const { location } = result.headers;
    if (result.status < 300 || result.status >= 400 || !location) return { ...result, redirects: hop };
    url = publicUrl(location, url);
  }
  throw new CheckError('redirects');
}
