import { cars, pairs, slug } from '../lib/data.ts';
import dates from '../data/lastmod.json';
const mod = dates as Record<string, { date: string }>;
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/compare/', '/cars/', '/contact/', '/terms/', '/disclaimer/', '/advertising-disclosure/', '/suvs/', '/sedans/', '/trucks/', '/electric/', '/minivans/', '/about/', '/methodology/', '/privacy/', ...pairs.map((p) => `/compare/${slug(p)}/`), ...cars.map((c) => `/cars/${c.id}/`)].map((u) => `<url><loc>https://sidebycar.com${u}</loc>${mod[u] ? `<lastmod>${mod[u].date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
