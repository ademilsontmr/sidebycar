// Draws the 1200x630 image shown when a page is shared. Run by hand after adding a car, a comparison or an article: npm run share-images
// To draw only some, give their names, or news or guides for all of them: npm run share-images -- news guides
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import sharp from 'sharp';
const root = new URL('..', import.meta.url).pathname, out = `${root}public/share`, tmp = mkdtempSync(`${tmpdir()}/share-`);
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const cars = JSON.parse(readFileSync(`${root}src/data/cars.json`)), pairs = JSON.parse(readFileSync(`${root}src/data/pairs.json`)), by = Object.fromEntries(cars.map((c) => [c.id, c]));
const font = readFileSync(`${root}node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2`).toString('base64'), logo = readFileSync(`${root}public/favicon.svg`, 'utf8');
const big = (c) => `<div><small>${c.make}</small><b>${c.model}</b></div>`;
const reads = ['news', 'guides'].flatMap((k) => readdirSync(`${root}src/content/${k}`).filter((f) => f.endsWith('.md')).map((f) => [`${k}-${f.slice(0, -3)}`, `<h2>${readFileSync(`${root}src/content/${k}/${f}`, 'utf8').match(/^title: "?(.*?)"?$/m)[1]}</h2>`, k === 'news' ? 'Car news' : 'Car guide']));
const only = process.argv.slice(2);
const jobs = [...reads, ['default', '<h1>Compare cars<br><i>side by side</i></h1>', 'Price, mpg, space and safety'], ...pairs.map((p) => [`${p.a}-vs-${p.b}`, `<div class="duo">${big(by[p.a])}<em>VS</em>${big(by[p.b])}</div>`, 'Price, mpg, space and safety side by side']), ...cars.map((c) => [c.id, `<div class="one">${big(c)}</div>`, `${c.year} price, specs and rivals`])].filter(([id]) => !only.length || only.some((o) => id === o || (/^(news|guides)$/.test(o) && id.startsWith(o))));
const page = (body, line) => `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:M;font-weight:100 900;src:url(data:font/woff2;base64,${font})}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:M;color:#0b2d5b;background:linear-gradient(#dfe8f7,#fff);padding:56px 72px;display:flex;flex-direction:column;justify-content:space-between;border-top:14px solid;border-image:linear-gradient(90deg,#0b2d5b 33.3%,#d5273e 33.3% 66.6%,#1f5fbf 66.6%) 14}header{display:flex;align-items:center;gap:20px;font-size:42px;font-weight:750;letter-spacing:-.03em}header svg{width:76px}h1{font-size:112px;line-height:1.05;letter-spacing:-.04em;font-weight:750}h2{font-size:82px;line-height:1.08;letter-spacing:-.035em;font-weight:750;text-wrap:balance}h1 i{font-style:normal;color:#1f5fbf}.duo{display:grid;grid-template-columns:1fr auto 1fr;gap:32px;align-items:center}.duo div,.one div{background:#fff;border-radius:26px;padding:38px 28px;text-align:center;box-shadow:0 14px 40px -18px #0b2d5b55}small{display:block;font-size:32px;font-weight:600;color:#4a5667}b{display:block;font-size:54px;line-height:1.1;font-weight:750;letter-spacing:-.03em}.one div{text-align:left;padding:44px 52px}.one small{font-size:44px}.one b{font-size:84px}em{font-style:normal;font-weight:750;font-size:30px;color:#fff;background:#0b2d5b;border-radius:50%;width:84px;height:84px;display:grid;place-items:center}footer{font-size:32px;font-weight:600;color:#4a5667;display:flex;justify-content:space-between}header b{color:#1f5fbf;font:inherit;letter-spacing:inherit;margin-left:-20px;display:inline}footer span{color:#1f5fbf}</style><header>${logo}SideBy<b>Car</b></header>${body}<footer>${line}<span>sidebycar.com</span></footer>`;
mkdirSync(out, { recursive: true });
let n = 0;
await Promise.all([0, 1, 2, 3, 4].map(async (w) => { while (n < jobs.length) {
  const [id, body, line] = jobs[n++]; writeFileSync(`${tmp}/${id}.html`, page(body, line));
  await promisify(execFile)(chrome, ['--headless=new', '--hide-scrollbars', `--user-data-dir=${tmp}/w${w}`, '--window-size=1200,630', `--screenshot=${tmp}/${id}.png`, `file://${tmp}/${id}.html`]);
  await sharp(`${tmp}/${id}.png`).png({ palette: true, colours: 128 }).toFile(`${out}/${id}.png`);
} }));
console.log(`${jobs.length} images`);
