// Brings src/data/popular.json up to date: the best sellers and the most looked up cars in the US, for the top of the home page.
// .github/workflows/popular.yml runs it every week. When a source is down or looks wrong it stops with an error and the old list stays.
//   Sold:     CarWhere, which adds up the sales releases of the makers each quarter.
//   Searched: Google publishes no list of searches by model. This is what people in the US open on Wikipedia, from its open daily data.
import { readFileSync, writeFileSync } from 'node:fs';
const UA = { 'user-agent': 'SideByCarBot/1.0 (+https://sidebycar.com/methodology/)' };
const SALES = 'https://www.carwhere.com/research/studies/best-selling-cars/data.csv', READS = 'https://analytics.wikimedia.org/published/datasets/country_project_page/', DAYS = 14;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Names that are not simply make + model. The truck families are counted whole. */
const SOLD_AS = { 'ford-f-series': 'ford-f-150', 'chevrolet-silverado': 'chevrolet-silverado-1500', 'gmc-sierra': 'gmc-sierra-1500', 'ram-ram-pickup': 'ram-1500', 'kia-k4-forte': 'kia-k4' };
const TITLES = { 'ford-f-150': 'Ford_F-Series', 'chevrolet-silverado-1500': 'Chevrolet_Silverado', 'gmc-sierra-1500': 'GMC_Sierra', 'ram-1500': 'Ram_pickup', 'mazda-mazda3': 'Mazda3' };
/** Tesla publishes no sales by model. Cox Automotive's estimate for January to September 2026, by month, places it. It counts for a year. */
export const ESTIMATES = [{ id: 'tesla-model-y', month: 262491 / 9, until: '2027-12-31' }];

export function csv(text) {
  const rows = [[]]; let v = '', q = false;
  for (let i = 0; i < text.length; i++) { const ch = text[i]; if (q) { if (ch !== '"') v += ch; else if (text[i + 1] === '"') { v += '"'; i++; } else q = false; } else if (ch === '"') q = true; else if (ch === ',') { rows.at(-1).push(v); v = ''; } else if (ch === '\n') { rows.at(-1).push(v); v = ''; rows.push([]); } else if (ch !== '\r') v += ch; }
  if (v || rows.at(-1).length) rows.at(-1).push(v); else rows.pop();
  const [head, ...rest] = rows; return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
export function sold(text, today) {
  // After the ranking come the versions of some models, without a place in it.
  const rows = csv(text).filter((r) => r.rank), until = rows[0]?.cutoff, month = +until?.slice(5, 7);
  if (rows.length < 20 || !/^20\d\d-\d\d-\d\d$/.test(until ?? '')) throw new Error('sales: this is not the table we know');
  if (rows.some((r, i) => +r.rank !== i + 1 || !(+r.units_ytd > 0) || r.cutoff !== until || (i && +r.units_ytd > +rows[i - 1].units_ytd))) throw new Error('sales: the ranking is out of order');
  if (until > today) throw new Error('sales: the date is in the future');
  const list = rows.map((r) => { const id = slug(`${r.brand} ${r.model}`); return { id: SOLD_AS[id] ?? id, n: +r.units_ytd }; });
  for (const e of ESTIMATES) if (today <= e.until && !list.some((x) => x.id === e.id)) list.push({ id: e.id, n: e.month * month });
  return { until, cars: list.sort((a, b) => b.n - a.n).map((x) => x.id) };
}
export const titleOf = (c) => TITLES[c.id] ?? `${c.make}_${c.model}`.replaceAll(' ', '_');
/** Adds up the lines of the US in one day's file. */
export function reads(text, want, sum) {
  for (const l of text.split('\n')) { const c = l.split('\t'); if (c[1] === 'US' && c[2] === 'en.wikipedia' && want.has(c[4]) && +c[6] > 0) sum.set(want.get(c[4]), (sum.get(want.get(c[4])) ?? 0) + +c[6]); }
}
/** A list that changes too much in one go is more likely a broken source than news. */
export function guard(name, old, now, site) {
  const ten = (l) => l.filter((id) => site.has(id)).slice(0, 10), a = ten(old), b = ten(now);
  if (b.length < 10) throw new Error(`${name}: only ${b.length} cars of the site`);
  if (a.filter((id) => b.includes(id)).length < 5) throw new Error(`${name}: more than half of the top 10 changed at once (${b.join(', ')})`);
}
async function get(url) {
  for (let n = 0; ; n++) { try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.text(); if (r.status === 404 || n === 2) throw new Error(`${url} answers ${r.status}`); } catch (e) { if (n === 2 || / 404$/.test(e.message)) throw e; } await new Promise((ok) => setTimeout(ok, 3000)); }
}
async function searched(cars, today) {
  const want = new Map(cars.map((c) => [titleOf(c), c.id])), sum = new Map(), days = Array.from({ length: DAYS + 1 }, (_, i) => new Date(Date.parse(today) - (i + 1) * 864e5).toISOString().slice(0, 10)), got = [];
  // Yesterday's file may not be there yet, so one day can be missing.
  await Promise.all([0, 1, 2].map(async () => { for (let d; (d = days.shift());) { try { reads(await get(`${READS}${d}.tsv`), want, sum); got.push(d); } catch (e) { console.log(e.message); } } }));
  if (got.length < DAYS - 2) throw new Error(`searched: only ${got.length} days could be read`);
  if (sum.size < cars.length / 2) throw new Error(`searched: only ${sum.size} cars found`);
  return { until: got.sort().at(-1), cars: [...sum].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([id]) => id) };
}
if (process.argv[1]?.endsWith('popular.mjs')) {
  const at = (f) => new URL(`../src/data/${f}`, import.meta.url), cars = JSON.parse(readFileSync(at('cars.json'))), old = JSON.parse(readFileSync(at('popular.json'))), site = new Set(cars.map((c) => c.id)), today = new Date().toISOString().slice(0, 10), now = { ...old };
  let failed = false;
  // Each list stands alone: one source that fails does not hold back the other.
  await Promise.all([['sold', async () => sold(await get(SALES), today)], ['searched', () => searched(cars, today)]].map(async ([k, f]) => {
    try { const l = await f(); if (l.until < old[k].until) throw new Error(`${k}: older than what we have`); guard(k, old[k].cars, l.cars, site); if (l.cars.join() !== old[k].cars.join()) now[k] = l; console.log(`${k}, until ${l.until}: ${l.cars.filter((id) => site.has(id)).slice(0, 10).join(', ')}`); } catch (e) { failed = true; console.error(`::error::${e.message}`); }
  }));
  for (const e of ESTIMATES) if (today > e.until) console.log(`::warning::the sales estimate of ${e.id} is over a year old and no longer counts`);
  writeFileSync(at('popular.json'), JSON.stringify(now, null, 1) + '\n');
  if (failed) process.exitCode = 1;
}
