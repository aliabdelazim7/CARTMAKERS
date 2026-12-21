// Redraws the shopfront pictures in public/street/ from src/data/street.js. Run it after changing
// a sign, a colour or the street itself: node scripts/render-street.mjs [shop ids, or mine]
// Needs Playwright with Chromium, which is not one of the site's dependencies.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { port: 4199, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const only = process.argv.slice(2);
try {
  if (!only.length || only.includes('mine')) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto('http://127.0.0.1:4199/street-stills.html?mine');
    await page.waitForFunction('window.ready', null, { timeout: 60000 });
    for (const [name, open] of [['mine-shut', 0], ['mine-open', 1]]) {
      const data = await page.evaluate((k) => { window.showMine(k); return document.getElementById('c').toDataURL('image/webp', 0.86); }, open);
      await writeFile(new URL(`public/street/${name}.webp`, root), Buffer.from(data.split(',')[1], 'base64'));
    }
  }
  if (only.length !== 1 || only[0] !== 'mine') await Promise.all([['', 1920, 1000], ['-tall', 780, 1240]].map(async ([suffix, width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => { throw e; });
    await page.goto('http://127.0.0.1:4199/street-stills.html');
    await page.waitForFunction('window.ready', null, { timeout: 60000 });
    for (const id of await page.evaluate('window.ids')) {
      if (only.length && !only.includes(id)) continue;
      const data = await page.evaluate((shop) => { window.showShop(shop); return document.getElementById('c').toDataURL('image/webp', 0.8); }, id);
      await writeFile(new URL(`public/street/shop-${id}${suffix}.webp`, root), Buffer.from(data.split(',')[1], 'base64'));
    }
  }));
} finally {
  await browser.close();
  await server.close();
}
