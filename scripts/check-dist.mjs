// Every internal link must lead to a page that exists, and titles must be unique.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist', import.meta.url)), bad = [], titles = new Map(); let links = 0;
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const h = readFileSync(`${dist}/${f}`, 'utf8'), t = h.match(/<title>(.*?)<\/title>/)?.[1];
  if (titles.has(t)) bad.push(`${f}: same title as ${titles.get(t)}`); titles.set(t, f);
  if ((h.match(/<h1/g) ?? []).length !== 1) bad.push(`${f}: needs exactly one h1`);
  for (const [, u] of h.matchAll(/href="(\/[^"#?]*)/g)) { links++; if (!existsSync(`${dist}${u}${u.endsWith('/') ? 'index.html' : ''}`)) bad.push(`${f}: broken link ${u}`); }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`dist ok: ${pages.length} pages, ${links} internal links`);
