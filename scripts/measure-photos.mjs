// Finds where the car sits inside each photo, so all cars show at the same size. Run by hand after changing photos.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
const file = new URL('../src/data/cars.json', import.meta.url), cars = JSON.parse(readFileSync(file)), dir = process.argv[2];
for (const c of cars) {
  if (!c.photo) { c.photoBox = null; continue; }
  try {
    let buf;
    if (dir && existsSync(`${dir}/${c.id}`)) buf = readFileSync(`${dir}/${c.id}`);
    else { const r = await fetch(c.photo, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/png,image/jpeg,image/webp' }, signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(r.status); buf = Buffer.from(await r.arrayBuffer()); }
    const { data, info: { width: w, height: h } } = await sharp(buf).resize(400).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const cols = Array(w).fill(0), rows = Array(h).fill(0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (data[i + 3] > 150 && Math.min(data[i], data[i + 1], data[i + 2]) < 205) { cols[x]++; rows[y]++; } }
    const x0 = cols.findIndex((n) => n > 2), x1 = cols.findLastIndex((n) => n > 2) + 1, y0 = rows.findIndex((n) => n > 4), y1 = rows.findLastIndex((n) => n > 4) + 1;
    c.photoBox = [x0 / w, y0 / h, x1 / w, y1 / h, w / h].map((n) => +n.toFixed(3));
    console.log(c.id, c.photoBox.join(' '));
  } catch (e) { console.log('FAILED', c.id, e.message); }
}
writeFileSync(file, JSON.stringify(cars, null, 1));
