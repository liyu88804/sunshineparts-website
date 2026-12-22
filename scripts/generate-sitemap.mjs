// Generates sitemap files from the catalog.
// Run after changing products:  node scripts/generate-sitemap.mjs
//
// Output (deliberately split, see 2026-12-21 crawl-budget change):
//   public/sitemap.xml       -> sitemap index (this is the file submitted to GSC)
//   public/sitemap-core.xml  -> English: static pages + category hubs + blog + every product page
//   public/sitemap-i18n.xml  -> 15 non-English languages: static pages + blog only
//
// Why: the old single sitemap listed ~11k URLs where ~10k were machine-translated
// product pages. Google crawled a sample, marked them "Crawled - currently not
// indexed" as low value, and left the rest in the discovered queue. Listing only
// the English product set first keeps crawl budget on the pages that can rank.
// The translated product pages stay live and are still reachable from /xx/products.

import { categories, categoryPath } from '../src/buyer-categories.js';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { productsWithImages, hydrateCatalog } from '../src/catalog.js';

await hydrateCatalog();
import { productSlugOf, withLang, ACTIVE_LANGUAGE_CODES } from '../src/routing.js';

const SITE = 'https://www.sphyd.com';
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
  ['/contact', '0.5', 'monthly']
];

// Model pages only: the 250 rows without a model number are noindex (see productMeta in src/seo.js),
// so listing them here would only spend crawl budget on pages Google is told not to index.
const seen = new Set();
const productUrls = productsWithImages
  .filter((item) => String(item.model || '').trim())
  .map((item) => `/products/detail/${productSlugOf(item)}`)
  .filter((url) => url && (seen.has(url) ? false : seen.add(url)))
  .slice(0, 2000);

const urlEntry = (path, priority, changefreq) =>
  `  <url>\n    <loc>${SITE}${path.replace(/&/g, '&amp;')}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

const coreEntries = [
  ...staticPages.map(([path, priority, changefreq]) => urlEntry(path, priority, changefreq)),
  ...categories.map((group) => urlEntry(categoryPath(group), '0.7', 'weekly')),
  urlEntry('/catalog/hydraulic-pump-parts', '0.8', 'weekly'),
  ...blogPaths.map((path) => urlEntry(path, '0.7', 'monthly')),
  ...productUrls.map((path) => urlEntry(path, '0.6', 'monthly'))
];

// Translated pages: hubs + blog only. Product pages are intentionally excluded
// until enough of the English set is indexed.
const i18nEntries = ACTIVE_LANGUAGE_CODES.filter((code) => code !== 'en').flatMap((code) => [
  ...staticPages.map(([path, priority, changefreq]) => urlEntry(withLang(code, path), priority, changefreq)),
  ...blogPaths.filter((_, index) => !POSTS[index].englishOnly).map((path) => urlEntry(withLang(code, path), '0.5', 'monthly'))
]);

const urlset = (entries) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

const lastmod = new Date().toISOString().slice(0, 10);
const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${SITE}/sitemap-core.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n  <sitemap>\n    <loc>${SITE}/sitemap-i18n.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n</sitemapindex>\n`;

writeFileSync(resolve(root, 'public/sitemap-core.xml'), urlset(coreEntries), 'utf8');
writeFileSync(resolve(root, 'public/sitemap-i18n.xml'), urlset(i18nEntries), 'utf8');
writeFileSync(resolve(root, 'public/sitemap.xml'), index, 'utf8');
console.log(`sitemap.xml (index) written`);
console.log(`  sitemap-core.xml: ${coreEntries.length} urls (${productUrls.length} product pages)`);
console.log(`  sitemap-i18n.xml: ${i18nEntries.length} urls (${ACTIVE_LANGUAGE_CODES.length - 1} languages, hubs + blog only)`);
