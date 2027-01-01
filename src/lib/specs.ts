// One definition of every row, shared by the static pages, the interactive tool and the tests.
export interface Car {
  id: string; make: string; model: string; group: string; year: number; photo: string | null; photoYear: number | null; photoBox: number[] | null; version: string;
  powertrain: 'gas' | 'hybrid' | 'plug-in hybrid' | 'electric';
  msrp: number | null; destination: number | null; hp: number | null; torque: number | null; engine: string | null; transmission: string | null;
  drive: string | null; awd: 'standard' | 'optional' | 'no' | null;
  mpgCity: number | null; mpgHwy: number | null; mpgCombined: number | null; evRange: number | null;
  seats: number | null; cargo: number | null; cargoMax: number | null; bedLength?: number | null; maxPayload?: number | null;
  legroomRear: number | null; groundClearance: number | null; towing: number | null;
  length: number | null; width: number | null; height: number | null; wheelbase: number | null; curbWeight: number | null;
  otherPowertrains: string | null; warrantyBasic: string | null; warrantyPowertrain: string | null;
  safety: { overall: number | null; front: number | null; side: number | null; rollover: number | null } | null;
  notes: string[]; sources: Record<string, string>;
}
export interface Row { key: string; label: string; get: (c: Car) => number | string | null; show?: (v: number, c: Car) => string; better?: 'high' | 'low'; }

