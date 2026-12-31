import { getCollection, type CollectionEntry } from 'astro:content';
import { byId } from './data.ts';
export type Kind = 'news' | 'guides';
export type Article = CollectionEntry<'news'> | CollectionEntry<'guides'>;
export const KINDS = { news: { name: 'News', one: 'News', schema: 'NewsArticle' }, guides: { name: 'Guides', one: 'Guide', schema: 'Article' } } as const;
/** Newest first. */
export const list = async (k: Kind): Promise<Article[]> => ([...(await getCollection(k))] as Article[]).sort((a, b) => b.data.date.localeCompare(a.data.date) || a.data.order - b.data.order);
export const face = (a: Article) => { const c = byId(a.data.cars[0]); return a.data.photo ? { ...c, photo: a.data.photo.url, photoBox: a.data.photo.box } : c; };
export const path = (a: Article) => `/${a.collection}/${a.id}/`;
export const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const PER_PAGE = 9;
export const pages = (total: number) => Math.max(1, Math.ceil(total / PER_PAGE));
export const pagePath = (k: Kind, n: number) => (n === 1 ? `/${k}/` : `/${k}/page/${n}/`);
/** Page 2 and on. They only exist once there are more than nine articles. */
export const morePages = async (k: Kind) => Array.from({ length: pages((await list(k)).length) - 1 }, (_, i) => ({ params: { n: String(i + 2) }, props: { n: i + 2 } }));
