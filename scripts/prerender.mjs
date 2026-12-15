// Turns the built SPA shell into real HTML files per URL:
//   dist/index.html, dist/products/index.html, dist/products/detail/<slug>/index.html, dist/es/about/index.html ...
// Each file carries its own title/description/canonical/hreflang and prerendered markup,
// so the first paint no longer waits for JavaScript.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const distDir = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const asUrl = (relative) => pathToFileURL(path.join(root, relative)).href;

const { productsWithImages } = await import(asUrl('src/catalog.js'));
const { productSlugOf, withLang, LANGUAGE_CODES, DEFAULT_LANGUAGE } = await import(asUrl('src/routing.js'));
const { resolveMeta, canonicalFor, alternatesFor, SITE_URL } = await import(asUrl('src/seo.js'));
const { render } = await import(pathToFileURL(ssrEntry).href);

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const STATIC_PATHS = [
  '/',
  '/products',
  '/quote',
  '/about',
  '/solutions',
  '/industries',
  '/cases',
  '/certifications',
  '/contact',
  '/privacy',
  '/terms'
];

const productPaths = productsWithImages.map((item) =>
  String(item.model || '').trim() ? `/products/detail/${productSlugOf(item)}` : `/products/item/${productSlugOf(item)}`
);

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function replaceTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `${replacement}\n  </head>`);
}

function buildPage(urlPath, lang, bodyHtml) {
  const meta = resolveMeta(urlPath);
  const canonical = canonicalFor(meta.path, lang);
  const image = meta.image || `${SITE_URL}/assets/images/homepage-banner-01.jpg`;
  const alternates = meta.noindex
    ? ''
    : alternatesFor(meta.path)
        .map((item) => `    <link rel="alternate" hreflang="${item.lang}" href="${escapeHtml(item.href)}" />`)
        .join('\n');

  let html = template;
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = replaceTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(meta.description)}" />`);
  html = replaceTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta name="robots"[^>]*>/, `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`);
  html = replaceTag(html, /<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${escapeHtml(meta.title)}" />`);
  html = replaceTag(html, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(meta.description)}" />`);
  html = replaceTag(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${escapeHtml(image)}" />`);
  html = replaceTag(html, /<meta\s+name="twitter:title"[\s\S]*?\/>/, `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`);
  html = replaceTag(html, /<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`);
  html = replaceTag(html, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${escapeHtml(image)}" />`);
  if (alternates) html = html.replace('</head>', `${alternates}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

function writePage(urlPath, lang, bodyHtml) {
  const html = buildPage(urlPath, lang, bodyHtml);
  if (urlPath === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html);
    return path.join(distDir, 'index.html');
  }
  const clean = urlPath.replace(/^\//, '');
  // Both shapes are written on purpose: hosts differ on whether they resolve /about or /about/.
  const flat = path.join(distDir, `${clean}.html`);
  const nested = path.join(distDir, clean, 'index.html');
  fs.mkdirSync(path.dirname(flat), { recursive: true });
  fs.mkdirSync(path.dirname(nested), { recursive: true });
  fs.writeFileSync(flat, html);
  fs.writeFileSync(nested, html);
  return flat;
}

const written = [];
for (const lang of LANGUAGE_CODES) {
  const paths = lang === DEFAULT_LANGUAGE ? [...STATIC_PATHS, ...productPaths] : STATIC_PATHS;
  for (const urlPath of paths) {
    const full = withLang(lang, urlPath);
    let body = '';
    try {
      body = render(full);
    } catch (error) {
      console.warn(`render failed for ${full}: ${error.message}`);
    }
    written.push(writePage(full, lang, body));
  }
}

console.log(`prerendered ${written.length} pages (${productsWithImages.length} product URLs in ${DEFAULT_LANGUAGE})`);