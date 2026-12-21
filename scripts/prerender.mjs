// Renders every public page to static HTML with the same React components the browser uses,
// and writes the sitemap from the same page list.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const server = join(root, 'dist-server');
const { pages, render } = await import(pathToFileURL(join(server, 'entry-server.js')).href);
const template = await readFile(join(dist, 'index.html'), 'utf8');

const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const head = (p) => `<title>${esc(p.title)}</title>
    <meta name="description" content="${esc(p.description)}" />
    <meta name="robots" content="${p.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}" />
    ${p.noindex ? '' : `<link rel="canonical" href="${p.url}" />`}
    <meta property="og:type" content="${p.type}" />
    <meta property="og:title" content="${esc(p.title)}" />
    <meta property="og:description" content="${esc(p.description)}" />
    <meta property="og:url" content="${p.url}" />
    <meta property="og:image" content="${p.image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script id="cartmakers-schema" type="application/ld+json">${JSON.stringify(p.schema).replace(/</g, '\\u003c')}</script>`;

for (const marker of ['<!--page-head-->', '<!--page-body-->']) if (!template.includes(marker)) throw new Error(`index.html is missing ${marker}`);
for (const p of pages) {
  const html = template.replace('<!--page-head-->', () => head(p)).replace('<!--page-body-->', () => render(p.path));
  const file = p.path === '/404' ? join(dist, '404.html') : join(dist, p.path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
const urls = pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${p.url}</loc></url>`).join('\n');
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await rm(server, { recursive: true, force: true });
console.log(`Rendered ${pages.length} pages.`);
