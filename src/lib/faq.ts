// Questions and answers of a comparison, written from the numbers of its two cars. A question is left out when a number is missing.
import { cheaper, classOf, OWN_DEFAULTS, owning } from './own.ts';
import { recallsOf, many } from './recalls.ts';
import { mpgUnit, name, usd, type Car } from './specs.ts';
const num = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
const hundreds = (v: number) => usd(Math.round(v / 100) * 100);
export function faq(a: Car, b: Car): [string, string][] {
  const out: [string, string][] = [], full = (c: Car) => `${c.year} ${name(c)}`, trim = (c: Car) => `${c.model} ${c.version}`;
  /** The car with more of something first, or null when one has no number. */
  const by = (get: (c: Car) => number | null | undefined) => { const x = get(a), y = get(b); return x == null || y == null ? null : x >= y ? { hi: a, lo: b, h: x, l: y, gap: x - y } : { hi: b, lo: a, h: y, l: x, gap: y - x }; };

  const price = by((c) => c.msrp), door = by((c) => (c.msrp && c.destination ? c.msrp + c.destination : null));
  if (price) out.push([`Which is cheaper, the ${name(a)} or the ${name(b)}?`, `${price.gap ? `The ${name(price.lo)}. The ${trim(price.lo)} starts at ${usd(price.l)}, ${usd(price.gap)} less than the ${trim(price.hi)} at ${usd(price.h)}.` : `They start at the same price, ${usd(price.h)}.`}${door ? (door.gap ? ` With the destination fee, it is ${usd(door.l)} for the ${door.lo.model} and ${usd(door.h)} for the ${door.hi.model}.` : ` With the destination fee, both come to ${usd(door.h)}.`) : ''}`]);

  const o = [owning(a, { ...OWN_DEFAULTS, insurance: [null] }), owning(b, { ...OWN_DEFAULTS, insurance: [null] })];
  if (o[0] && o[1]) { const t = by((c) => (c === a ? o[0] : o[1])!.total)!, { kind, lacks } = cheaper([a, b], [o[0], o[1]]); out.push([`Which costs less to own over five years?`, `${kind === 'close' ? `Our estimate puts them too close to call: about ${hundreds(t.l)} for the ${t.lo.model} and ${hundreds(t.h)} for the ${t.hi.model}.` : `The ${name(t.lo)}, by our estimate: about ${hundreds(t.l)} against ${hundreds(t.h)} for the ${t.hi.model}.${kind === 'soft' ? ` Treat that with care: the resale study has no figure for the ${lacks.model}, so we used an average.` : ''}`} That covers lost value, fuel, insurance, maintenance, loan interest and taxes at ${num(OWN_DEFAULTS.miles)} miles a year.${classOf(a) === classOf(b) ? ' Insurance and maintenance are averages for the class, so they are the same for both here. Ask for a quote on each car.' : ' Insurance and maintenance are class averages, so ask for a quote on each car.'}`]); }

  const range = by((c) => c.evRange), mpg = by((c) => c.mpgCombined);
  if (range) out.push([`Which goes farther on a charge?`, range.gap ? `The ${trim(range.hi)}, rated at ${range.h} miles. The ${trim(range.lo)} is rated at ${range.l}, so the difference is ${range.gap} ${range.gap === 1 ? 'mile' : 'miles'}.` : `Neither. Both are rated at ${range.h} miles in these versions.`]);
  else if (mpg && mpgUnit(a) === mpgUnit(b)) { const cost = (c: Car) => (OWN_DEFAULTS.miles / c.mpgCombined!) * OWN_DEFAULTS.gas; out.push([`Does the ${a.model} or the ${b.model} get better gas mileage?`, mpg.gap ? `The ${mpg.hi.model}. It is rated at ${mpg.h} mpg combined and the ${mpg.lo.model} at ${mpg.l}. At ${num(OWN_DEFAULTS.miles)} miles a year and ${`$${OWN_DEFAULTS.gas.toFixed(2)}`} a gallon, that is about ${usd(cost(mpg.lo) - cost(mpg.hi))} a year in gas.` : `It is a tie. The ${trim(a)} and the ${trim(b)} are both rated at ${mpg.h} mpg combined.`]); }

  const cargo = by((c) => c.cargo), leg = by((c) => c.legroomRear), bed = by((c) => c.bedLength), rows = (c: Car) => (c.seats ?? 0) > 5;
  if (cargo && a.group !== 'Pickup trucks') { const fold = by((c) => c.cargoMax); out.push([`Which has more cargo space?`, `${cargo.gap ? `The ${cargo.hi.model}, with ${num(cargo.h, 1)} cubic feet behind the ${rows(cargo.hi) ? 'last row' : 'back seat'} against ${num(cargo.l, 1)} in the ${cargo.lo.model}.` : `The ${a.model} and the ${b.model} both have ${num(cargo.h, 1)} cubic feet behind the last row.`}${fold ? (!fold.gap ? ` With the seats folded, both have ${num(fold.h, 1)}.` : fold.hi === cargo.hi || !cargo.gap ? ` With the seats folded, the ${fold.hi.model} has ${num(fold.h, 1)} and the ${fold.lo.model} ${num(fold.l, 1)}.` : ` With the seats folded it turns around: ${num(fold.h, 1)} in the ${fold.hi.model} and ${num(fold.l, 1)} in the ${fold.lo.model}.`) : ''}${rows(cargo.hi) !== rows(cargo.lo) ? ' One has a third row and the other does not, so the first number is measured in different places.' : ''}`]); }
  else if (bed) out.push([`Which truck has the longer bed?`, bed.gap ? `The ${bed.hi.model}. In the versions we compare its bed is ${num(bed.h, 1)} inches long, against ${num(bed.l, 1)} for the ${bed.lo.model}.` : `Neither. The ${a.model} and ${b.model} beds are both ${num(bed.h, 1)} inches long in these versions.`]);
  if (leg) out.push([`Which has more room in the back seat?`, leg.gap >= 0.5 ? `The ${leg.hi.model}, with ${num(leg.h, 1)} inches of second-row legroom. The ${leg.lo.model} has ${num(leg.l, 1)}.` : `There is no real difference: ${num(leg.h, 1)} inches of second-row legroom in the ${leg.hi.model} and ${num(leg.l, 1)} in the ${leg.lo.model}.`]);

  const hp = by((c) => c.hp), torque = by((c) => c.torque);
  if (hp) out.push([`Is the ${a.model} or the ${b.model} more powerful?`, `${hp.gap ? `The ${hp.hi.model} makes ${hp.h} hp and the ${hp.lo.model} ${hp.l}.` : `The ${a.model} and the ${b.model} both make ${hp.h} hp.`}${torque && torque.gap ? ` ${hp.gap && torque.hi !== hp.hi ? `The ${torque.hi.model} has more torque` : `Torque is also higher in the ${torque.hi.model}`}, ${torque.h} lb-ft against ${torque.l}.` : ''}`.replace('Torque is also', hp.gap ? 'Torque is also' : 'Torque is')]);

  const tow = by((c) => c.towing);
  if (tow) out.push([`Which can tow more?`, tow.gap ? `The ${tow.hi.model} line, up to ${num(tow.h)} lb. The ${tow.lo.model} goes up to ${num(tow.l)} lb. Those are the highest ratings each model offers, and the version you buy may be rated lower.` : `They match. The ${a.model} and ${b.model} lines both go up to ${num(tow.h)} lb, and the version you buy may be rated lower.`]);

  const safe = by((c) => c.safety?.overall), ra = recallsOf(a.id), rb = recallsOf(b.id);
  const stars = safe ? (safe.gap ? `NHTSA gives the ${safe.hi.model} ${safe.h} of 5 stars overall and the ${safe.lo.model} ${safe.l}.` : `NHTSA gives the ${a.model} and the ${b.model} ${safe.h} of 5 stars overall.`) : [a, b].filter((c) => c.safety?.overall).map((c) => `NHTSA gives the ${c.model} ${c.safety!.overall} of 5 stars overall and has published no overall rating for the ${(c === a ? b : a).model} we compare.`)[0];
  if (stars) out.push([`Which one is safer?`, `${stars}${ra && rb ? ` NHTSA also lists ${many(ra.length)} for the ${full(a)} and ${many(rb.length)} for the ${full(b)}. A recall is repaired for free and does not make one car worse than the other.` : ''}`]);
  return out;
}
