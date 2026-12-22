// Opens a store the way a phone would and returns what was measured. Wording and grading live in src/data/checkup.js.
import { CheckError, createAgents, publicUrl, safeFetch } from './safe-fetch.js';

const HTML_LIMIT = 4_000_000;
const SCRIPT_LIMIT = 700_000;
const MAX_FILES = 200; // About what one visit loads, so a checkup costs the store no more than a visitor
const CODE_LIMIT = 12_000_000;
const MAX_CONTAINERS = 2;
const TOTAL_MS = 22_000;
const PHONE = { width: 412, ratio: 1.75 }; // The phone Lighthouse tests with

const SOCIAL = /(^|\.)(facebook\.com|fb\.com|fb\.me|instagram\.com|tiktok\.com|wa\.me|whatsapp\.com|t\.me|youtube\.com|youtu\.be|x\.com|twitter\.com|snapchat\.com|linktr\.ee)$/;
const BAD_CERTIFICATE = new Set(['CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'DEPTH_ZERO_SELF_SIGNED_CERT']);

export function storeUrl(input) {
  const typed = String(input).trim().slice(0, 500);
  const url = publicUrl(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`);
  if (SOCIAL.test(url.hostname)) throw new CheckError('social');
  return url;
}

// A linear scan: a pattern such as <img[^>]*> takes minutes on a page built to stall it.
export function* tagsOf(html) {
  let at = 0;
  while ((at = html.indexOf('<', at)) !== -1) {
    if (html.startsWith('<!--', at)) {
      at = html.indexOf('-->', at);
      if (at === -1) return;
      continue;
    }
    const end = html.indexOf('>', at);
    if (end === -1) return;
    const name = /^[a-z][a-z0-9]*/i.exec(html.slice(at + 1, at + 20))?.[0].toLowerCase();
    if (!name) { at += 1; continue; }
    const attributes = {};
    for (const m of html.slice(at + 1 + name.length, Math.min(end, at + 8000)).matchAll(/([^\s=>"'/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?|["'=/]/g)) {
      if (m[1]) attributes[m[1].toLowerCase()] ??= (m[2] ?? m[3] ?? m[4] ?? '').replace(/&amp;/g, '&');
    }
    at = end + 1;
    let text = '';
    if (name === 'script' || name === 'style' || name === 'title') {
      // What is inside is text, not more tags.
      const close = html.indexOf(`</${name}`, at);
      text = html.slice(at, close === -1 ? undefined : close);
      at = close === -1 ? html.length : close + 1;
    }
    yield { name, attributes, text };
  }
}

const candidates = (srcset) => srcset.split(/,\s+/).slice(0, 30).map((part) => part.trim().split(/\s+/)).filter(([src]) => src);
// The width the page gives the picture on that phone, from its `sizes`.
function shownWidth(sizes = '') {
  for (const part of sizes.slice(0, 500).split(',')) {
    const limit = /\((max|min)-width:\s?(\d+)/.exec(part);
    if (limit && (limit[1] === 'max' ? PHONE.width > limit[2] : PHONE.width < limit[2])) continue;
    const size = /(\d+(?:\.\d+)?)(vw|px)/.exec(part.slice(part.lastIndexOf(')', part.length - 2) + 1)) || /(\d+(?:\.\d+)?)(vw)/.exec(part);
    if (size) return size[2] === 'vw' ? (PHONE.width * size[1]) / 100 : Math.min(PHONE.width, Number(size[1]));
  }
  return PHONE.width;
}
function phoneImage({ src = '', srcset = '', sizes }) {
  const sized = candidates(srcset).map(([url, size]) => [url, /^\d+w$/.test(size || '') ? parseInt(size, 10) : 0]).filter(([, w]) => w).sort((a, b) => a[1] - b[1]);
  const wanted = shownWidth(sizes) * PHONE.ratio;
  return (sized.find(([, w]) => w >= wanted) || sized.at(-1) || [src])[0];
}

export function readPage(html, base) {
  const page = { title: '', description: '', viewport: null, noindex: false, shareImage: false, whatsapp: false, phone: false, images: 0, eagerImages: 0, files: [] };
  const seen = new Set();
  const add = (kind, value) => {
    if (!value || /^(data|blob|about|javascript):/i.test(value)) return;
    let url;
    try { url = publicUrl(value, base); } catch { return; }
    if (!seen.has(url.href)) { seen.add(url.href); page.files.push({ kind, url: url.href }); }
  };
  for (const { name, attributes: a, text } of tagsOf(html)) {
    if (name === 'title') page.title ||= text.trim().slice(0, 200);
    else if (name === 'base' && a.href) { try { base = publicUrl(a.href, base); } catch { /* keep the page address */ } }
    else if (name === 'meta') {
      const key = (a.name || a.property || '').toLowerCase();
      if (key === 'viewport') page.viewport ??= a.content || '';
      if (key === 'description') page.description ||= (a.content || '').trim().slice(0, 400);
      if (key === 'robots' && /noindex|none/i.test(a.content || '')) page.noindex = true;
      if (key === 'og:image' && a.content) page.shareImage = true;
    } else if (name === 'a' && a.href) {
      if (/wa\.me\/|whatsapp\.com|^whatsapp:/i.test(a.href)) page.whatsapp = true;
      if (/^tel:/i.test(a.href)) page.phone = true;
    } else if (name === 'link') {
      if (/\bstylesheet\b/i.test(a.rel || '') && !/print/i.test(a.media || '')) add('css', a.href);
    } else if (name === 'script') {
      if (a.src) add('js', a.src);
    } else if (name === 'img') {
      page.images += 1;
      const later = { src: a['data-src'] || a['data-lazy-src'], srcset: a['data-srcset'] || a['data-lazy-srcset'], sizes: a.sizes || a['data-sizes'] };
      const scripted = later.src || later.srcset;
      if (!scripted && a.loading?.toLowerCase() !== 'lazy') page.eagerImages += 1;
      add('image', phoneImage(scripted ? later : a));
    } else if (name === 'video' && a.autoplay !== undefined) add('video', a.src);
    const background = a.style && /background[^;]{0,60}url\(\s?["']?([^"')\s]{1,600})/i.exec(a.style);
    if (background) add('image', background[1].replace(/&quot;/g, ''));
  }
  return page;
}

// Undoes the quoting that JSON and tag managers add, so one pattern fits all of them.
const plain = (code) => code.replace(/\\{1,8}(?:u0022|u0027|x22|x27|["'])/g, "'");

export function readTracking(code) {
  const text = plain(code);
  const ids = new Set();
  const collect = (pattern) => { for (const m of text.matchAll(pattern)) ids.add(m[1]); };
  collect(/fbq\s{0,9}\(\s{0,9}["']init["']\s{0,9},\s{0,9}["']?(\d{10,20})/g);
  collect(/facebook\.com\/tr\/?\?[^"'\s<>]{0,40}?\bid=(\d{10,20})/g);
  // Shopify's Facebook & Instagram app, and the PixelYourSite plugin for WordPress
  for (const m of text.matchAll(/["']pixel_id["']\s?:\s?["'](\d{10,20})["'].{0,40}/g)) if (m[0].includes('facebook_pixel')) ids.add(m[1]);
  collect(/["']facebook["']:\{["']pixelIds["']:\[["'](\d{10,20})/g);
  return {
    pixelIds: [...ids],
    pixelCode: /connect\.facebook\.net\/[^"'\s]{0,20}\/fbevents\.js/.test(text),
    containers: [...new Set(text.match(/\bGTM-[A-Z0-9]{5,10}\b/g) || [])],
    analytics: /googletagmanager\.com\/gtag\/js\?id=G-|["']G-[A-Z0-9]{8,12}["']/.test(text),
    tiktok: /analytics\.tiktok\.com|ttq\.load/.test(text),
    snapchat: /sc-static\.net\/scevent|snaptr\s?\(/.test(text),
  };
}

function platformOf(html, headers, host) {
  if (headers['x-shopid'] || headers['x-shopify-stage'] || /cdn\.shopify\.com|Shopify\.theme/.test(html)) return 'Shopify';
  if (/(^|\.)salla\.sa$/.test(host) || /cdn\.salla\.(sa|network)|salla\.init/.test(html)) return 'سلة';
  if (/(^|\.)zid\.store$/.test(host) || /(cdn|media)\.zid\.store/.test(html)) return 'زد';
  if (/(^|\.)qumra\.(cloud|store)$/.test(host) || /cdn\.qumra\.cloud/.test(html)) return 'قُمرة';
  if (/static\.wixstatic\.com/.test(html)) return 'Wix';
  if (/plugins\/woocommerce|woocommerce-page|wc-ajax/.test(html)) return 'WooCommerce';
  if (/\/wp-(content|includes)\//.test(html)) return 'WordPress';
  return '';
}

const longCached = (headers) => {
  const control = String(headers['cache-control'] || '');
  if (/no-store|no-cache/.test(control)) return false;
  const age = Number(/max-age=(\d+)/.exec(control)?.[1] ?? NaN);
  return Number.isNaN(age) ? Date.parse(headers.expires) - Date.now() > 6 * 864e5 : age > 6 * 86400;
};

async function openPage(url, options) {
  let response;
  try {
    response = await safeFetch(url, { ...options, timeout: 12_000, accept: 'text/html,application/xhtml+xml,*/*;q=0.8', text: HTML_LIMIT });
  } catch (error) {
    if (error instanceof CheckError) throw error;
    if (error.code === 'ENOTFOUND') throw new CheckError('notfound');
    if (BAD_CERTIFICATE.has(error.code)) throw new CheckError('certificate');
    if (error.name === 'AbortError' || error.name === 'TimeoutError') throw new CheckError('slow');
    throw new CheckError('unreachable');
  }
  if (SOCIAL.test(response.url.hostname)) throw new CheckError('social');
  const { status, headers } = response;
  if (headers['cf-mitigated'] || [401, 403, 429].includes(status)) throw new CheckError('refused');
  if (status === 404 || status === 410) throw new CheckError('missing');
  if (status >= 400) throw new CheckError('down');
  if (!/html/i.test(String(headers['content-type'] || '')) || !/<(html|head|body)\b/i.test(response.body)) throw new CheckError('nothtml');
  if (/\/password$/.test(response.url.pathname) && /shopify/i.test(response.body)) throw new CheckError('locked');
  return response;
}

export async function inspectStore(input) {
  const wanted = storeUrl(input);
  const { agents, close } = createAgents();
  const signal = AbortSignal.timeout(TOTAL_MS);
  const options = { agents, signal };
  try {
    const main = await openPage(wanted.href, options);
    const page = readPage(main.body, main.url);

    // Every picture down to the end of the page, in the size a phone would pick. Styles and scripts go
    // first, because the scripts may hold the Pixel. Backgrounds set in style sheets are not seen,
    // so the total is a minimum.
    const isCode = (f) => f.kind === 'js' || f.kind === 'css';
    const queue = [...page.files].sort((a, b) => isCode(b) - isCode(a)).slice(0, MAX_FILES);
    const measured = [];
    const code = [main.body];
    let codeSize = 0;
    const next = async () => {
      while (queue.length) {
        const file = queue.shift();
        try {
          const r = await safeFetch(file.url, { ...options, timeout: 6000, text: file.kind === 'js' ? SCRIPT_LIMIT : 0, accept: file.kind === 'image' ? 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8' : '*/*' });
          if (r.status !== 200) continue;
          if (r.body && codeSize < CODE_LIMIT) { code.push(r.body); codeSize += r.body.length; }
          measured.push({ kind: file.kind, url: file.url, bytes: r.bytes, type: String(r.headers['content-type'] || ''), cached: longCached(r.headers) });
        } catch { /* a file that did not arrive is left out of the count */ }
      }
    };
    // The lowest of two tries, because the first one can find the store's cache empty.
    const again = safeFetch(main.url.href, { ...options, timeout: 8000, maxBytes: 1 }).then((r) => r.ttfb, () => Infinity);
    const plainAddress = new URL(main.url.href);
    plainAddress.protocol = 'http:';
    const upgrade = main.url.protocol === 'https:'
      ? safeFetch(plainAddress.href, { ...options, timeout: 6000, maxBytes: 1 }).then((r) => r.url.protocol === 'https:', () => null)
      : false;
    const [second, redirectsToHttps] = await Promise.all([again, upgrade, ...Array.from({ length: 16 }, next)]);

    const tracking = readTracking(code.join('\n'));
    // A Pixel set up inside Tag Manager is only visible in the container itself.
    for (const id of tracking.containers.slice(0, MAX_CONTAINERS)) {
      try {
        const r = await safeFetch(`https://www.googletagmanager.com/gtm.js?id=${id}`, { ...options, timeout: 5000, text: 2_000_000 });
        const inside = r.status === 200 && readTracking(r.body);
        if (!inside) continue;
        tracking.pixelIds = [...new Set([...tracking.pixelIds, ...inside.pixelIds])];
        for (const key of ['pixelCode', 'analytics', 'tiktok', 'snapchat']) tracking[key] ||= inside[key];
      } catch { /* the page's own code is still reported */ }
    }

    const images = measured.filter((f) => f.kind === 'image');
    const nameOf = (url) => { const last = new URL(url).pathname.split('/').pop(); try { return decodeURIComponent(last).slice(0, 80); } catch { return last.slice(0, 80); } };
    return {
      url: main.url.href,
      host: main.url.hostname.replace(/^www\./, ''),
      platform: platformOf(main.body, main.headers, main.url.hostname),
      region: process.env.VERCEL_REGION || '',
      responseMs: Math.round(Math.min(main.ttfb, second)),
      pageBytes: main.bytes + measured.reduce((sum, f) => sum + f.bytes, 0),
      filesFound: page.files.length,
      filesMeasured: measured.length,
      scripts: page.files.filter((f) => f.kind === 'js').length,
      images: page.images,
      eagerImages: page.eagerImages,
      heavyImages: images.filter((f) => f.bytes > 300_000).sort((a, b) => b.bytes - a.bytes).slice(0, 5).map((f) => ({ name: nameOf(f.url), bytes: f.bytes })),
      oldFormatImages: images.filter((f) => /jpe?g|png/.test(f.type) && f.bytes > 50_000).length,
      uncached: measured.filter((f) => !f.cached && new URL(f.url).hostname === main.url.hostname).length,
      compressed: Boolean(main.headers['content-encoding']),
      https: main.url.protocol === 'https:',
      redirectsToHttps,
      viewport: page.viewport,
      title: Boolean(page.title),
      description: Boolean(page.description),
      noindex: page.noindex || /noindex/i.test(String(main.headers['x-robots-tag'] || '')),
      shareImage: page.shareImage,
      whatsapp: page.whatsapp,
      phone: page.phone,
      ...tracking,
    };
  } finally {
    close();
  }
}
