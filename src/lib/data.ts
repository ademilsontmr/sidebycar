import raw from '../data/cars.json';
import pairsRaw from '../data/pairs.json';
import { name, type Car } from './specs.ts';
export const cars = raw as unknown as Car[];
export const byId = (id: string) => { const c = cars.find((x) => x.id === id); if (!c) throw new Error(`Unknown car: ${id}`); return c; };
export interface Pair { a: string; b: string; summary: string; pickA: string[]; pickB: string[]; text: [string, string][]; }
// Kept in order of US sales in 2025, both cars added (goodcarbadcar.net). Pages show the first ones first.
export const pairs = pairsRaw as unknown as Pair[];
export const slug = (p: Pair) => `${p.a}-vs-${p.b}`;
/** "2026 A vs B", or no year when the two model years differ. */
export const yearTitle = (p: Pair) => (byId(p.a).year === byId(p.b).year ? `${byId(p.a).year} ` : '') + title(p);
export const title = (p: Pair) => `${name(byId(p.a))} vs ${name(byId(p.b))}`;
export const GROUPS = ['Small SUVs', 'Midsize SUVs', 'Three-row SUVs', 'Sedans and hatchbacks', 'Pickup trucks', 'Electric cars', 'Minivans'];
export interface Type { path: string; name: string; short: string; groups: string[]; face: string; icon: string; title: string; intro: string; }
export const TYPES: Type[] = [
  { path: '/suvs/', name: 'SUVs', short: 'SUVs', groups: ['Small SUVs', 'Midsize SUVs', 'Three-row SUVs'], face: 'toyota-4runner', icon: 'suv', title: 'Compare SUVs: Prices, MPG and Cargo Space', intro: 'From small crossovers to three-row family haulers. Sort by what matters to you, then compare any two.' },
  { path: '/sedans/', name: 'Sedans', short: 'Sedans', groups: ['Sedans and hatchbacks'], face: 'toyota-camry', icon: 'sedan', title: 'Compare Sedans and Hatchbacks: Prices and MPG', intro: 'The cheapest way into a new car, and usually the cheapest to fuel.' },
  { path: '/trucks/', name: 'Trucks', short: 'Trucks', groups: ['Pickup trucks'], face: 'ford-f-150', icon: 'truck', title: 'Compare Pickup Trucks: Towing, Payload and Price', intro: 'Full-size, midsize and compact pickups, all in crew cab form so the numbers line up.' },
  { path: '/electric/', name: 'Electric cars', short: 'Electric', groups: ['Electric cars'], face: 'hyundai-ioniq-5', icon: 'ev', title: 'Compare Electric Cars: Range, Price and Space', intro: 'Range, efficiency and price of popular EVs, with the same numbers for each one.' },
  { path: '/minivans/', name: 'Minivans', short: 'Minivans', groups: ['Minivans'], face: 'honda-odyssey', icon: 'van', title: 'Compare Minivans: Prices, MPG and Cargo Space', intro: 'Room for the whole family, with very different priorities: cargo space or fuel economy.' },
];
/** The brands that have a car here, the ones with most cars first. A brand gets its page, /ford/, with its first car. */
export const makeSlug = (make: string) => make.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const MAKES = [...new Set(cars.map((c) => c.make))].map((make) => ({ make, path: `/${makeSlug(make)}/`, cars: cars.filter((c) => c.make === make).sort((a, b) => a.msrp! - b.msrp!) })).sort((a, b) => b.cars.length - a.cars.length || a.make.localeCompare(b.make));
export type Make = (typeof MAKES)[number];
export const typeOf = (c: Car) => TYPES.find((t) => t.groups.includes(c.group))!;

/** Keeps names such as CR-V and F-150 on one line. */
export const unbroken = (t: string) => t.replace(/[\w]+-[\w]+/g, '<span class="nw">$&</span>');

/** The cars that take turns at the top of the home page, two by two. When a list changes, change it here.
 *  Best sellers, US, January to September 2026. The GMC Sierra (7th) has no page, so the Corolla (11th) is in. */
const SOLD = [['honda-cr-v', 'toyota-rav4'], ['ford-f-150', 'chevrolet-silverado-1500'], ['toyota-camry', 'toyota-corolla'], ['ram-1500', 'toyota-tacoma'], ['tesla-model-y', 'nissan-rogue']];
/** Most searched on Google, US: AutosToday, published February 2026. The Land Cruiser has no page, so the Bronco (2nd in the 2022 to 2025 study by Extreme Terrain) is in. */
const SEARCHED = [['honda-civic', 'toyota-corolla'], ['toyota-rav4', 'nissan-rogue'], ['tesla-model-3', 'toyota-camry'], ['toyota-tacoma', 'ford-bronco'], ['tesla-model-y', 'toyota-highlander']];
/** One pair of each list at a time. byId stops the build if a car leaves the site. */
export const HERO = SOLD.flatMap((p, i) => [p, SEARCHED[i]]).map((p) => p.map((id) => byId(id).id));
