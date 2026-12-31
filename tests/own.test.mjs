import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
// The site's code imports JSON and TypeScript the way Astro does. This lets Node read it too.
registerHooks({ load(url, context, next) { return url.endsWith('.json') ? { format: 'module', shortCircuit: true, source: `export default ${readFileSync(new URL(url), 'utf8')}` } : next(url, context); } });
const { classOf, loan, lossOf, OWN, OWN_DEFAULTS, owning, ownWords } = await import('../src/lib/own.ts');
const { faq } = await import('../src/lib/faq.ts');
const { names, plain } = await import('../scripts/recalls.mjs');
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const cars = read('cars.json'), pairs = read('pairs.json'), id = (x) => cars.find((c) => c.id === x), D = { ...OWN_DEFAULTS, insurance: [null, null] };
test('loan: known payment', () => { const l = loan(30000, { rate: 6, down: 0 }); assert.equal(l.month.toFixed(2), '579.98'); assert.equal(Math.round(l.interest), 4799); assert.equal(loan(30000, { rate: 0, down: 0 }).month, 500); assert.equal(loan(30000, { rate: 6, down: 100 }).interest, 0); });
test('every car has a class that exists', () => { for (const c of cars) assert.ok(OWN.aaa.classes[classOf(c)], `${c.id}: ${classOf(c)}`); });
test('classes', () => { for (const [c, k] of Object.entries({ 'honda-hr-v': 'subcompact-suv', 'honda-cr-v': 'compact-suv-gas', 'toyota-rav4': 'compact-suv-hybrid', 'tesla-model-y': 'compact-suv-electric', 'tesla-model-3': 'medium-sedan-electric', 'honda-civic': 'small-sedan', 'toyota-camry': 'medium-sedan-hybrid', 'ford-f-150': 'half-ton-pickup', 'toyota-tacoma': 'midsize-pickup', 'honda-pilot': 'medium-suv-gas', 'toyota-sienna': 'medium-suv-hybrid' })) assert.equal(classOf(id(c)), k, c); });
test('resale names only cars we have', () => { for (const k of Object.keys(OWN.resale.models)) assert.ok(id(k), k); assert.equal(lossOf(id('honda-cr-v')).pct, 28.9); assert.equal(lossOf(id('mazda-cx-5')).own, false); });
test('the total is the sum of its parts, and an insurance quote changes it', () => { const c = id('honda-cr-v'), o = owning(c, D); assert.ok(Math.abs(o.loss + o.fuel + o.insurance + o.care + o.taxes + o.interest - o.total) < .01); assert.equal(Math.round(owning(c, { ...D, insurance: [1000] }).insurance), 5000); assert.equal(owning({ ...c, mpgCombined: null }, D), null); });
test('close totals have no winner', () => assert.match(ownWords([id('honda-cr-v'), id('honda-cr-v')], [owning(id('honda-cr-v'), D), owning(id('honda-cr-v'), D)]), /about the same/));
test('questions of every comparison: enough, no holes, none repeated', () => { const seen = new Set(); for (const p of pairs) { const l = faq(id(p.a), id(p.b)); assert.ok(l.length >= 6, `${p.a} ${p.b}: ${l.length}`); for (const [q, a] of l) { assert.doesNotMatch(q + a, /undefined|null|NaN|[—–]/); assert.ok(!seen.has(a), a); seen.add(a); } } });
test('recalls: every car, and the names in the government file', () => { const r = read('recalls.json'); for (const c of cars) assert.ok(Array.isArray(r.cars[c.id] ?? []), c.id); assert.ok(names({ model: 'RAV4', powertrain: 'hybrid' }).includes('RAV4 HYBRID')); assert.ok(!names({ model: 'CR-V', powertrain: 'gas' }).includes('CR-V HYBRID')); assert.equal(plain('Do Not Drive: Rearview Camera Image May Not Display/FMVSS 111'), 'Rearview camera image may not display'); });
