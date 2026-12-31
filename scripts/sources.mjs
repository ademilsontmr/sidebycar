// Opens a source the same way for the writer and for the robot that checks it, so a quote found by one is found by the other.
import { extractText, getDocumentProxy } from 'unpdf';
const UA = 'Mozilla/5.0 (compatible; SideByCarBot/1.0; +https://sidebycar.com/methodology/)';
const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '-', mdash: '-', rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', reg: '', trade: '', copy: '' };
/** Plain text on one line, with simple quotes and dashes and no trademark signs. */
export const plain = (s) => String(s).replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, k) => NAMED[k] ?? m)
  .replace(/[‘’′]/g, "'").replace(/[“”″]/g, '"').replace(/[‐-―−]/g, '-').replace(/[®™©​]/g, '').replace(/\s+/g, ' ').trim();
const kept = new Map();
/** { text, raw } of a page or a PDF. Throws when the site does not open it to robots: use another source then. */
export function open(url) {
  if (!kept.has(url)) kept.set(url, (async () => {
    if (!/^https:\/\//.test(url)) throw new Error('needs an https address');
    let r, error;
    for (const wait of [0, 3000]) { await new Promise((ok) => setTimeout(ok, wait)); try { r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(40000) }); if (r.ok) break; error = `answers ${r.status}`; } catch (e) { r = null; error = e.cause?.code ?? e.message; } }
    if (!r?.ok) throw new Error(error);
    if (/pdf/.test(r.headers.get('content-type') ?? '') || /\.pdf($|\?)/i.test(url)) { const { text } = await extractText(await getDocumentProxy(new Uint8Array(await r.arrayBuffer())), { mergePages: true }); return { text: plain(text), raw: '' }; }
    const raw = await r.text();
    return { raw, text: plain(raw.replace(/<!--.*?-->/gs, ' ').replace(/<(script|style|noscript|svg)\b.*?<\/\1>/gs, ' ').replace(/<[^>]+>/g, ' ')) };
  })());
  return kept.get(url);
}
/** Sites of the makers themselves and of the US government. */
const MAKERS = 'hondanews honda acuranews acura toyota lexus mazdausa subaru hyundainews hyundaiusa hyundaimotorgroup genesis genesisnewsusa kia kiamedia nissannews nissanusa infinitinews infinitiusa chevrolet gmc buick cadillac gm ford lincoln fromtheroad jeep ramtrucks dodge chrysler stellantisnorthamerica vw audiusa audi-usa audi bmwusa bmwgroup mbusa mercedes-benz volvocars tesla rivian lucidmotors polestar mitsubishicars miniusa porsche landroverusa jaguarusa landrover scoutmotors'.split(' ');
export const maker = (url) => { const p = new URL(url).hostname.split('.'); return MAKERS.includes(p.at(-2)) || (p.at(-1) === 'com' && MAKERS.includes(p.at(-3)) && p.at(-2) === 'ford'); };
export const official = (url) => maker(url) || /\.gov$/.test(new URL(url).hostname);
/** Studio photos also come from the image servers that the makers rent. The robot only accepts these. */
export const photoHost = (url) => maker(url) || /(^|\.)(scene7\.com|izmocars\.com|cloudinary\.com|akamaized\.net|cloudfront\.net|widen\.net|dealer\.com)$/.test(new URL(url).hostname);

const tag = (xml, k) => xml.match(new RegExp(`<${k}>(.*?)</${k}>`))?.[1];
/** The EPA's own numbers for one vehicle, or null while its service is down. */
export async function epa(id) {
  try {
    const r = await fetch(`https://www.fueleconomy.gov/ws/rest/vehicle/${id}`, { headers: { accept: 'application/xml', 'user-agent': UA }, signal: AbortSignal.timeout(30000) }), x = await r.text();
    if (r.status >= 500 || !/<vehicle>|<vehicle /.test(x)) { if (r.status === 404 || r.status === 204) throw new Error('unknown'); return null; }
    return { year: +tag(x, 'year'), make: tag(x, 'make'), model: tag(x, 'model'), city: +tag(x, 'city08'), hwy: +tag(x, 'highway08'), combined: +tag(x, 'comb08'), range: +tag(x, 'range') || null, drive: tag(x, 'drive'), fuel: tag(x, 'fuelType') };
  } catch (e) { if (e.message === 'unknown') throw new Error(`EPA does not know the vehicle ${id}`); return null; }
}
/** Is the EPA service answering? While it is down nobody can look up an id. */
export const epaUp = async () => { try { const r = await fetch('https://www.fueleconomy.gov/ws/rest/vehicle/menu/year', { headers: { accept: 'application/xml', 'user-agent': UA }, signal: AbortSignal.timeout(30000) }); return r.ok && (await r.text()).includes('<menuItem'); } catch { return false; } };
/** The government's crash ratings for one vehicle, or null while its service is down. */
export async function nhtsa(id) {
  let j; try { j = await (await fetch(`https://api.nhtsa.gov/SafetyRatings/VehicleId/${id}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) })).json(); } catch { return null; }
  const v = j.Results?.[0]; if (!v) throw new Error(`NHTSA does not know the vehicle ${id}`);
  const n = (s) => (/^[1-5]$/.test(s) ? +s : null);
  return { name: v.VehicleDescription, year: v.ModelYear, safety: { overall: n(v.OverallRating), front: n(v.OverallFrontCrashRating), side: n(v.OverallSideCrashRating), rollover: n(v.RolloverRating) } };
}