const n = (d = 0) => (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const usd = (v: number) => '$' + Math.round(v).toLocaleString('en-US');
const unit = (u: string, d = 0) => (v: number) => `${n(d)(v)} ${u}`;
const stars = (v: number) => `${v} of 5 stars`;
export const GROUPS = ['Small SUVs', 'Midsize SUVs', 'Three-row SUVs', 'Sedans and hatchbacks', 'Pickup trucks', 'Electric cars', 'Minivans'];
export const name = (c: Car) => `${c.make} ${c.model}`;
export const mpgUnit = (c: Car) => (c.powertrain === 'electric' ? 'MPGe' : 'mpg');
const awd = { standard: 'Standard', optional: 'Available', no: 'Not offered' };
const fuel = { gas: 'Gas', hybrid: 'Hybrid', 'plug-in hybrid': 'Plug-in hybrid', electric: 'Electric' };

export const SECTIONS: { id: string; title: string; rows: Row[] }[] = [
  { id: 'price', title: 'Price', rows: [
    { key: 'msrp', label: 'Starting MSRP', get: (c) => c.msrp, show: usd, better: 'low' },
    { key: 'destination', label: 'Destination fee', get: (c) => c.destination, show: usd, better: 'low' },
    { key: 'total', label: 'MSRP plus destination', get: (c) => (c.msrp && c.destination ? c.msrp + c.destination : null), show: usd, better: 'low' },
  ] },
  { id: 'fuel', title: 'Fuel economy', rows: [
    { key: 'powertrain', label: 'Powertrain', get: (c) => fuel[c.powertrain] },
    { key: 'mpgCombined', label: 'Combined', get: (c) => c.mpgCombined, show: (v, c) => `${v} ${mpgUnit(c)}`, better: 'high' },
    { key: 'mpgCity', label: 'City', get: (c) => c.mpgCity, show: (v, c) => `${v} ${mpgUnit(c)}`, better: 'high' },
    { key: 'mpgHwy', label: 'Highway', get: (c) => c.mpgHwy, show: (v, c) => `${v} ${mpgUnit(c)}`, better: 'high' },
    { key: 'evRange', label: 'Electric range', get: (c) => c.evRange, show: unit('mi'), better: 'high' },
  ] },
  { id: 'performance', title: 'Performance', rows: [
    { key: 'hp', label: 'Horsepower', get: (c) => c.hp, show: unit('hp'), better: 'high' },
    { key: 'torque', label: 'Torque', get: (c) => c.torque, show: unit('lb-ft'), better: 'high' },
    { key: 'engine', label: 'Engine', get: (c) => c.engine },
    { key: 'transmission', label: 'Transmission', get: (c) => c.transmission },
    { key: 'drive', label: 'Drive (this version)', get: (c) => c.drive },
    { key: 'awd', label: 'All-wheel or 4-wheel drive', get: (c) => (c.awd ? awd[c.awd] : null) },
    { key: 'towing', label: 'Maximum towing (model line)', get: (c) => c.towing, show: unit('lb'), better: 'high' },
    { key: 'other', label: 'Other powertrains', get: (c) => c.otherPowertrains },
  ] },
  { id: 'space', title: 'Space', rows: [
    { key: 'seats', label: 'Seats', get: (c) => c.seats, show: n(), better: 'high' },
    { key: 'cargo', label: 'Cargo behind last row', get: (c) => c.cargo, show: unit('cu ft', 1), better: 'high' },
    { key: 'cargoMax', label: 'Cargo, seats folded', get: (c) => c.cargoMax, show: unit('cu ft', 1), better: 'high' },
    { key: 'bedLength', label: 'Bed length', get: (c) => c.bedLength ?? null, show: unit('in', 1), better: 'high' },
    { key: 'maxPayload', label: 'Maximum payload (model line)', get: (c) => c.maxPayload ?? null, show: unit('lb'), better: 'high' },
    { key: 'legroomRear', label: 'Second-row legroom', get: (c) => c.legroomRear ?? (c.seats === 2 ? 'No second row' : null), show: unit('in', 1), better: 'high' },
  ] },
  { id: 'dimensions', title: 'Dimensions', rows: [
    { key: 'length', label: 'Length', get: (c) => c.length, show: unit('in', 1) },
    { key: 'width', label: 'Width', get: (c) => c.width, show: unit('in', 1) },
    { key: 'height', label: 'Height', get: (c) => c.height, show: unit('in', 1) },
    { key: 'wheelbase', label: 'Wheelbase', get: (c) => c.wheelbase, show: unit('in', 1) },
    { key: 'groundClearance', label: 'Ground clearance', get: (c) => c.groundClearance, show: unit('in', 1), better: 'high' },
    { key: 'curbWeight', label: 'Curb weight', get: (c) => c.curbWeight, show: unit('lb') },
  ] },
  { id: 'safety', title: 'NHTSA crash ratings', rows: [
    { key: 's-overall', label: 'Overall', get: (c) => c.safety?.overall ?? null, show: stars, better: 'high' },
    { key: 's-front', label: 'Front crash', get: (c) => c.safety?.front ?? null, show: stars, better: 'high' },
    { key: 's-side', label: 'Side crash', get: (c) => c.safety?.side ?? null, show: stars, better: 'high' },
    { key: 's-roll', label: 'Rollover', get: (c) => c.safety?.rollover ?? null, show: stars, better: 'high' },
  ] },
  { id: 'warranty', title: 'Warranty', rows: [
    { key: 'warrantyBasic', label: 'Basic', get: (c) => c.warrantyBasic },
    { key: 'warrantyPowertrain', label: 'Powertrain', get: (c) => c.warrantyPowertrain },
  ] },
];

export const text = (r: Row, c: Car) => { const v = r.get(c); return v == null ? null : typeof v === 'number' ? r.show!(v, c) : v; };

/** Indexes of the cars that win a row. Nobody wins a tie of everyone, or a row where a value is missing. */
export function winners(r: Row, cars: Car[]): number[] {
  if (!r.better || cars.length < 2) return [];
  const v = cars.map((c) => r.get(c));
  if (v.some((x) => typeof x !== 'number')) return [];
  // MPG and MPGe are different scales, so they are never ranked against each other.
  if (r.key.startsWith('mpg') && new Set(cars.map(mpgUnit)).size > 1) return [];
  const best = Math[r.better === 'high' ? 'max' : 'min'](...(v as number[]));
  const won = v.flatMap((x, i) => (x === best ? [i] : []));
  return won.length === cars.length ? [] : won;
}

export const esc = (s: string) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]!);

