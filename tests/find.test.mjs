import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
// Astro reads JSON without the attribute that Node asks for.
registerHooks({ load: (url, ctx, next) => (url.endsWith('.json') ? { format: 'json', source: readFileSync(new URL(url)), shortCircuit: true } : next(url, ctx)) });
const { FILTERS, SORTS, counts, matches } = await import('../src/lib/find.ts');
const { cars } = await import('../src/lib/data.ts');
const f = (k) => FILTERS.find((x) => x.key === k), sum = (l) => l.reduce((a, b) => a + b, 0);
test('every car falls in exactly one option of price, type, power and fuel', () => { for (const k of ['price', 'type', 'power', 'fuel']) for (const c of cars) assert.equal(f(k).options.filter(([, , fits]) => fits(c)).length, 1, `${k}: ${c.id}`); for (const k of ['price', 'type', 'power', 'fuel']) assert.equal(sum(counts(cars, {}, f(k))), cars.length); });
test('limits of a price range', () => { const at = (msrp) => f('price').options.findIndex(([, , fits]) => fits({ msrp })); assert.deepEqual([29999, 30000, 39999, 40000, 50000].map(at), [0, 1, 1, 2, 3]); });
test('filters add up, and the count of an option is what choosing it gives', () => { const chosen = { type: 'Pickup trucks', price: '40' }; for (const x of FILTERS) counts(cars, chosen, x).forEach((n, i) => assert.equal(matches(cars, { ...chosen, [x.key]: x.options[i][0] }).length, n)); assert.ok(matches(cars, chosen).every((c) => c.group === 'Pickup trucks' && c.msrp >= 40000 && c.msrp < 50000)); assert.equal(matches(cars, {}).length, cars.length); });
test('electric cars come last by gas mileage', () => { const l = [...cars].sort(SORTS[1][2]).map((c) => c.powertrain === 'electric'); assert.equal(l.indexOf(true), l.lastIndexOf(false) + 1); });
