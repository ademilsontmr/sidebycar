// Tells Bing and the other IndexNow engines which pages changed. Run after a deploy: npm run indexnow
// Sends pages dated today; add "all" to send every page.
const xml = await (await fetch('https://sidebycar.com/sitemap.xml')).text(), today = new Date().toLocaleDateString('sv');
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)].filter(([, , d]) => process.argv[2] === 'all' || d === today).map(([, u]) => u);
if (!urls.length) { console.log('nothing changed today'); process.exit(); }
const key = '7c1f0e5b9a3d4826b4e7d2c85f60a913';
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'sidebycar.com', key, keyLocation: `https://sidebycar.com/${key}.txt`, urlList: urls }) });
console.log(`${urls.length} pages sent, answer ${r.status}`);