/** A 400px file for small frames, from the image hosts that resize by address. */
function sizes(url: string): string {
  const small = url.replace(/([?&](?:wid|width|imwidth)=)(?:800|1200)(?=&|$)/, '$1400').replace('/web_960_', '/web_480_').replace(/([?&]w=)900$/, '$1450');
  // These two keep a fixed height, so a narrower file would come out stretched.
  if (small === url || /mediaserver|:Browse/.test(url)) return '';
  return ` srcset="${esc(small)} 400w, ${esc(url)} 800w" sizes="(min-width:48rem) 340px, 48vw"`;
}

/** The brand's small logo in the top left corner of every car photo. A brand without a file in public/makes/ shows none. */
const cornerHtml = (make: string) => `<img class="corner" src="/makes/${make.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg" alt="" width="32" height="32" loading="lazy" decoding="async" onerror="this.remove()">`;

/** The maker's studio photo. If it stops loading, a plain label takes its place. */
export function photoHtml(c: Pick<Car, 'photo' | 'photoBox' | 'make' | 'model'>, eager = false): string {
  const blank = '<span class="nophoto">Photo not available</span>';
  if (!c.photo) return `<span class="ph">${blank}</span>`;
  return `<span class="ph"><img src="${esc(c.photo)}"${eager ? '' : sizes(c.photo)} alt="${esc(`${c.make} ${c.model}`)}" style="${fit(c.photoBox)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;nophoto&quot;>Photo not available</span>'">${cornerHtml(c.make)}</span>`;
}

/** The brand's logo for the corner of a photo. The name of the car is always beside it, so it says nothing to a screen reader. */
export const logoHtml = (make: string, file?: string) => `<span class="badge" aria-hidden="true">${file ? `<img src="${esc(file)}" alt="" width="40" height="40" decoding="async">` : esc(make)}</span>`;

/** Places the photo in a 2:1 frame so every car has the same size and stands on the same line. */
export function fit(box: number[] | null): string {
  if (!box) return 'width:100%;height:100%;object-fit:contain';
  const [x0, y0, x1, y1, ratio] = box;
  const width = Math.min(0.92 / (x1 - x0), (0.43 * ratio) / (y1 - y0));
  const height = (width / ratio) * 2;
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
  return `width:${pct(width)};height:${pct(height)};left:${pct(0.5 - width * ((x0 + x1) / 2))};top:${pct(0.94 - height * y1)}`;
}

/** A number and its unit stay on the same line. */
export const tight = (s: string) => s.replace(/(\d) (cu ft|lb-ft|MPGe|mpg|kWh|gal|hp|in|mi|lb)(?![a-z])/g, '$1\u00a0$2');
/** A short model name, such as MT-07 or CR-V, never breaks at its hyphen. */
export const whole = (s: string) => esc(s).replace(/\b\w{1,4}-\w{1,5}\b/g, '<span class="nw">$&</span>');
/** The names bar that stays in view above a long table. */
export const namesHtml = (cars: Car[]) => `<div class="row"><div class="cols c${cars.length}"><span></span>${cars.map((c) => `<span>${photoHtml(c)}<b>${whole(name(c))}</b></span>`).join('')}</div></div>`;

const starsHtml = (n: number) => `<span class="stars" aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span><span class="sr">${stars(n)}</span>`;

export function tableHtml(cars: Car[], link = true): string {
  const head = cars.map((c, i) => `<th scope="col" class="c${i}">${cars.length > 1 ? photoHtml(c) : ''}${link ? `<a href="/cars/${c.id}/">${whole(name(c))}</a>` : esc(name(c))}<small>${c.year} ${esc(c.version)}</small></th>`).join('');
  const body = SECTIONS.map((s) => {
    const rows = s.rows.map((r) => {
      const t = cars.map((c) => text(r, c));
      if (t.every((x) => x == null)) return '';
      const w = winners(r, cars);
      const same = cars.length > 1 && t.every((x) => x === t[0]);
      return `<tr${same ? ' class="same"' : ''}><th scope="row">${r.label}</th>${t.map((x, i) => `<td class="c${i}${w.includes(i) ? ' win' : ''}">${x == null ? '<span class="na">Not published</span>' : r.key.startsWith('s-') ? starsHtml(r.get(cars[i]) as number) : esc(x)}${w.includes(i) ? '<span class="sr"> (better)</span>' : ''}</td>`).join('')}</tr>`;
    }).join('');
    return rows ? `<tbody id="${s.id}"><tr class="sec"><th colspan="${cars.length + 1}" scope="rowgroup"><span>${s.title}</span></th></tr>${rows}</tbody>` : '';
  }).join('');
  return `<table class="cmp n${cars.length}"><thead><tr><th scope="col"><span class="sr">Spec</span></th>${head}</tr></thead>${body}</table>`;
}

