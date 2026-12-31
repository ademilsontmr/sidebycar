// Run after a build: gives today's date to pages whose visible text changed, and leaves the rest alone.
// The sitemap and the structured data read these dates, so they are always real.  Usage: npm run stamp
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, file = `${root}src/data/lastmod.json`;
const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, today = process.argv[2] ?? new Date().toLocaleDateString('sv');
const next = {}; let changed = 0;
for (const f of readdirSync(`${root}dist`, { recursive: true }).filter((f) => f.endsWith('index.html')).sort()) {
  const path = `/${f.replace('index.html', '')}`;
  const text = readFileSync(`${root}dist/${f}`, 'utf8').match(/<main.*?<\/main>/s)[0].replace(/<aside class="more-reads.*?<\/aside>/gs, '').replace(/<(script|style).*?<\/\1>/gs, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 12);
  next[path] = old[path]?.hash === hash ? old[path] : (changed++, { hash, date: today });
}
writeFileSync(file, JSON.stringify(next, null, 1) + '\n');
console.log(`${changed} pages dated ${today}`);
