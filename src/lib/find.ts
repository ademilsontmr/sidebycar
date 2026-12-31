// The filters of the comparison tool. Every one reads the version of the car that we compare.
import { GROUPS, type Car } from './specs.ts';
type Option = [value: string, label: string, fits: (c: Car) => boolean];
export interface Filter { key: string; label: string; any: string; options: Option[]; }
const between = (get: (c: Car) => number | null, lo: number, hi = Infinity) => (c: Car) => { const v = get(c); return v != null && v >= lo && v < hi; };
const price = (c: Car) => c.msrp, power = (c: Car) => c.hp, seats = (c: Car) => c.seats;
export const FILTERS: Filter[] = [
  { key: 'price', label: 'Price', any: 'Any price', options: [['0', 'Under $30,000', between(price, 0, 30000)], ['30', '$30,000 to $39,999', between(price, 30000, 40000)], ['40', '$40,000 to $49,999', between(price, 40000, 50000)], ['50', '$50,000 to $69,999', between(price, 50000, 70000)], ['70', '$70,000 to $99,999', between(price, 70000, 100000)], ['100', '$100,000 and up', between(price, 100000)]] },
  { key: 'type', label: 'Type and size', any: 'Any type', options: GROUPS.map((g): Option => [g, g, (c) => c.group === g]) },
  { key: 'seats', label: 'Seats', any: 'Any number', options: [['2', 'Up to 5', between(seats, 1, 6)], ['6', '6 or more', between(seats, 6)], ['7', '7 or more', between(seats, 7)]] },
  { key: 'power', label: 'Power', any: 'Any power', options: [['0', 'Under 200 hp', between(power, 0, 200)], ['200', '200 to 299 hp', between(power, 200, 300)], ['300', '300 to 399 hp', between(power, 300, 400)], ['400', '400 hp and up', between(power, 400)]] },
  { key: 'fuel', label: 'Fuel', any: 'Any fuel', options: [['gas', 'Gas', (c) => c.powertrain === 'gas'], ['hybrid', 'Hybrid', (c) => c.powertrain.includes('hybrid')], ['electric', 'Electric', (c) => c.powertrain === 'electric']] },
  { key: 'drive', label: 'AWD or 4WD', any: 'Any drive', options: [['yes', 'Available or standard', (c) => c.awd === 'optional' || c.awd === 'standard'], ['standard', 'Standard', (c) => c.awd === 'standard']] },
];
export type Chosen = Record<string, string>;
/** The cars that fit every filter in use. An empty value means any. */
export const matches = (cars: Car[], chosen: Chosen) => cars.filter((c) => FILTERS.every((f) => { const o = chosen[f.key] && f.options.find(([v]) => v === chosen[f.key]); return !o || o[2](c); }));
/** How many cars each option of a filter would leave, with the other filters as they are. */
export const counts = (cars: Car[], chosen: Chosen, f: Filter) => { const rest = matches(cars, { ...chosen, [f.key]: '' }); return f.options.map(([, , fits]) => rest.filter(fits).length); };
// Electric cars use MPGe, another scale, so they come after the others when sorted by mileage.
const mileage = (c: Car) => (c.powertrain === 'electric' ? -1 : c.mpgCombined ?? 0);
export const SORTS: [string, string, (a: Car, b: Car) => number][] = [['price', 'Lowest price', (a, b) => a.msrp! - b.msrp!], ['mpg', 'Best gas mileage', (a, b) => mileage(b) - mileage(a)], ['hp', 'Most power', (a, b) => b.hp! - a.hp!]];
