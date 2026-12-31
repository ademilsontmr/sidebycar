// The search for a car, shared by the list of all cars and by the window that picks one. "crv", "CR-V" and "cr v" find the same car.
import type { Car } from './specs.ts';
export const plain = (t: string) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').trim();
const ALSO: Record<string, string> = { Chevrolet: 'chevy', Volkswagen: 'vw', 'Mercedes-Benz': 'mercedes benz', 'Land Rover': 'range rover' };
/** What can be typed to find a car. The first word is the model in one piece. */
export const wordsOf = (c: Pick<Car, 'make' | 'model' | 'group' | 'powertrain' | 'year' | 'version'>) => {
  const kind = `${c.group}${c.powertrain === 'electric' ? ' ev' : ''}${c.group === 'Pickup trucks' ? ' truck' : ''}`;
  return plain(`${c.model.replace(/[- ]/g, '')} ${`${c.make}${c.model}`.replace(/[- ]/g, '')} ${c.make} ${c.make.replace('-', ' ')} ${c.model} ${c.model.replace(/-/g, ' ')} ${ALSO[c.make] ?? ''} ${kind} ${c.powertrain} ${c.year} ${c.version}`).replace(/\s+/g, ' ');
};
/** How well a car matches: 0 is best, -1 is no match. One or two letters must start a word, or "ev" would find every Chevrolet. */
export function match(words: string, q: string): number {
  const t = plain(q); if (!t) return 0;
  const one = t.replace(/ /g, ''), [model, full] = words.split(' '), all = ` ${words}`;
  if (model === one || full === one) return 0;
  if (model.startsWith(one) || full.startsWith(one)) return 1;
  if (t.split(/\s+/).every((w) => all.includes(` ${w}`))) return 2;
  return (one.length > 2 && full.includes(one)) || t.split(/\s+/).every((w) => (w.length > 2 ? words.includes(w) : all.includes(` ${w}`))) ? 3 : -1;
}
