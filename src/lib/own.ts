// What a car costs to own for five years. Shared by the pages, the calculator and the tests.
import data from '../data/owning.json';
import { and, esc, FUEL_DEFAULTS, name, usd, yearlyFuel, type Car } from './specs.ts';
export const OWN = data;
export interface OwnInput { miles: number; gas: number; kwh: number; rate: number; down: number; insurance: (number | null)[]; }
export const OWN_DEFAULTS = { ...FUEL_DEFAULTS, rate: data.loan.rate, down: data.loan.down };
export type OwnCar = Pick<Car, 'id' | 'make' | 'model' | 'group' | 'powertrain' | 'msrp' | 'destination' | 'length' | 'height' | 'mpgCombined'>;
type ClassKey = keyof typeof data.aaa.classes;
const YEARS = 5;

/** AAA's class for a car. AAA has no minivan class, so vans use the medium SUV. */
export function classOf(c: OwnCar): ClassKey {
  const fuel = c.powertrain === 'plug-in hybrid' ? 'hybrid' : c.powertrain, long = c.length ?? 0;
  if (c.group === 'Pickup trucks') return long < 222 ? 'midsize-pickup' : 'half-ton-pickup';
  if (c.group === 'Sedans and hatchbacks' || (c.group === 'Electric cars' && (c.height ?? 99) <= 60)) return long < 188 && fuel !== 'electric' ? 'small-sedan' : `medium-sedan-${fuel}`;
  if (c.group === 'Small SUVs' && long < 181 && fuel !== 'electric') return 'subcompact-suv';
  return c.group === 'Small SUVs' || (c.group === 'Electric cars' && long < 193) ? `compact-suv-${fuel}` : `medium-suv-${fuel}`;
}
/** Share of the price lost in five years: the model's own when the study lists it, or the average of its kind. */
export function lossOf(c: OwnCar): { pct: number; own: boolean; of: string } {
  const own = (data.resale.models as Record<string, number>)[c.id];
  if (own) return { pct: own, own: true, of: c.model };
  const k = c.powertrain === 'electric' ? 'electric' : c.powertrain !== 'gas' ? 'hybrid' : c.group === 'Pickup trucks' ? 'truck' : c.group === 'Small SUVs' ? 'small-suv' : c.group.endsWith('SUVs') ? 'midsize-suv' : 'all';
  const [of, pct] = data.resale.average[k] as [string, number];
  return { pct, own: false, of };
}
export function loan(price: number, i: Pick<OwnInput, 'rate' | 'down'>) {
  const n = data.loan.months, owed = price * (1 - i.down / 100), r = i.rate / 1200;
  const month = r ? (owed * r) / (1 - (1 + r) ** -n) : owed / n;
  return { month, interest: month * n - owed };
}
export function owning(c: OwnCar, i: OwnInput, at = 0) {
  const fuel = yearlyFuel(c as Car, i);
  if (!c.msrp || !c.destination || fuel == null) return null;
  const price = c.msrp + c.destination, k = data.aaa.classes[classOf(c)], l = loan(price, i);
  const parts = { loss: (price * lossOf(c).pct) / 100, fuel: fuel * YEARS, insurance: (i.insurance[at] ?? k.insurance) * YEARS, care: k.maintenance * i.miles * YEARS, taxes: k.taxes * YEARS, interest: l.interest };
  return { ...parts, month: l.month, price, total: Object.values(parts).reduce((x, y) => x + y, 0) };
}
export type Owning = NonNullable<ReturnType<typeof owning>>;
export const PARTS: [keyof Omit<Owning, 'price' | 'month' | 'total'>, string][] = [['loss', 'Lost value'], ['insurance', 'Insurance'], ['fuel', 'Fuel or charging'], ['care', 'Maintenance and tires'], ['interest', 'Loan interest'], ['taxes', 'Taxes and registration']];
const tens = (v: number) => Math.round(v / 10) * 10, hundreds = (v: number) => Math.round(v / 100) * 100;
/** Closer than this and the estimate cannot tell two cars apart. */
export const CLOSE = 1500;
const SHORT: Record<string, string> = { loss: 'lost value', insurance: 'insurance', fuel: 'fuel', care: 'maintenance', interest: 'loan interest', taxes: 'taxes' };
/** Who costs less. "soft" when the answer hangs on lost value and the study has a number of its own for only one of the two. */
export function cheaper(cars: OwnCar[], o: Owning[]) {
  const gap = Math.abs(o[0].total - o[1].total), x = o[0].total < o[1].total ? 0 : 1, y = 1 - x, l = cars.map(lossOf);
  const kind = gap < CLOSE ? 'close' : l[0].own !== l[1].own && gap - (o[y].loss - o[x].loss) < CLOSE ? 'soft' : 'sure';
  return { gap, x, y, kind, lacks: cars[l[0].own ? 1 : 0] };
}
export function ownWords(cars: OwnCar[], o: Owning[]): string {
  if (cars.length < 2) return `About ${usd(tens(o[0].total / 60))} a month over five years, with everything in the table included.`;
  const { gap, x, y, kind, lacks } = cheaper(cars, o);
  if (kind === 'close') return `Over five years the two cost about the same. The ${usd(hundreds(gap))} between them is too small for an estimate to decide.`;
  if (kind === 'soft') return `The ${name(cars[x] as Car)} comes out about ${usd(hundreds(gap))} lower, but do not choose on this number alone. The study has no figure for the ${lacks.model}, so its lost value is only an average.`;
  const why = PARTS.map(([k]) => [SHORT[k], o[y][k] - o[x][k]] as const).filter(([, d]) => d > gap * .2).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([l]) => l);
  return `The ${name(cars[x] as Car)} costs about ${usd(hundreds(gap))} less over five years.${why.length ? ` Most of the gap comes from ${and(why)}.` : ''}`;
}
/** The result: a bar for each car, the breakdown and one sentence. */
export function ownHtml(cars: OwnCar[], i: OwnInput): string {
  const o = cars.map((c, n) => owning(c, i, n));
  if (o.some((x) => !x)) return '';
  const l = o as Owning[], top = Math.max(...l.map((x) => x.total)), gap = l.length > 1 && cheaper(cars, l).kind === 'sure';
  const bars = l.length > 1 ? `<div class="fb">${cars.map((c, n) => `<div class="bar${gap && l[n].total < top ? ' w' : ''}"><span>${esc(c.model)}</span><span><i style="width:${((l[n].total / top) * 100).toFixed(1)}%"></i></span><b>${usd(hundreds(l[n].total))}</b></div>`).join('')}</div>` : '';
  const rows = PARTS.map(([k, label]) => `<tr><th scope="row">${label}</th>${l.map((x) => `<td>${usd(tens(x[k]))}</td>`).join('')}</tr>`).join('');
  const head = cars.map((c) => `<th scope="col">${esc(l.length > 1 ? c.model : 'Five years')}</th>`).join('');
  return `${bars}<p class="say">${esc(ownWords(cars, l))}</p><table class="own"><thead><tr><th scope="col"><span class="sr">Cost</span></th>${head}</tr></thead><tbody>${rows}<tr class="sum"><th scope="row">Total, five years</th>${l.map((x) => `<td>${usd(hundreds(x.total))}</td>`).join('')}</tr><tr class="pay"><th scope="row">Loan payment, per month</th>${l.map((x) => `<td>${usd(x.month)}</td>`).join('')}</tr></tbody></table>`;
}
