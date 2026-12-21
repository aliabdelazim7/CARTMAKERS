import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const baseUrl = 'http://127.0.0.1:4175';
const chromium = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
// Every page in the built sitemap, plus two with a trailing slash.
const sitemap = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/www\.cart-makers\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
const routes = [
  ...paths.map((path) => ({ path, canonical: path })),
  { path: '/portfolio/', canonical: '/portfolio' },
  { path: '/projects/velora/', canonical: '/projects/velora' },
];
// The built file writes an apostrophe as &#39; and the browser writes it plain: same title.
const decode = (text) => text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const titleOf = (html) => html.match(/<title>([^<]*)<\/title>/)?.[1] || '';

// Started directly, not through npm, so that stopping it leaves no server behind.
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4175', '--strictPort'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, BROWSER: 'none' },
});
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/`);
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error(`Preview server did not start.\n${serverOutput}`);
}

const run = promisify(execFile);
async function inspect(path) {
  const { stdout } = await run(chromium, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--disable-dev-shm-usage', '--virtual-time-budget=1600', '--dump-dom', `${baseUrl}${path}`,
  ], { encoding: 'utf8', maxBuffer: 12 * 1024 * 1024, timeout: 20000 });
  return stdout;
}

try {
  await waitForServer();
  const failures = [];
  if (!paths.length) failures.push('The sitemap lists no pages.');
  const check = async (route) => {
    let html;
    try {
      html = await inspect(route.path);
    } catch (error) {
      failures.push(`${route.path}: ${error.killed ? 'Chromium timed out' : error.message}`);
      return;
    }
    const title = titleOf(html);
    const builtTitle = titleOf(await (await fetch(`${baseUrl}${route.path}`)).text());
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || '';
    const h1Count = [...html.matchAll(/<h1\b/g)].length;
    const schemaCount = [...html.matchAll(/<script id="cartmakers-schema"/g)].length;
    const expectedCanonical = `https://www.cart-makers.com${route.canonical}`;
    if (!title || decode(title) !== decode(builtTitle)) failures.push(`${route.path}: title changed after loading (${builtTitle} -> ${title})`);
    if (canonical !== expectedCanonical) failures.push(`${route.path}: canonical mismatch (${canonical})`);
    if (h1Count !== 1) failures.push(`${route.path}: expected 1 H1, found ${h1Count}`);
    if (schemaCount !== 1) failures.push(`${route.path}: expected 1 JSON-LD block, found ${schemaCount}`);
  };
  // Three browsers at a time.
  const queue = [...routes];
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) await check(queue.shift()); }));
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Browser smoke passed after hydration for ${routes.length} route variants.`);
  }
} finally {
  server.kill('SIGKILL');
  server.stdout?.destroy();
  server.stderr?.destroy();
}