export interface FuelInput { miles: number; gas: number; kwh: number; }
export const FUEL_DEFAULTS: FuelInput = { miles: 12000, gas: 3.25, kwh: 0.17 };
/** Yearly energy cost. An EV's MPGe converts at 33.7 kWh per gallon, the EPA's figure. */
export function yearlyFuel(c: Car, i: FuelInput): number | null {
  if (!c.mpgCombined || c.powertrain === 'plug-in hybrid') return null;
  return c.powertrain === 'electric' ? (i.miles / c.mpgCombined) * 33.7 * i.kwh : (i.miles / c.mpgCombined) * i.gas;
}

/** The leaders of a list for one number, ties included. */
export const lead = (list: Car[], get: (c: Car) => number | null | undefined, low = false) => { const v = list.filter((c) => get(c) != null), best = Math[low ? 'min' : 'max'](...v.map((c) => get(c)!)); return { best, who: v.filter((c) => get(c) === best), of: v.length }; };
/** "A, B and C" */
export const and = (l: string[]) => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);

/** Three quick facts for each of two cars, with the better one marked. */
export function duelFacts(a: Car, b: Car): [string, string] {
  const two = [a, b];
  const range = a.evRange && b.evRange;
  const rows: [string, (c: Car) => number | null, (c: Car) => string, boolean][] = [
    ['Price', (c) => c.msrp, (c) => usd(c.msrp!), true],
    range ? ['Range', (c) => c.evRange ?? null, (c) => `${c.evRange} mi`, false] : ['Combined', (c) => c.mpgCombined, (c) => (c.mpgCombined ? `${c.mpgCombined} ${mpgUnit(c)}` : c.evRange ? `${c.evRange} mi range` : 'Not rated'), false],
    ['Power', (c) => c.hp, (c) => `${c.hp} hp`, false],
  ];
  return two.map((c, i) => rows.map(([label, get, show, low]) => {
    const mine = get(c), other = get(two[1 - i]);
    const win = mine != null && other != null && (low ? mine < other : mine > other);
    return `<div${win ? ' class="win"' : ''}><dt>${label}</dt><dd>${show(c)}${win ? '<span class="sr"> (better)</span>' : ''}</dd></div>`;
  }).join('')) as [string, string];
}

/** One or two sentences on how two cars differ in price and in fuel or power, only from their records. */
export function versus(a: Car, b: Car): string {
  const [low, high] = a.msrp! <= b.msrp! ? [a, b] : [b, a], gap = high.msrp! - low.msrp!;
  const price = gap ? `The ${low.model} starts ${usd(gap)} lower.` : `Both start at ${usd(a.msrp!)}.`;
  const by = (get: (c: Car) => number, unit: string, verb: string, both: string) => { const [x, y] = get(a) >= get(b) ? [a, b] : [b, a]; return get(x) === get(y) ? `Both ${both} ${get(x)} ${unit}.` : `${gap && x === low ? 'It' : `The ${x.model}`} ${verb} ${get(x)} ${unit}, against ${get(y)}.`; };
  if (a.evRange && b.evRange) return `${price} ${by((c) => c.evRange!, 'miles on a charge', 'goes', 'go')}`;
  if (a.mpgCombined && b.mpgCombined && mpgUnit(a) === mpgUnit(b)) return `${price} ${by((c) => c.mpgCombined!, `${mpgUnit(a)} combined`, 'is rated at', 'are rated at')}`;
  return `${price} ${by((c) => c.hp!, 'hp', 'makes', 'make')}`;
}
