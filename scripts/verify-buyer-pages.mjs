// Run after npm run build. No network requests or form submissions.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, categoryPath } from '../src/buyer-categories.js';
import { POSTS, postHref } from '../src/blog.js';
import { productsWithImages, hydrateCatalog } from '../src/catalog.js';
import { productPath } from '../src/routing.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const file = route => path.join(dist, route, 'index.html');
const read = route => fs.readFileSync(file(route), 'utf8');
const xml = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const pages = new Set(urls.map(url => new URL(url).pathname));
assert.equal(pages.size, urls.length);
const issues = [];
for (const url of urls) {
  const route = new URL(url).pathname;
  if (!fs.existsSync(file(route))) { issues.push('Missing: ' + route); continue; }
  const html = read(route);
  if (!html.includes('rel="canonical" href="' + url + '"')) issues.push('Canonical: ' + route);
  if (!html.includes('<h1') || html.includes('content="noindex')) issues.push('Empty or excluded: ' + route);
  if (html.includes('https://schema.org/InStock')) issues.push('Stock assertion: ' + route);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(json);
}
console.log(urls.length, 'URLs checked;', issues.length, 'issues', issues.slice(0, 5));
assert.equal(issues.length, 0);
await hydrateCatalog();
const linked = new Set();
for (const group of categories) {
  const route = categoryPath(group);
  assert(pages.has(route), route);
  assert(read('/').includes('href="' + route + '"'), route);
  const html = read(route);
  const rows = productsWithImages.filter(item => item.family === group.family);
  assert(rows.length > 0, route);
  for (const item of rows) {
    const href = productPath(item);
    assert(pages.has(href) && html.includes('href="' + href + '"'), href);
    linked.add(href);
  }
  assert(html.includes('/quote#part=') && html.includes('https://wa.me/'));
}
assert.equal(linked.size, productsWithImages.length);
for (const post of POSTS.filter(p => p.englishOnly)) {
  const route = postHref(post);
  assert(pages.has(route) && read('/blog').includes(route));
  assert(!read(route).includes('hreflang=') && !read('/es/blog').includes(route));
  for (const { href } of post.related) assert(pages.has(href.split('#')[0]), href);
}
assert(fs.readFileSync(path.join(dist, '404.html'), 'utf8').includes('noindex'));
console.log('Verified', categories.length, 'categories,', linked.size, 'product paths and buyer guide links.');
