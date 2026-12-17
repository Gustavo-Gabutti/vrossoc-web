import 'dotenv/config';
import { writeFileSync } from 'node:fs';

const base = (process.env.SITE_URL || 'https://www.vrossoc.com.ar').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);
const pages = [
  { path: '/', priority: '1.0', freq: 'weekly' },
  { path: '/mayorista', priority: '0.8', freq: 'monthly' },
  { path: '/privacidad', priority: '0.3', freq: 'yearly' },
  { path: '/terminos', priority: '0.3', freq: 'yearly' }
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${base}${p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
writeFileSync('sitemap.xml', xml);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nDisallow: /.netlify/\n\nSitemap: ${base}/sitemap.xml\n`);
console.log('✔ sitemap.xml y robots.txt generados');