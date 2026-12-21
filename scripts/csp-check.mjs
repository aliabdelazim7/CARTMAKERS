// The policy in vercel.json blocks inline scripts unless it lists their hash,
// so any other inline script in the build would silently stop working.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const DATA_BLOCK = /type=["']application\/(ld\+)?json["']/;
const policy = await readFile('vercel.json', 'utf8');
const isAllowed = (body) => policy.includes(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
const files = (await readdir('dist', { recursive: true })).filter((file) => file.endsWith('.html'));
const failures = [];

for (const file of files) {
  const html = await readFile(join('dist', file), 'utf8');
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!body.trim() || DATA_BLOCK.test(attributes) || isAllowed(body)) continue;
    failures.push(`${file}: inline script "${body.trim().slice(0, 60)}"`);
  }
  const markup = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
  for (const [tag] of markup.matchAll(/<[a-z][^>]*\son[a-z]+\s*=[^>]*>/gi)) failures.push(`${file}: inline handler ${tag.slice(0, 80)}`);
}

if (!files.length) failures.push('dist has no HTML files. Run npm run build first.');
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`CSP check passed for ${files.length} HTML files.`);
