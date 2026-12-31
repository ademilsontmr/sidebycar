// Stops the build when a car or a comparison holds something that cannot be right.
import { readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const cars = read('cars.json'), pairs = read('pairs.json'), bad = [];
const range = { msrp: [18000, 130000], destination: [900, 3500], hp: [100, 1050], torque: [90, 1100], mpgCity: [12, 150], mpgHwy: [15, 140], mpgCombined: [14, 145], evRange: [150, 520], seats: [4, 9], cargo: [6, 60], cargoMax: [25, 170], legroomRear: [28, 48], groundClearance: [4, 14], towing: [1000, 25000], length: [150, 250], width: [68, 84], height: [50, 84], wheelbase: [98, 160], curbWeight: [2500, 9500], bedLength: [48, 100], maxPayload: [1000, 3500] };
// Two-seat sports cars are lower, shorter and lighter, and have no second row.
const twoSeats = { ...range, seats: [2, 2], cargo: [4, 60], height: [46, 84], wheelbase: [90, 160], curbWeight: [2200, 9500] };
const ids = new Set();
for (const c of cars) {
  if (ids.has(c.id)) bad.push(`${c.id}: repeated`); ids.add(c.id);
  if (/TEST/.test(JSON.stringify(c))) bad.push(`${c.id}: test data`);
  for (const [k, [lo, hi]] of Object.entries(c.seats === 2 ? twoSeats : range)) if (c[k] != null && !(typeof c[k] === 'number' && c[k] >= lo && c[k] <= hi)) bad.push(`${c.id}: ${k} = ${c[k]}`);
  for (const k of ['make', 'model', 'version', 'group', 'length', 'height', 'wheelbase', 'msrp', 'hp']) if (c[k] == null) bad.push(`${c.id}: no ${k}`);
  if (c.seats === 2 && c.legroomRear != null) bad.push(`${c.id}: rear legroom in a car with two seats`);
  if (c.cargo && c.cargoMax && c.cargo >= c.cargoMax) bad.push(`${c.id}: cargo >= cargoMax`);
  if (c.powertrain !== 'electric' && c.mpgCombined && c.mpgCity && c.mpgHwy) { const m = 1 / (.55 / c.mpgCity + .45 / c.mpgHwy); if (Math.abs(m - c.mpgCombined) > 1.6) bad.push(`${c.id}: combined ${c.mpgCombined}, but city/highway give ${m.toFixed(1)}`); }
  for (const u of Object.values(c.sources)) if (!/^https:\/\//.test(u)) bad.push(`${c.id}: source ${u}`);
}
const seen = new Set();
for (const p of pairs) { for (const k of ['a', 'b']) if (!ids.has(p[k])) bad.push(`pair: unknown ${p[k]}`); const key = [p.a, p.b].sort().join(); if (seen.has(key)) bad.push(`pair repeated: ${key}`); seen.add(key); if (p.summary.length > 165) bad.push(`${key}: summary ${p.summary.length} characters`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`data ok: ${cars.length} cars, ${pairs.length} comparisons`);
