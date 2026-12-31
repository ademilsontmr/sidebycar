// Structured data. It only repeats what the page shows.
import { mpgUnit, name, type Car } from './specs.ts';
const HOME = 'https://sidebycar.com/';
export const ORG = { '@type': 'Organization', '@id': `${HOME}#organization`, name: 'SideByCar', url: HOME, logo: { '@type': 'ImageObject', url: `${HOME}logo.png`, width: 512, height: 512 }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: `${HOME}contact/`, availableLanguage: 'English' } };
export const SITE = { '@type': 'WebSite', '@id': `${HOME}#website`, name: 'SideByCar', url: HOME, inLanguage: 'en-US', publisher: { '@id': ORG['@id'] } };
const carUrl = (c: Car) => `${HOME}cars/${c.id}/`;
export const carRef = (c: Car) => ({ '@type': 'Thing', name: `${c.year} ${name(c)}`, url: carUrl(c) });
export const listSchema = (label: string, urls: [string, string][]) => ({ '@type': 'ItemList', name: label, numberOfItems: urls.length, itemListElement: urls.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: new URL(u, HOME).href })) });
const fuel = { gas: 'Gasoline', hybrid: 'Gasoline', 'plug-in hybrid': 'Gasoline and electricity', electric: 'Electricity' };
const drive: Record<string, string> = { FWD: 'FrontWheelDriveConfiguration', RWD: 'RearWheelDriveConfiguration', AWD: 'AllWheelDriveConfiguration', '4WD': 'FourWheelDriveConfiguration' };
const qty = (value: number, unitCode: string) => ({ '@type': 'QuantitativeValue', value, unitCode });
/** The version we compare. The price is the maker's starting MSRP: nothing is sold here, so no seller or stock is claimed. */
export function carSchema(c: Car, description: string) {
  const inches = (k: 'length' | 'width' | 'height' | 'wheelbase') => (c[k] ? qty(c[k]!, 'INH') : undefined);
  const extra = ([['Horsepower', c.hp, 'hp'], ['EPA combined rating', c.mpgCombined, mpgUnit(c)], ['Electric range', c.evRange, 'mi']] as const).filter(([, v]) => v).map(([n, value, unitText]) => ({ '@type': 'PropertyValue', name: n, value, unitText }));
  return {
    '@type': ['Product', 'Car'], '@id': `${carUrl(c)}#car`, url: carUrl(c), name: `${c.year} ${name(c)} ${c.version}`, description, ...(c.photo && { image: c.photo }),
    brand: { '@type': 'Brand', name: c.make }, model: c.model, vehicleConfiguration: c.version, vehicleModelDate: String(c.year), fuelType: fuel[c.powertrain],
    driveWheelConfiguration: c.drive && drive[c.drive] ? `https://schema.org/${drive[c.drive]}` : undefined, vehicleTransmission: c.transmission ?? undefined,
    vehicleSeatingCapacity: c.seats ?? undefined, depth: inches('length'), width: inches('width'), height: inches('height'), wheelbase: inches('wheelbase'), weight: c.curbWeight ? qty(c.curbWeight, 'LBR') : undefined,
    additionalProperty: extra, mainEntityOfPage: { '@id': `${carUrl(c)}#webpage` },
    offers: { '@type': 'AggregateOffer', lowPrice: c.msrp, priceCurrency: 'USD' },
  };
}
