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
  const t = plain(q), n = rank(words, t); if (n >= 0) return n;
  // "Telluride 2026": the year may not be the one on the page, so it does not hide the model.
  const short = t.replace(/(^| )20[23]\d(?= |$)/g, '').trim();
  const m = short && short !== t ? rank(words, short) : -1;
  return m < 0 ? -1 : 4 + m;
}
function rank(words: string, t: string): number {
  if (!t) return 0;
  const one = t.replace(/ /g, ''), [model, full, ...rest] = words.split(' '), all = ` ${words}`;
  if (model === one || full === one) return 0;
  if (model.startsWith(one) || full.startsWith(one)) return 1;
  if (t.split(/\s+/).every((w) => all.includes(` ${w}`))) return 2;
  // Letters that only meet across two words do not count: "xyz" is not a Galaxy Z.
  const part = rest.join(' ');
  return (one.length > 2 && rest.some((_, i) => rest.slice(i).join('').startsWith(one))) || t.split(/\s+/).every((w) => (w.length > 2 ? part.includes(w) : all.includes(` ${w}`))) ? 3 : -1;
}
