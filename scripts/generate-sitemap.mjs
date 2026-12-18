// Generates public/sitemap.xml from the catalog.
// Run after changing products:  node scripts/generate-sitemap.mjs

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { productsWithImages, hydrateCatalog } from '../src/catalog.js';

await hydrateCatalog();
import { productSlugOf, withLang, LANGUAGE_CODES } from '../src/routing.js';

const SITE = 'https://www.sphyd.com';
const today = new Date().toISOString().slice(0, 10);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const { POSTS } = await import('../src/blog.js');
const blogPaths = POSTS.map((post) => `/blog/${post.slug}`);

const staticPages = [
  ['/', '1.0', 'weekly'],
  ['/products', '0.9', 'weekly'],
  ['/blog', '0.8', 'weekly'],
  ['/quote', '0.8', 'monthly'],
  ['/about', '0.6', 'monthly'],
  ['/solutions', '0.6', 'monthly'],
  ['/industries', '0.6', 'monthly'],
  ['/cases', '0.5', 'monthly'],
  ['/certifications', '0.5', 'monthly'],
  ['/contact', '0.5', 'monthly'],
  ['/privacy', '0.2', 'yearly'],
  ['/terms', '0.2', 'yearly']
];

const families = ['Pumps', 'Valves', 'Solenoid Valves', 'Pneumatic Valves', 'Cylinders', 'Process Control Valves', 'Industrial Instruments', 'Turbocharger', 'Motors'];

const seen = new Set();
const productUrls = productsWithImages
  .map((item) => (String(item.model || '').trim()
    ? `/products/detail/${productSlugOf(item)}`
    : (item.key ? `/products/item/${item.key}` : null)))
  .filter((url) => url && (seen.has(url) ? false : seen.add(url)))
  .slice(0, 2000);

const urlEntry = (path, priority, changefreq) =>
  `  <url>\n    <loc>${SITE}${path.replace(/&/g, '&amp;')}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

const entries = [
  ...staticPages.map(([path, priority, changefreq]) => urlEntry(path, priority, changefreq)),
  ...families.map((family) => urlEntry(`/products?family=${encodeURIComponent(family)}`, '0.7', 'weekly')),
  ...blogPaths.map((path) => urlEntry(path, '0.7', 'monthly')),
  ...productUrls.map((path) => urlEntry(path, '0.6', 'monthly')),
  // Every language ships the same page set under a real path prefix, so the localized URLs are listed
  // too — each page already carries its own hreflang cluster in the head.
  ...LANGUAGE_CODES.filter((code) => code !== 'en').flatMap((code) => [
    ...staticPages.map(([path, priority, changefreq]) => urlEntry(withLang(code, path), priority, changefreq)),
    ...blogPaths.map((path) => urlEntry(withLang(code, path), '0.5', 'monthly')),
    ...productUrls.map((path) => urlEntry(withLang(code, path), '0.5', 'monthly'))
  ])
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

writeFileSync(resolve(root, 'public/sitemap.xml'), xml, 'utf8');
console.log(`sitemap.xml written: ${entries.length} urls (${productUrls.length} product pages)`);

