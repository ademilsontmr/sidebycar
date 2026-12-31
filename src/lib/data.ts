import raw from '../data/cars.json';
import pairsRaw from '../data/pairs.json';
import popular from '../data/popular.json';
import { GROUPS, name, type Car } from './specs.ts';
export const cars = raw as unknown as Car[];
export const byId = (id: string) => { const c = cars.find((x) => x.id === id); if (!c) throw new Error(`Unknown car: ${id}`); return c; };
export interface Pair { a: string; b: string; summary: string; pickA: string[]; pickB: string[]; text: [string, string][]; }
// Kept in order of US sales in 2025, both cars added (goodcarbadcar.net). Pages show the first ones first.
export const pairs = pairsRaw as unknown as Pair[];
export const slug = (p: Pair) => `${p.a}-vs-${p.b}`;
/** "2026 A vs B", or no year when the two model years differ. */
export const yearTitle = (p: Pair) => (byId(p.a).year === byId(p.b).year ? `${byId(p.a).year} ` : '') + title(p);
export const title = (p: Pair) => `${name(byId(p.a))} vs ${name(byId(p.b))}`;
export { GROUPS };
export interface Type { path: string; name: string; short: string; groups: string[]; face: string; icon: string; title: string; intro: string; }
export const TYPES: Type[] = [
  { path: '/suvs/', name: 'SUVs', short: 'SUVs', groups: ['Small SUVs', 'Midsize SUVs', 'Three-row SUVs'], face: 'toyota-4runner', icon: 'suv', title: 'Compare SUVs: Prices, MPG and Cargo Space', intro: 'From small crossovers to three-row family haulers. Sort by what matters to you, then compare any two.' },
  { path: '/sedans/', name: 'Sedans', short: 'Sedans', groups: ['Sedans and hatchbacks'], face: 'toyota-camry', icon: 'sedan', title: 'Compare Sedans and Hatchbacks: Prices and MPG', intro: 'The cheapest way into a new car, and usually the cheapest to fuel.' },
  { path: '/trucks/', name: 'Trucks', short: 'Trucks', groups: ['Pickup trucks'], face: 'ford-f-150', icon: 'truck', title: 'Compare Pickup Trucks: Towing, Payload and Price', intro: 'Full-size, midsize and compact pickups, all in crew cab form so the numbers line up.' },
  { path: '/electric/', name: 'Electric cars', short: 'Electric', groups: ['Electric cars'], face: 'hyundai-ioniq-5', icon: 'ev', title: 'Compare Electric Cars: Range, Price and Space', intro: 'Range, efficiency and price of popular EVs, with the same numbers for each one.' },
  { path: '/minivans/', name: 'Minivans', short: 'Minivans', groups: ['Minivans'], face: 'honda-odyssey', icon: 'van', title: 'Compare Minivans: Prices, MPG and Cargo Space', intro: 'Room for the whole family, with very different priorities: cargo space or fuel economy.' },
];
/**
 * US sales by brand, January to September 2026, best seller first (carpro.com, from the makers' reports; Tesla from Cox Automotive's estimate).
 * Volkswagen, Audi, Porsche and Rivian are placed by their third quarter alone. Lucid is a guess: it sells few cars. A brand not listed goes last.
 */
const BY_SALES = ['Toyota', 'Ford', 'Chevrolet', 'Honda', 'Hyundai', 'Nissan', 'Kia', 'Subaru', 'GMC', 'Jeep', 'Tesla', 'Ram', 'Mazda', 'BMW', 'Lexus', 'Mercedes-Benz', 'Volkswagen', 'Buick', 'Cadillac', 'Audi', 'Acura', 'Chrysler', 'Volvo', 'Dodge', 'Lincoln', 'Mitsubishi', 'Land Rover', 'Genesis', 'Porsche', 'Infiniti', 'Rivian', 'Mini', 'Lucid', 'Alfa Romeo'];
const place = (make: string) => BY_SALES.indexOf(make) + 1 || 99;
/** The brands that have a car here, the best selling first. A brand gets its page, /ford/, with its first car. */
export const makeSlug = (make: string) => make.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const MAKES = [...new Set(cars.map((c) => c.make))].map((make) => ({ make, path: `/${makeSlug(make)}/`, cars: cars.filter((c) => c.make === make).sort((a, b) => a.msrp! - b.msrp!) })).sort((a, b) => place(a.make) - place(b.make) || a.make.localeCompare(b.make));
export type Make = (typeof MAKES)[number];
export const typeOf = (c: Car) => TYPES.find((t) => t.groups.includes(c.group))!;

/** Keeps names such as CR-V and F-150 on one line. */
export const unbroken = (t: string) => t.replace(/[\w]+-[\w]+/g, '<span class="nw">$&</span>');

/** The two lists behind the cars at the top of the home page. scripts/popular.mjs brings them up to date every week. */
const top10 = (ids: string[]) => ids.map((id) => cars.find((c) => c.id === id)).filter((c) => !!c).slice(0, 10);
/** How odd two cars look side by side: 0 for a comparison we wrote, then the same kind of car with a close price and size. */
const odd = (a: Car, b: Car) => {
  if (pairs.some((p) => [p.a, p.b].includes(a.id) && [p.a, p.b].includes(b.id))) return 0;
  const suv = (c: Car) => c.group.endsWith('SUVs') || (c.powertrain === 'electric' && c.height! > 60);
  return (a.group === b.group ? 1 : suv(a) && suv(b) ? 2 : 4) + Math.abs(Math.log(a.msrp! / b.msrp!)) + Math.abs(a.length! - b.length!) / 20;
};
/** Splits a list into pairs, with the least odd total. Ten cars have 945 ways, so it tries them all. */
export function pairUp(l: Car[]): [Car, Car][] {
  const best = (left: Car[]): [number, [Car, Car][]] => {
    if (left.length < 2) return [0, []];
    const [a, ...rest] = left;
    return rest.map((b): [number, [Car, Car][]] => { const [n, p] = best(rest.filter((c) => c !== b)); return [n + odd(a, b), [[a, b], ...p]]; }).reduce((x, y) => (y[0] < x[0] ? y : x));
  };
  return best(l)[1];
}
const sold = top10(popular.sold.cars), searched = top10(popular.searched.cars), both = [...new Set([...sold, ...searched])];
/** A list may have three sedans and three trucks. Instead of a sedan beside a truck, each of the two meets the closest car of both lists. */
const alike = (l: Car[]) => pairUp(l).flatMap(([a, b]): [Car, Car][] => (odd(a, b) < 4 ? [[a, b]] : [a, b].map((c) => [c, both.filter((x) => x !== c).reduce((x, y) => (odd(c, y) < odd(c, x) ? y : x))])));
const one = alike(sold), two = alike(searched);
/** One pair of each list at a time, and no pair twice. */
export const HERO = Array.from({ length: Math.max(one.length, two.length) }, (_, i) => [one[i], two[i]]).flat().filter((p, i, all) => p && all.findIndex((q) => q && p.every((c) => q.includes(c))) === i);
