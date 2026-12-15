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

// The page components render their own English copy, so translation for the emitted HTML happens here:
// every text node of the rendered body goes through the same dictionary the browser uses.
const { registerDictionary, translateStaticText, STATIC_TEXT } = await import(asUrl('src/i18n/static-text.js'));
const { dictionaryFor } = await import(asUrl('src/i18n/translations/registry.js'));

const escapeText = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
// React escapes quotes as &#x27; / &quot;, so numeric entities have to be read back before lookup.
const unescapeText = (value) =>
  String(value)
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));

// A heading is often split across <br /> and <em>, so each fragment is looked up separately. When a
// fragment has no entry the whole heading stays in English: half-translated headings ("Less searching.
// more useful context.") read worse than a clean English line.
const translateHeadingInner = (inner, language) => {
  let complete = true;
  if (/\u0000\d+\u0000/.test(inner)) return null;
  const rebuilt = inner
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (!part || part.startsWith('<')) return part;
      const match = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const core = unescapeText(match[2]);
      if (!core.trim()) return part;
      const out = translateStaticText(language, core.trim());
      // A fragment that is already localized (for example a product family label injected by the
      // page) has no English left and does not make the heading incomplete.
      if (out === core.trim() && /[A-Za-z]{2,}/.test(out)) complete = false;
      return `${match[1]}${escapeText(out)}${match[3]}`;
    })
    .join('');
  return complete ? rebuilt : null;
};

// Translates the visible text of already rendered markup. Script and style bodies are parked in
// placeholders first so code is never rewritten, and each text run keeps its surrounding whitespace.
const translateMarkup = (markup, language) => {
  if (language === DEFAULT_LANGUAGE) return markup;
  const parked = [];
  const protectedMarkup = markup
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (block) => {
      parked.push(block);
      return `\u0000${parked.length - 1}\u0000`;
    })
    .replace(/<(h[1-4])\b([^>]*)>([\s\S]*?)<\/\1>/gi, (whole, tag, attrs, inner) => {
      const translated = translateHeadingInner(inner, language);
      parked.push(translated === null ? whole : `<${tag}${attrs}>${translated}</${tag}>`);
      return `\u0000${parked.length - 1}\u0000`;
    });
  const translated = protectedMarkup
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (!part || part.startsWith('<')) return part;
      const match = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const core = unescapeText(match[2]);
      if (!core.trim()) return part;
      const result = translateStaticText(language, core.trim());
      if (result === core.trim()) return part;
      return `${match[1]}${escapeText(result)}${match[3]}`;
    })
    .join('');
  return translated.replace(/\u0000(\d+)\u0000/g, (_, index) => parked[Number(index)]);
};

const loadLanguage = async (language) => {
  if (language === DEFAULT_LANGUAGE) return;
  const { default: table } = await import(asUrl(`src/i18n/translations/${language}.js`));
  registerDictionary(language, {
    ...STATIC_TEXT[language],
    ...dictionaryFor(language),
    ...(table || {})
  });
};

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
  const localTitle = lang === DEFAULT_LANGUAGE ? meta.title : translateStaticText(lang, meta.title);
  const canonical = canonicalFor(meta.path, lang);
  const image = meta.image || `${SITE_URL}/assets/images/homepage-banner-01.jpg`;
  const alternates = meta.noindex
    ? ''
    : alternatesFor(meta.path)
        .map((item) => `    <link rel="alternate" hreflang="${item.lang}" href="${escapeHtml(item.href)}" />`)
        .join('\n');

  let html = template;
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(localTitle)}</title>`);
  html = replaceTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(meta.description)}" />`);
  html = replaceTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta name="robots"[^>]*>/, `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`);
  html = replaceTag(html, /<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${escapeHtml(localTitle)}" />`);
  html = replaceTag(html, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(meta.description)}" />`);
  html = replaceTag(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${escapeHtml(image)}" />`);
  html = replaceTag(html, /<meta\s+name="twitter:title"[\s\S]*?\/>/, `<meta name="twitter:title" content="${escapeHtml(localTitle)}" />`);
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
  await loadLanguage(lang);
  const paths = lang === DEFAULT_LANGUAGE ? [...STATIC_PATHS, ...productPaths] : STATIC_PATHS;
  for (const urlPath of paths) {
    const full = withLang(lang, urlPath);
    let body = '';
    try {
      body = translateMarkup(render(full), lang);
    } catch (error) {
      console.warn(`render failed for ${full}: ${error.message}`);
    }
    written.push(writePage(full, lang, body));
  }
}

console.log(`prerendered ${written.length} pages (${productsWithImages.length} product URLs in ${DEFAULT_LANGUAGE})`);