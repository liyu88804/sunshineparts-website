// Turns the built SPA shell into real HTML files per URL:
//   dist/index.html, dist/products/index.html, dist/products/detail/<slug>/index.html, dist/es/about/index.html ...
// Each file carries its own title/description/canonical/hreflang and prerendered markup,
// so the first paint no longer waits for JavaScript.

import fs from 'node:fs';
import { categories, categoryPath, categoryAt, categoryFor } from '../src/buyer-categories.js';
import { productPath, productForSlug } from '../src/routing.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const distDir = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');
const asUrl = (relative) => pathToFileURL(path.join(root, relative)).href;

const { productsWithImages, hydrateCatalog } = await import(asUrl('src/catalog.js'));
// The imported catalogue arrives on demand in the browser; here it must be complete before the
// product URLs are listed and before any page is rendered.
await hydrateCatalog();
const { productSlugOf, withLang, ACTIVE_LANGUAGE_CODES, DEFAULT_LANGUAGE } = await import(asUrl('src/routing.js'));
const { resolveMeta, canonicalFor, alternatesFor, SITE_URL } = await import(asUrl('src/seo.js'));
const { render } = await import(pathToFileURL(ssrEntry).href);

// The page components render their own English copy, so translation for the emitted HTML happens here:
// every text node of the rendered body goes through the same dictionary the browser uses.
const { registerDictionary, registerTokens, translateStaticText, hasStaticText } = await import(asUrl('src/i18n/static-text.js'));
// The label tables and word lists themselves are server-side data: the browser receives its own
// language through src/i18n/translations/generated/<lang>.js.
const { STATIC_TEXT, TOKEN_TEXT } = await import(asUrl('src/i18n/translations/base-text.js'));
const { splitByRatio, splitHeading } = await import(asUrl('src/i18n/heading-split.js'));
const { clipDescription, pickOpener } = await import(asUrl('src/i18n/description.js'));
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

// A heading is often split across <br /> and <em>, so the sentence entry is matched first and then put
// back onto those two lines. When the sentence has no entry the whole heading stays in English:
// half-translated headings ("Less searching. more useful context.") read worse than a clean English line.
const translateHeadingInner = (inner, language) => {
  let complete = true;
  if (/\u0000\d+\u0000/.test(inner)) return null;
  // A sentence entry can carry a "||" line break so the two-line heading design survives while the
  // wording stays grammatical in the target language.
  const plain = unescapeText(inner.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  if (plain) {
    const covered = hasStaticText(language, plain);
    const sentence = translateStaticText(language, plain);
    // The heading may be split in the source (<br /> before an <em> tail). The sentence entry then has no
    // "||" of its own, so the break is re-created from where the source line broke.
    const breakAt = inner.search(/<br\s*\/?>/i);
    if (covered) {
      const head = breakAt > -1
        ? unescapeText(inner.slice(0, breakAt).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
        : '';
      const ratio = head && head.length < plain.length ? head.length / plain.length : 0.5;
      const [first, second] = splitHeading(sentence, ratio);
      if (first && second) return `${escapeText(first)}<br /><em>${escapeText(second)}</em>`;
      if (first) return escapeText(first);
    }
  }
  const rebuilt = inner
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (!part || part.startsWith('<')) return part;
      const match = part.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const core = unescapeText(match[2]);
      if (!core.trim()) return part;
      const out = translateStaticText(language, core.trim());
      // A fragment is only a problem when the table has no entry for it. An entry that happens to be
      // spelled like the source (French "Application", Dutch "Direct contact") is a real translation.
      if (!hasStaticText(language, core.trim()) && /[A-Za-z]{2,}/.test(out)) complete = false;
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
  // Word-level fallbacks live beside the base labels in translations/base-text.js.
  registerTokens(language, TOKEN_TEXT[language] || {});
};

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// The entry pages are where a slow first paint costs an inquiry, so the built
// stylesheet is inlined there instead of blocking on a second request. Other
// pages keep the shared, cacheable stylesheet.
const criticalCssFile = fs
  .readdirSync(path.join(distDir, 'assets'))
  .find((name) => /^index-.*\.css$/.test(name));
const criticalCss = criticalCssFile ? fs.readFileSync(path.join(distDir, 'assets', criticalCssFile), 'utf8') : '';

const STATIC_PATHS = [
  '/',
  '/products',
  '/blog',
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

const { POSTS } = await import(asUrl('src/blog.js'));
const blogPaths = POSTS.map((post) => `/blog/${post.slug}`);

// Slug → record, so the structured data describes the same product the page shows.
const productBySlug = new Map();
for (const item of productsWithImages) {
  productBySlug.set(productSlugOf(item), item);
  for (const variant of item.variants || []) {
    const slug = productSlugOf(variant);
    if (!productBySlug.has(slug)) productBySlug.set(slug, { ...item, ...variant, image: item.image, family: item.family });
  }
}

const absoluteImage = (value) => (value ? `${SITE_URL}${String(value).startsWith('/') ? '' : '/'}${value}` : undefined);

const PAGE_LABELS = {
  '/products': 'Product catalog',
  '/blog': 'Buyer notes',
  '/quote': 'Request a quotation',
  '/about': 'About SUNSHINE PARTS',
  '/solutions': 'Application solutions',
  '/industries': 'Industries',
  '/cases': 'Sourcing cases',
  '/certifications': 'Quality & documentation',
  '/contact': 'Contact',
  '/privacy': 'Privacy policy',
  '/terms': 'Terms of use'
};

// FAQ blocks are already visible on the page, so the questions are read back from the rendered body
// rather than duplicated here, where the two copies would drift apart.
function faqsFromBody(bodyHtml) {
  const items = [];
  const pattern = /<details[^>]*>[\s\S]{0,120}?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]{0,60}?<p[^>]*>([\s\S]*?)<\/p>/g;
  let match = pattern.exec(bodyHtml);
  while (match && items.length < 10) {
    const question = unescapeText(match[1].replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
    const answer = unescapeText(match[2].replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (question && answer) items.push({ question, answer });
    match = pattern.exec(bodyHtml);
  }
  return items;
}

function structuredDataFor(meta, lang, bodyHtml, canonical, description) {
  const graph = [];
  const href = (path) => `${SITE_URL}${withLang(lang, path)}`;
  const crumbs = [{ name: 'Home', url: href('/') }];

  if (meta.path !== '/' && meta.path.startsWith('/blog/')) {
    crumbs.push({ name: 'Buyer notes', url: href('/blog') });
    crumbs.push({ name: meta.title.replace(/\s*\|.*$/, ''), url: canonical });
    const post = POSTS.find((entry) => `/blog/${entry.slug}` === meta.path);
    if (post) {
      graph.push({
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.date,
        mainEntityOfPage: canonical,
        image: [absoluteImage('/assets/images/homepage-banner-01.jpg')],
        author: { '@type': 'Organization', name: 'SUNSHINE PARTS', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'Sunshinepower (Wuxi) Co., Ltd.', url: SITE_URL }
      });
    }
  } else if (categoryAt(meta.path)) {
    const group = categoryAt(meta.path);
    const rows = productsWithImages.filter(item => item.family === group.family);
    crumbs.push({ name: 'Product catalog', url: href('/products') }, { name: group.title, url: canonical });
    graph.push({
      '@type': 'CollectionPage', name: group.title, url: canonical, description,
      mainEntity: { '@type': 'ItemList', numberOfItems: rows.length,
        itemListElement: rows.map((item, index) => ({
          '@type': 'ListItem', position: index + 1, name: item.model || item.name, url: href(productPath(item))
        }))
      }
    });
  } else if (meta.path !== '/' && !meta.path.startsWith('/products/')) {
    crumbs.push({ name: PAGE_LABELS[meta.path] || 'Catalog', url: href(meta.path) });
  }

  const isProduct = meta.path.startsWith('/products/detail/') || meta.path.startsWith('/products/item/');
  let product = null;
  if (isProduct) {
    const rawSlug = meta.path.replace('/products/detail/', '').replace('/products/item/', '');
    product = productBySlug.get(rawSlug) || productBySlug.get(decodeURIComponent(rawSlug)) || null;
    if (product) {
      const family = product.family;
      if (family) {
        const group = categoryFor(family);
        const familyCrumb = lang === DEFAULT_LANGUAGE && group
          ? { name: group.title, url: href(categoryPath(group)) }
          : { name: 'Product catalog', url: href('/products') };
        crumbs.splice(1, 0, familyCrumb);
      }
      const model = String(product.model || '').trim();
      crumbs.push({ name: model || product.name, url: canonical });
    }
  }

  if (crumbs.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url
      }))
    });
  }

  if (product) {
    const model = String(product.model || '').trim();
    const images = [...new Set([product.image, ...(product.gallery || [])].filter(Boolean))].map(absoluteImage).slice(0, 4);
    const properties = [
      model && { '@type': 'PropertyValue', name: 'Model', value: model },
      product.family && { '@type': 'PropertyValue', name: 'Product family', value: product.family },
      product.fit && { '@type': 'PropertyValue', name: 'Application', value: product.fit },
      product.moq && { '@type': 'PropertyValue', name: 'Minimum order quantity', value: String(product.moq) }
    ].filter(Boolean);

    // Product snippets are only valid with offers, review or aggregateRating.
    // The catalog already carries the listed FOB range, so it is reused verbatim:
    // a single value becomes an Offer, a range becomes an AggregateOffer.
    const byRequest = /valve/i.test(product.family) && (/\bASCO\b/i.test(product.brand || '') || /^ASCO\b/i.test(product.model || ''));
    const candidate = byRequest || meta.noindex || !product.price ? null : parsePriceRange(product.price);
    const priceRange = candidate && Number.isFinite(candidate.low) && Number.isFinite(candidate.high) &&
      candidate.low > 0 && candidate.high >= candidate.low ? candidate : null;
    const offers = priceRange ? (priceRange.low === priceRange.high
      ? {
          '@type': 'Offer',
          price: priceRange.low,
          priceCurrency: 'USD',
          url: canonical,
          seller: { '@type': 'Organization', name: 'SUNSHINE PARTS' }
        }
      : {
          '@type': 'AggregateOffer',
          lowPrice: priceRange.low,
          highPrice: priceRange.high,
          priceCurrency: 'USD',
          offerCount: 1,
          url: canonical,
          seller: { '@type': 'Organization', name: 'SUNSHINE PARTS' }
        }) : undefined;

    if (offers) {
      graph.push({
        '@type': 'Product',
        '@id': `${canonical}#product`,
        name: model ? `${model} ${product.name}` : product.name,
        sku: model || product.key,
        mpn: model || undefined,
        category: product.family,
        description,
        image: images.length ? images : undefined,
        url: canonical,
        brand: { '@type': 'Brand', name: product.brand || 'SUNSHINE PARTS' },
        offers,
        additionalProperty: properties.length ? properties : undefined
      });
    }
  }

  const faqs = meta.noindex ? [] : faqsFromBody(bodyHtml);
  if (faqs.length >= 2) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
      }))
    });
  }

  return graph;
}

// "FOB Price: US $3.55-5.85 / Piece" -> { low: 3.55, high: 5.85 }
// Only the part before the unit separator is read, so quantities after the slash
// cannot leak into the price.
const parsePriceRange = (value) => {
  const text = String(value || '');
  if (!/\$|USD/i.test(text)) return null;
  const head = text.split('/')[0];
  const numbers = (head.match(/\d[\d,]*(?:\.\d+)?/g) || [])
    .map((raw) => Number(raw.replace(/,/g, '')))
    .filter((number) => Number.isFinite(number) && number > 0);
  if (!numbers.length) return null;
  return { low: Math.min(...numbers), high: Math.max(...numbers) };
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function replaceTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `${replacement}\n  </head>`);
}

// The imported catalog is its own chunk; catalogue pages hint it so it downloads in parallel.
const catalogChunk = fs.existsSync(path.join(distDir, 'assets'))
  ? fs.readdirSync(path.join(distDir, 'assets')).find((file) => /^catalog-data-.*\.js$/.test(file))
  : undefined;
const catalogPreload = catalogChunk ? `    <link rel="modulepreload" crossorigin href="/assets/${catalogChunk}" />` : '';

// Mirror of the browser helper: the search snippet for a translated page is its own opening
// paragraph, which by this point already carries the target language.
function bodyOpener(bodyHtml, lang) {
  const headingEnd = bodyHtml.indexOf('</h1>');
  if (headingEnd === -1) return '';
  const rest = bodyHtml.slice(headingEnd, headingEnd + 12000);
  const texts = [];
  const pattern = /<p[^>]*>([\s\S]*?)<\/p>/g;
  let match = pattern.exec(rest);
  while (match && texts.length < 12) {
    texts.push(unescapeText(match[1].replace(/<[^>]*>/g, ' ')));
    match = pattern.exec(rest);
  }
  return pickOpener(texts, lang);
}

function buildPage(urlPath, lang, bodyHtml) {
  const meta = resolveMeta(urlPath);
  const localTitle = lang === DEFAULT_LANGUAGE ? meta.title : translateStaticText(lang, meta.title);
  const localDescription =
    lang === DEFAULT_LANGUAGE ? meta.description : clipDescription(bodyOpener(bodyHtml, lang)) || meta.description;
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
  html = replaceTag(html, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(localDescription)}" />`);
  html = replaceTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta name="robots"[^>]*>/, `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`);
  html = replaceTag(html, /<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${escapeHtml(localTitle)}" />`);
  html = replaceTag(html, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(localDescription)}" />`);
  html = replaceTag(html, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  html = replaceTag(html, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${escapeHtml(image)}" />`);
  html = replaceTag(html, /<meta\s+name="twitter:title"[\s\S]*?\/>/, `<meta name="twitter:title" content="${escapeHtml(localTitle)}" />`);
  html = replaceTag(html, /<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${escapeHtml(localDescription)}" />`);
  html = replaceTag(html, /<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${escapeHtml(image)}" />`);
  if (alternates) html = html.replace('</head>', `${alternates}\n  </head>`);
  const entryPage = meta.path === '/' || /^\/catalog\/[^/]+$/.test(meta.path);
  if (criticalCss && entryPage && /<link rel="stylesheet"[^>]*>/.test(html)) {
    // Inline the whole stylesheet: one request fewer before first paint, and the
    // document still renders identically with JavaScript disabled.
    html = html.replace(/<link rel="stylesheet"[^>]*>/, `<style>${criticalCss}</style>`);
  }
  // Catalogue pages need the model data before they hydrate, so let the browser fetch that chunk
  // alongside the main bundle instead of waiting to discover the dynamic import.
  if (catalogPreload && (meta.path === '/' || meta.path === '' || meta.path.startsWith('/products') || categoryAt(meta.path))) {
    html = html.replace('</head>', `${catalogPreload}\n  </head>`);
  }
  const graph = structuredDataFor(meta, lang, bodyHtml, canonical, localDescription);
  if (graph.length) {
    // `</` is escaped so a product name can never close the script element early.
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/<\//g, '<\\/');
    html = html.replace('</head>', `    <script type="application/ld+json">${json}</script>\n  </head>`);
  }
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

// Preserve old variant bookmarks after removing the catch-all product rewrite.
// Only real catalog variants receive a redirect. Unknown references fall through to 404.
const aliases = new Map();
for (const group of productsWithImages) {
  for (const variant of group.variants || []) {
    const slug = productSlugOf(variant);
    const target = slug && productForSlug(productsWithImages, slug);
    if (target && variant.model && productPath(variant) !== productPath(target)) {
      aliases.set(productPath(variant), productPath(target));
    }
  }
}
function writeAliases(lang) {
  for (const [source, target] of aliases) {
    const directory = path.join(distDir, withLang(lang, source));
    const destination = escapeHtml(withLang(lang, target));
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'index.html'),
      `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Product reference | SUNSHINE PARTS</title>` +
      `<link rel="canonical" href="${SITE_URL}${destination}"><meta http-equiv="refresh" content="0;url=${destination}">` +
      `</head><body><a href="${destination}">View product</a></body></html>`);
  }
}

const written = [];
for (const lang of ACTIVE_LANGUAGE_CODES) {
  await loadLanguage(lang);
  writeAliases(lang);
  // Product pages are rendered in every language: a localized catalog that only exists after JavaScript
  // runs is invisible to search, and the alternates in each page's head already point at all of them.
  const paths = [...STATIC_PATHS, ...(lang === DEFAULT_LANGUAGE ? [...categories.map(categoryPath), '/catalog/hydraulic-pump-parts'] : []),
    ...blogPaths.filter((_, index) => lang === DEFAULT_LANGUAGE || !POSTS[index].englishOnly), ...productPaths];
  for (const urlPath of paths) {
    const full = withLang(lang, urlPath);
    let body = '';
    try {
      body = translateMarkup(await render(full), lang);
    } catch (error) {
      throw new Error(`render failed for ${full}: ${error.message}`);
    }
    written.push(writePage(full, lang, body));
  }
}

// A short model list would silently ship a site with missing product pages, so fail loudly instead.
if (productsWithImages.length < 600) {
  console.error(`catalog incomplete: only ${productsWithImages.length} products`);
  process.exit(1);
}

// A real 404 document: the host serves this file with a 404 status, so an unknown address stops
// looking like a copy of the home page to crawlers.
const notFoundBody = translateMarkup(await render('/this-page-does-not-exist'), DEFAULT_LANGUAGE);
const notFoundHtml = buildPage('/this-page-does-not-exist', DEFAULT_LANGUAGE, notFoundBody)
  .replace(/<link rel="canonical"[^>]*>/, '')
  .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, follow" />');
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml);

console.log(`prerendered ${written.length} pages (${productsWithImages.length} product URLs in ${DEFAULT_LANGUAGE})`);



// ASCO buying guides are static documents. Their links use full navigation,
// including the existing /quote#part= handoff to the interactive RFQ form.
function writeAscoGuides() {
  const en = '/asco-solenoid-valves';
  const ru = '/elektromagnitnye-klapany-asco';
  const red = '/asco-redhat-solenoid-valves';
  const link = (slug) => SITE_URL + slug;
  const e = escapeHtml;
  const rows = productsWithImages.filter(p =>
    p.model && /valve/i.test(p.family) && (/\bASCO\b/i.test(p.brand || '') || /^ASCO\b/i.test(p.model))
  );
  const byPath = new Map(rows.map(p => [productPath(p),p]));
  const models = Array.from(byPath.values()).sort((a,b) =>
    String(a.model).localeCompare(String(b.model),'en',{numeric:true}));
  const rfq = (part, russian = false) => '/quote#' + (russian ? 'lang=ru&' : '') + 'part=' + encodeURIComponent(part);
  const alt = [['en',en],['ru',ru],['x-default',en]].map(([lang,url]) =>
    '<link rel="alternate" hreflang="'+lang+'" href="'+link(url)+'">').join('\n');
  const guides = [
    {
      path:'/asco-3-way-solenoid-valves', name:'ASCO 3-Way Solenoid Valves', label:'3-way valves',
      title:'ASCO 3-Way Solenoid Valves | Selection & Quotes',
      intro:'Choosing a 3-way valve? Compare general service and actuator applications, then send the port diagram and coil rating for a match.',
      heading:'Which 3-way valve fits your application?', code:'ASCO 3-way valve',
      match:p=>/^(?:ASCO)?[A-Z]*8320/.test(p),
      cards:[
        ['Three ports, two positions','A 3/2 valve switches between two flow paths. Send a photo of the symbol showing the supply, outlet and exhaust. Include the flow path required with the coil off.'],
        ['General service','If the body is marked 320 or 8320, start with the 8320 guide. Tell us the fluid, operating pressure and port thread. The valve function must match the application.'],
        ['Actuator control','If the valve mounts directly to a pneumatic actuator, compare the 551 series. Include the actuator type and a photo of the mounting face. A 5/2 valve is not a direct 3/2 replacement.']
      ]
    },
    {
      path:'/asco-8210-series', name:'ASCO 8210 Series 2-Way Solenoid Valves', label:'8210 · 2-way',
      title:'ASCO 8210 Solenoid Valves | 210 Series Quotes',
      intro:'Request a quote for a Series 210 (8210) valve for on/off flow control. Include the complete catalog number, medium and line size.',
      heading:'What to check on an 8210 valve', code:'ASCO 8210',
      match:p=>/^(?:ASCO)?[A-Z]*8210/.test(p),
      cards:[
        ['Body and connection','Copy all letters before and after 8210. Include the port size and thread standard, such as NPT or G. A nominal pipe size alone does not identify the valve.'],
        ['Operating conditions','Specify the fluid, temperature and minimum and maximum differential pressure. Let us know if the pressure can equalize across the valve.'],
        ['Normal position','Tell us whether the valve should be normally open or normally closed. Include a separate photo of the coil showing voltage, AC or DC, and frequency for AC.']
      ]
    },
    {
      path:'/asco-8320-series', name:'ASCO 8320 Series 3-Way Solenoid Valves', label:'8320 · 3-way',
      title:'ASCO 8320 Solenoid Valves | 320 Series Quotes',
      intro:'Identify a Series 320 (8320) replacement by the complete valve code, flow function and coil label. Send the quantity and destination for a quote.',
      heading:'Match an existing 8320 valve', code:'ASCO 8320',
      match:p=>/^(?:ASCO)?[A-Z]*8320/.test(p),
      cards:[
        ['Flow diagram','Send the diagram on the valve body and the catalog suffix. Include any normally open, normally closed or universal marking.'],
        ['Medium and pressure','Specify the medium at each port, pressure range, thread and required flow. For a replacement, include the original equipment reference if available.'],
        ['Valve or coil','For a coil request, provide both coil and valve codes. For a complete valve, add the electrical rating, connection type and any enclosure requirements.']
      ]
    },
    {
      path:'/asco-551-series', name:'ASCO 551 Series Pneumatic Solenoid Valves', label:'551 · actuator valves',
      title:'ASCO 551 Solenoid Valves | Actuator Valve Quotes',
      intro:'Find a 551 actuator valve by reference or mounting arrangement. Use the complete nameplate code to request pricing for your configuration.',
      heading:'Compare 551 actuator valve configurations', code:'ASCO 551',
      match:p=>/^(?:ASCO)?[A-Z]*551[A-Z0-9]/.test(p),
      cards:[
        ['Actuator and function','Identify the actuator as single acting or double acting. Send the 3/2 or 5/2 marking and a photo of the pneumatic symbol.'],
        ['Mounting interface','Show the port face and mounting holes. Tell us if you need a NAMUR interface or a threaded connection and whether an adapter is fitted.'],
        ['Complete assembly','Include any prefix, suffix and coil rating. Specify whether the request includes a connector, manual override or other accessories.']
      ]
    }
  ];
  const pages = [
    [en, 'ASCO Solenoid Valves | Models & Quotes | SUNSHINE PARTS',
      'ASCO Solenoid Valves',
      'Find an ASCO valve by model number or send a nameplate photo. Request pricing and availability for your quantity and destination.'],
    [red, 'ASCO RedHat Solenoid Valves | Request a Quote | SUNSHINE PARTS',
      'ASCO RedHat Solenoid Valves',
      'Identify your ASCO RedHat valve by its full catalog number, coil voltage and port size. Ask for a quote on a valve, coil or repair kit.'],
    [ru, 'Электромагнитные клапаны ASCO — подбор и цены | SUNSHINE PARTS',
      'Электромагнитные клапаны ASCO',
      'Подбор клапанов ASCO по артикулу или фото шильдика. Укажите количество и город доставки, чтобы запросить цену и срок поставки.']
  ];
  for (const g of guides) pages.push([g.path,g.title+' | SUNSHINE PARTS',g.name,g.intro]);
  const css = `
*{box-sizing:border-box}body{margin:0;font:16px/1.55 Arial,sans-serif;color:#18232b;background:#f5f6f7}
header,footer{background:white}header{border-top:5px solid #ff801b}
.wrap{width:min(1120px,92%);margin:auto}nav,.links,.actions,.logo{display:flex;align-items:center;flex-wrap:wrap;gap:14px 23px}
nav{justify-content:space-between;padding:18px 0}.logo{gap:6px;color:#121920;font-size:19px;font-weight:900;letter-spacing:-.6px}
.logo b{color:#d35500}.logo img{width:40px;height:auto}a{color:inherit;text-underline-offset:4px}a:hover{text-decoration:underline}
.logo,.btn{text-decoration:none}.hero{background:#14232c;color:white;padding:clamp(28px,5vw,65px) 0}
.grid{display:grid;grid-template-columns:1.25fr 1fr;gap:5%;align-items:center}
h1,h2,h3,p{margin:0 0 14px}h1{font-size:clamp(33px,4.2vw,57px);line-height:1.08;letter-spacing:-.035em;overflow-wrap:anywhere}
h2{font-size:clamp(23px,3vw,32px);line-height:1.2;letter-spacing:-.025em}
.hero p{color:#d4dfe5;font-size:18px;max-width:55ch}.eyebrow{color:#ffa458;letter-spacing:2px;font:bold 12px/1.6 Arial;margin-bottom:18px}
aside,article{background:white;color:#16232b;border:1px solid #d9e0e5;padding:24px;border-radius:9px;min-width:0}
label{display:block;font-weight:bold;margin-bottom:6px}input{width:100%;padding:13px;font:inherit;border:1px solid #86959d;border-radius:4px}
small{display:block;color:#465966;margin-top:12px}.actions{margin-top:16px;gap:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 17px;background:#ff8726;color:#10171b;border-radius:4px;font:bold 15px Arial;border:none;cursor:pointer;text-align:center}
.btn:hover{background:#ffa65b}.secondary{background:#edf1f3}.section{padding:34px 0}.cards{display:grid;gap:16px;grid-template-columns:repeat(3,1fr)}
article p{color:#465966}article h3{font-size:19px;overflow-wrap:anywhere}article img{width:100%;height:150px;object-fit:contain;margin-bottom:10px}
.links{font-size:15px}.hero .links{margin-top:22px}.section+.section{border-top:1px solid #d5dde1}
footer{padding:24px 0}.number{color:#a34200;font:bold 13px monospace;margin-bottom:10px}
@media(max-width:800px){.grid,.cards{grid-template-columns:1fr;gap:16px}.hero p{font-size:16px}.links{gap:10px 16px}.hero{padding:30px 0}aside,article{padding:18px}}
`;
  // Link each purchasing task to the matching language and RFQ workflow.
  const volumePages = ['/asco-solenoid-valves-bulk-quote','/klapany-asco-optom'];
  const meterPages = ['/rosemount-8750w-data-sheet','/rashodomer-rosemount-8750w'];
  const dataSheet = 'https://www.emerson.com/is/content/emerson/en/measurement-instrumentation/technical/products/flow-magnetic/documents/doc-rosemount-8750w-00813-0300-4750.pdf';
  const alternates = pair => [['en',pair[0]],['ru',pair[1]],['x-default',pair[0]]]
    .map(([locale,p]) => '<link rel="alternate" hreflang="'+locale+'" href="'+link(p)+'">').join('\n');
  const motors = ['/abb-flameproof-motors','/vzryvozashchishchennye-elektrodvigateli-abb'];
  const abbImage = 'https://resources.news.e.abb.com/images/2019/6/12/0/Press_release_image_JP132.jpg';
  const abbStory = 'https://new.abb.com/news/detail/25261/abbs-new-smaller-flameproof-motors-offer-safety-and-reliability';
  const abbGuide = 'https://library.e.abb.com/public/9b2f963491d447cbb792b402ade44f86/9AKK107668%20EN%2003-2024%20IEC%20LVM%20Line%20card_A4.pdf#page=3';
  for (const [idx,slug] of motors.entries()) {
    const rus = idx === 1;
    const lang = rus ? 'ru' : 'en';
    const t = (en,ru) => rus ? ru : en;
    const title = t('ABB M3JP & M3KP Three-Phase Flameproof Motors | SUNSHINE PARTS','Взрывозащищённые электродвигатели ABB M3JP и M3KP | SUNSHINE PARTS');
    const heading = t('ABB three-phase flameproof motors','Трёхфазные взрывозащищённые электродвигатели ABB');
    const category = t('Electric motors','Электродвигатели');
    const description = t('Request a project quote for ABB M3JP or M3KP flameproof motors. Compare terminal boxes and send a motor list or nameplate for OEM orders and plant replacements.','Подбор трёхфазных двигателей ABB M3JP и M3KP по коду или шильдику. Запросите коммерческое предложение по спецификации для проекта, серийной закупки или ремонта.');
    const intro = t('ABB M3JP and M3KP are low-voltage, three-phase induction motors with flameproof enclosures. For a replacement, start with the full order code. For a project, send one line per motor tag.','ABB M3JP и M3KP — низковольтные трёхфазные асинхронные двигатели с взрывонепроницаемой оболочкой. Для замены укажите полный код заказа. Для проекта пришлите перечень двигателей с позиционными номерами.');
    const common = t('ABB three-phase flameproof motor','ABB трёхфазный взрывозащищённый электродвигатель');
    const quote = (buyer,part=common) => '/quote#'+(rus?'lang=ru&':'')+'buyer='+buyer+'&part='+encodeURIComponent(part);
    const cards = [
      ['M3JP','Ex db',t('Flameproof enclosure with a flameproof terminal box. Record the complete Ex marking, including the gas group and temperature class.','Взрывонепроницаемая оболочка и коробка выводов во взрывонепроницаемом исполнении. Перепишите полную маркировку Ex, группу газа и температурный класс.'),'3GJP311220-ADK',110],
      ['M3KP','Ex db eb',t('Flameproof motor enclosure with an increased-safety terminal box. Include the terminal box position and cable entry details in a replacement request.','Взрывонепроницаемая оболочка двигателя и коробка выводов с повышенной защитой вида «е». Для замены укажите положение коробки и параметры кабельных вводов.'),'3GKP311240-ADL',160]
    ].map(([model,ex,text,code,power])=>({model,ex,text,code,power,url:'https://www.abb.com/global/en/products/'+code.toLowerCase()+'/'+code.toLowerCase()}));
    const fields = [
      [t('Nameplate','Шильдик'),t('ABB type, complete product code with suffix, quantity and equipment tag. For mixed orders, keep each code on a separate line.','Тип ABB, полный код изделия с суффиксом, количество и номер позиции. Для каждого кода используйте отдельную строку.')],
      [t('Supply and load','Питание и нагрузка'),t('Rated power in kW or hp, voltage, frequency, speed or pole count, duty and drive type. Note any variable-frequency drive.','Мощность в кВт, напряжение, частота, обороты или число полюсов, режим работы и наличие частотного преобразователя.')],
      [t('Mechanical fit','Установочные размеры'),t('IEC frame, mounting code, shaft and flange dimensions, terminal box position and the driven equipment, such as a pump, fan or compressor.','Габарит IEC, монтажное исполнение, размеры вала и фланца, положение коробки выводов и тип привода, например насос, вентилятор или компрессор.')],
      [t('Hazardous area','Взрывоопасная зона'),t('Provide the site classification, required Ex marking, gas group, temperature class, ambient range and the approvals specified by the project.','Укажите классификацию зоны, требуемую маркировку Ex, подгруппу газа, температурный класс, температуру окружающей среды и требования к сертификации.')],
      [t('Commercial requirements','Условия поставки'),t('Ship-to city and country, quantities per release, required dates, tender deadline and documents to include with the quotation.','Город и страна доставки, объём каждой партии, график поставок, срок подачи предложения и перечень необходимых документов.')]
    ];
    const faq = [
      [t('Can I use the same kW rating to select a replacement?','Достаточно ли совпадения мощности для замены?'),t('No. Two motors of the same power may have different speeds, mounting dimensions and explosion protection. Send the motor and Ex plates and the original drawing if available. Your site engineer should verify the proposed configuration before use.','Нет. При одинаковой мощности могут различаться обороты, присоединительные размеры и взрывозащита. Пришлите данные обеих табличек и чертёж, если он есть. Выбор исполнения должен подтвердить ответственный инженер объекта.')],
      [t('Can I specify an ABB explosion-proof motor for a US or Canadian project?','Что проверить перед закупкой взрывозащищённого электродвигателя ABB?'),t('The series name alone cannot establish approval. For US and Canadian projects, include the specified Class/Division or Zone and required listing. If ATEX, IECEx or EAC Ex documentation is required, identify it in the RFQ. Verify the certificate scope and marking for the exact ordered motor.','Серия сама по себе не подтверждает допуск. Укажите требуемую маркировку, зону и документы, например EAC Ex, ATEX или IECEx. Проверьте применимость сертификата к конкретному коду заказа и условиям объекта.')],
      [t('How do I request a quote for multiple motors?','Как купить двигатели ABB M3JP и M3KP оптом по спецификации?'),t('Paste your spreadsheet rows in the project form. Include a tag, full code and quantity per line. For recurring orders, separate the first batch from the annual estimate and note whether substitutions are allowed.','Скопируйте строки из Excel в форму заявки. Укажите позицию, код и количество для каждой строки. Для регулярных поставок разделите первую партию и годовую потребность. Уточните, допускаются ли аналоги.')]
    ];
    const paths = [
      ['epc',t('EPC and tender RFQ','Тендер или проект EPC'),t('Send the motor schedule, document requirements and bid deadline.','Пришлите спецификацию, требования к документам и срок подачи заявки.')],
      ['mro',t('Plant replacement','Замена на предприятии'),t('Attach a clear nameplate photo and specify the planned shutdown date.','Приложите фото шильдика и укажите дату плановой остановки.')],
      ['oem',t('OEM production','Серийные поставки'),t('List the quantity per machine, first release and annual volume.','Укажите количество на единицу оборудования, первую партию и объём на год.')],
      ['distributor',t('Distributor orders','Оптовая закупка'),t('Group quantities by complete ABB code and delivery location.','Сгруппируйте объёмы по полным кодам ABB и адресам поставки.')]
    ];
    const canonical = link(slug);
    const csv = '/abb-motor-rfq-'+lang+'.csv';
    fs.writeFileSync(path.join(distDir,csv.slice(1)), '\uFEFF'+t('Tag,ABB type,Order code,Quantity,kW,Voltage,Hz,RPM,Frame,Mounting,Ex marking,Site approvals,Destination,Required date,Notes','Позиция,Тип ABB,Код заказа,Количество,кВт,В,Гц,об/мин,Габарит,Монтаж,Маркировка Ex,Сертификаты,Место поставки,Дата,Примечания')+'\r\n');
    const schema = {'@context':'https://schema.org','@graph':[
      {'@type':'WebPage','@id':canonical+'#page',url:canonical,inLanguage:lang,name:title,description,mainEntity:{'@id':canonical+'#group'},citation:[abbGuide,abbStory,...cards.map(c=>c.url)]},
      {'@type':'ProductGroup','@id':canonical+'#group',name:heading,description:intro,brand:{'@type':'Brand',name:'ABB'},category,image:abbImage,url:canonical,productGroupID:'ABB-M3JP-M3KP',variesBy:'https://schema.org/model',hasVariant:cards.map(c=>({'@type':'Product',name:'ABB '+c.model+' '+c.ex,model:c.model,description:c.text,brand:{'@type':'Brand',name:'ABB'},url:canonical+'#'+c.model}))},
      {'@type':'BreadcrumbList',itemListElement:[['SUNSHINE PARTS','/'],[category,'/products?family=Electric%20Motors'],[heading,slug]].map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:link(p)}))},
      {'@type':'FAQPage',inLanguage:lang,mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
    ]};
    const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}"><link rel="canonical" href="${canonical}">${alternates(motors)}
<meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${abbImage}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<style>${css}
body{overflow-wrap:anywhere}.grid>*{min-width:0}.hero h1{font-size:clamp(32px,4vw,52px)}.hero .eyebrow{text-transform:uppercase}
figure{margin:0;border-radius:10px;overflow:hidden;background:#eee;color:#19323d}figure img{width:100%;height:clamp(210px,25vw,320px);object-fit:cover;display:block}figcaption{background:#fff;padding:14px 20px;font-size:14px}
.duo,.route{display:grid;gap:18px;grid-template-columns:repeat(2,minmax(0,1fr))}.route{grid-template-columns:repeat(4,minmax(0,1fr))}.route article,.duo article{display:flex;flex-direction:column}.route a,.duo .actions{margin-top:auto}.duo h3{font-size:26px}.duo h3 span{font:700 16px monospace;color:#944300;background:#fff1e2;border-radius:4px;padding:5px 9px;display:inline-block}.duo p{margin-bottom:18px}
dl{margin:20px 0}dl div{display:grid;gap:16px;grid-template-columns:1fr 3fr;border-top:1px solid #c9d4db;padding:16px 0}dt{font-weight:bold}dd{margin:0}
details{border-top:1px solid #c9d4db;padding:15px 0}summary{font-weight:bold;cursor:pointer}details p{max-width:85ch;margin:12px 0 0}.route a{font-weight:bold}.ref{font-size:14px}.section .links{margin-top:18px}
@media(max-width:950px){.route{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:680px){.duo,.route,dl div{grid-template-columns:1fr;gap:8px}.actions .btn{width:100%}nav .links{font-size:14px}.section{padding:24px 0}figure img{height:205px}}
</style></head><body>
<header><nav class="wrap"><a class="logo" href="/"><img width="40" height="29" src="/assets/images/sunshine-parts-mark.webp" alt=""><b>SUNSHINE</b> PARTS</a>
<div class="links"><a href="/products?family=Electric%20Motors">${category}</a><a href="#requirements">${t('RFQ checklist','Данные для заявки')}</a><a href="${motors[1-idx]}" lang="${rus?'en':'ru'}">${t('Русский','English')}</a></div></nav></header>
<main><section class="hero"><div class="wrap grid"><div><div class="eyebrow">${t('Electric motors','Электродвигатели')} / M3JP · M3KP</div>
<h1>${heading}</h1><p>${intro}</p><div class="actions"><a class="btn" href="${e(quote('epc'))}">${t('Request a project quote','Запросить КП на партию')} →</a><a class="btn secondary" href="${e(quote('mro'))}">${t('Send a nameplate photo','Отправить фото шильдика')}</a></div></div>
<figure><img width="800" height="300" referrerpolicy="no-referrer" fetchpriority="high" src="${abbImage}" alt="${t('ABB M3JP three-phase flameproof motor, IEC frame 132','Трёхфазный взрывозащищённый двигатель ABB M3JP, габарит 132')}"><figcaption>ABB M3JP · IEC 132 &nbsp; <a href="${abbStory}" target="_blank" rel="noopener">${t('Reference photo from ABB','Фото для справки, источник ABB')} ↗</a></figcaption></figure></div></section>
<section class="section wrap"><h2>${t('ABB M3JP vs M3KP','Чем отличаются ABB M3JP и M3KP?')}</h2>
<p>${t('The terminal box is a key difference. The order codes below are manufacturer examples. Verify the complete marking and certificate for your site before ordering.','Главное отличие — исполнение коробки выводов. Ниже приведены примеры из каталога ABB. Перед заказом проверьте полную маркировку и сертификат для вашего объекта.')}</p>
<div class="duo">${cards.map(c=>`<article id="${c.model}"><h3>ABB ${c.model} <span>${c.ex}</span></h3><p>${c.text}</p>
<p><a href="${c.url}" target="_blank" rel="noopener">${c.code} ↗</a> · ${c.power} ${t('kW','кВт')} · 400 ${t('V','В')} · IE3</p>
<div class="actions"><a class="btn" href="${e(quote('epc','ABB '+c.model+' '+c.ex))}">${t('Request a quote','Запросить КП')} · ${c.model}</a><a href="${e(quote('mro','ABB '+c.model+' '+c.code))}">${t('Quote this exact code','Запрос по этому коду')} →</a></div></article>`).join('')}</div>
<div class="links ref"><a href="${abbGuide}" target="_blank" rel="noopener">${t('ABB IEC low-voltage motor guide (PDF)','Двигатели IEC низкого напряжения ABB (PDF, EN)')} ↗</a></div></section>
<section class="section wrap" id="requirements"><h2>${t('What to include in a motor RFQ','Какие данные нужны для подбора?')}</h2>
<dl>${fields.map(([key,text])=>`<div><dt>${key}</dt><dd>${text}</dd></div>`).join('')}</dl>
<div class="actions"><a class="btn" href="${e(quote('epc'))}">${t('Paste a motor list','Вставить список двигателей')} →</a><a href="${csv}" download>${t('Motor schedule for Excel (.csv)','Шаблон для Excel (.csv)')}</a></div></section>
<section class="section wrap"><h2>${t('Project and volume orders','Проектные и оптовые поставки')}</h2><div class="route">${paths.map(([id,name,text])=>`<article><h3>${name}</h3><p>${text}</p><a href="${e(quote(id))}">${t('Start RFQ','Оформить заявку')} →</a></article>`).join('')}</div></section>
<section class="section wrap"><h2>${t('Hazardous area motor questions','Вопросы о взрывозащищённых двигателях')}</h2>
${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
<div class="actions"><a class="btn" href="${e(quote('epc'))}">${t('Request a quotation','Запросить предложение')} →</a><a href="https://wa.me/8613382230654?text=${encodeURIComponent(t('Please quote ABB M3JP / M3KP motors.','Прошу направить КП на электродвигатели ABB M3JP / M3KP.'))}" target="_blank" rel="noopener">WhatsApp ↗</a></div></section></main>
<footer><div class="wrap links"><b>SUNSHINE PARTS</b><a href="/products">${t('All products','Каталог')}</a><a href="/contact">${t('Contact','Контакты')}</a><a href="/privacy">${t('Privacy','Конфиденциальность')}</a></div></footer></body></html>`;
    const folder = path.join(distDir,slug.slice(1));
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,'index.html'),html);
  }
  for (const pair of [volumePages,meterPages]) {
    for (const [index,slug] of pair.entries()) {
      const isRu = index === 1;
      const lang = isRu ? 'ru' : 'en';
      const other = isRu ? 'en' : 'ru';
      const t = (english,russian) => isRu ? russian : english;
      const meter = pair === meterPages;
      const formUrl = (buyer,part='') => '/quote#' + (isRu ? 'lang=ru&' : '') + 'buyer=' + buyer + (part ? '&part='+encodeURIComponent(part) : '');
      const ref = meter ? 'Rosemount 8750W' : '';
      const title = meter ? t('Rosemount 8750W Data Sheet (PDF) & Price Request','Rosemount 8750W — технические данные и запрос цены') :
        t('ASCO Solenoid Valves | Bulk Pricing & Parts List RFQ','Клапаны ASCO оптом — цены по списку артикулов');
      const h1 = meter ? t('Rosemount 8750W data sheet and quotation','Расходомер Rosemount 8750W — документация и цена') :
        t('ASCO solenoid valves for bulk orders','Оптовая закупка электромагнитных клапанов ASCO');
      const description = meter ?
        t('Open the Emerson 8750W product data sheet (PDS) and request a quote for a magnetic flow meter, a replacement sensor or a transmitter.',
          'Откройте техническое описание Emerson в PDF и запросите цену на электромагнитный расходомер Rosemount 8750W в сборе, датчик или преобразователь.') :
        t('Request ASCO valve pricing by part number and quantity. Send an Excel list for distributor stock, scheduled OEM releases or plant maintenance.',
          'Запросите цены на клапаны ASCO по артикулам и количеству. Приложите перечень для пополнения склада, серийного производства или планового ремонта.');
      const header = t('Part number,Brand,Quantity,Unit,Voltage or specification,Delivery date,Notes','Артикул,Бренд,Количество,Единица,Напряжение или исполнение,Дата поставки,Примечания');
      const file = '/asco-rfq-' + lang + '.csv';
      if (!meter) fs.writeFileSync(path.join(distDir,file.slice(1)), '\uFEFF'+header+'\r\n');
      const cards = meter ? [
        ['mro',t('Replace a sensor','Замена датчика'),t('Send the sensor tag, nominal size, flange standard and pressure class. List the liner and electrode materials if visible. Include the transmitter code if it will stay in service.','Пришлите фото шильдика датчика. Укажите DN, стандарт и класс давления фланца, материал футеровки и электродов. Если сохраняете преобразователь, добавьте его код.'),t('Quote a sensor','Запросить цену датчика')],
        ['mro',t('Replace a transmitter','Замена преобразователя'),t('Record the mounting arrangement, power supply and output protocol from the existing unit. Specify whether you also need a cable or mounting accessories.','Укажите тип монтажа, питание и протокол связи с таблички прибора. Отметьте, нужны ли кабель и монтажные принадлежности.'),t('Quote a transmitter','Запросить цену преобразователя')],
        ['epc',t('Specify a complete meter','Расходомер для проекта'),t('For a new line, provide the process fluid, operating range, pipe size and site requirements. List each instrument tag separately and include the project document schedule.','Для новой линии укажите среду, рабочий диапазон, диаметр трубы и требования объекта. Для каждой позиции сохраните проектный номер и перечислите необходимые документы.'),t('Start a project RFQ','Запросить предложение по проекту')]
      ] : [
        ['distributor',t('Distributor replenishment','Пополнение склада'),t('Give an order quantity for each SKU. If you are comparing price breaks, specify the quantities to quote separately. Mark any lines requiring the original brand only.','Укажите количество по каждому артикулу. Для сравнения цен обозначьте несколько вариантов объёма. Отметьте строки, где допустим только оригинал ASCO.'),t('Price a stock order','Запросить цены для склада')],
        ['oem',t('Scheduled OEM orders','Серийное производство'),t('Separate the pilot order from the annual forecast. Add the quantity per release, planned dates and any fixed suffix or drawing revision.','Разделите пробную партию и прогноз на год. Укажите объём и дату каждой поставки, обязательный суффикс модели и ревизию чертежа.'),t('Quote a production schedule','Рассчитать поставки по графику')],
        ['mro',t('Maintenance and shutdowns','Плановый ремонт'),t('Flag the items required before the shutdown. Separate complete valves from spare coils and repair kits. Include the existing valve code on each spare part line.','Отметьте позиции, необходимые до остановки оборудования. Клапаны в сборе, катушки и ремкомплекты укажите отдельно. Для запчастей добавьте код установленного клапана.'),t('Quote a spare parts list','Оценить перечень запчастей')]
      ];
      const scope = meter ? t('Flow measurement','Измерение расхода') : t('Industrial purchasing','Промышленные закупки');
      const parent = meter ? '/products/detail/rosemount-8750w' : (isRu ? ru : en);
      const parentName = meter ? t('8750W product details','Карточка 8750W') : t('ASCO model catalog','Каталог ASCO');
      const actions = meter ? '<a class="btn" href="'+dataSheet+'" target="_blank" rel="noopener">'+t('Open Emerson PDF ↗','Открыть PDF Emerson ↗')+'</a>' :
        '<a class="btn secondary" href="'+file+'" download>'+t('Download Excel template (.csv)','Скачать шаблон для Excel (.csv)')+'</a>';
      const schema = {'@context':'https://schema.org','@type':'WebPage',name:h1,description,url:link(slug),inLanguage:lang,about:{'@type':'Thing',name:meter?'Rosemount 8750W':'ASCO solenoid valves'}};
      const matrix = meter ? [
        [t('Ordering code','Код заказа'),t('Copy every character from the nameplate, including option codes. For a remote assembly, photograph both tags.','Перепишите код со всеми суффиксами. Для раздельного исполнения сфотографируйте обе таблички.')],
        [t('Mounting and output','Монтаж и выходной сигнал'),t('Use the selection guide on page 2 to compare mounting and communication options. Confirm which interface your plant requires.','На странице 2 сравните варианты монтажа и связи. Уточните, какой интерфейс нужен на объекте.')],
        [t('Bid documents','Тендерная документация'),t('List any required drawing, calibration record or certificate by item. Ask for availability against the selected configuration.','Перечислите чертежи, свидетельства о калибровке и сертификаты по позициям. Запросите подтверждение для выбранного исполнения.')]
      ] : [
        [t('Part number and brand','Артикул и марка'),t('Use one row per full code. Keep prefixes and suffixes. Format the part number column as text in Excel.','Одна строка — один полный артикул с префиксом и суффиксом. Задайте текстовый формат столбца в Excel.')],
        [t('Coil and configuration','Катушка и исполнение'),t('Record voltage and AC or DC. Include frequency for AC. Put different voltages on separate lines even when the valve body is the same.','Укажите напряжение, род тока и частоту для переменного тока. Для разных напряжений используйте отдельные строки, даже если корпус одинаковый.')],
        [t('Delivery and terms','Поставка и условия'),t('Give the delivery city, postal code and required date. Specify the quotation currency and whether you want freight shown separately.','Укажите город, индекс и требуемый срок. Добавьте валюту предложения и уточните, нужно ли выделить стоимость перевозки отдельной строкой.')]
      ];
      const meterNote = t('Emerson product data sheet 00813-0300-4750, Rev. CG, September 2026. This is a family reference. Confirm the ordered options against the full code.','Техническое описание Emerson 00813-0300-4750, редакция CG, сентябрь 2026 г., на английском языке. Для конкретного прибора сверьте опции с полным кодом заказа.');
      const valveNote = t('Open the CSV in Excel, fill one row per item and paste the rows into the quote form. Already have a list? Paste your own columns directly.','Откройте CSV в Excel, заполните строки и вставьте их в форму запроса. Если у вас готовая спецификация, вставьте строки в своём формате.');
      const position = meter ? t('What do you need to price?','Что нужно рассчитать?') : t('Choose a purchasing plan','Выберите тип закупки');
      const primary = meter ? t('Request 8750W pricing','Запросить цену 8750W') : t('Paste a parts list','Вставить список артикулов');
      const referenceLinks = meter ? [
        [dataSheet+'#page=2',t('Emerson selection guide · page 2 ↗','Руководство Emerson по выбору · стр. 2 ↗')],
        ['/blog/rosemount-8750w-model-code-read-the-tag-before-the-data-sheet',t('Read an 8750W nameplate','Маркировка 8750W (EN)')],
        ['/catalog/industrial-instruments',t('Industrial instruments','Промышленные приборы (EN)')]
      ] : [
        ['/asco-551-series',t('ASCO 551 actuator valves','Клапаны ASCO 551 (EN)')],
        ['/asco-8210-series',t('ASCO 8210 two-way valves','Двухходовые клапаны ASCO 8210 (EN)')],
        ['/asco-8320-series',t('ASCO 8320 three-way valves','Трёхходовые клапаны ASCO 8320 (EN)')]
      ];
      const label = meter ? '8750W' : 'ASCO';
      const items = meter ? '' : models.filter(p=>/^(G551A001MS|M551A001)$/.test(String(p.model).toUpperCase().replace(/[^A-Z0-9]/g,''))).map(p=>{
        const code = 'ASCO '+String(p.model).trim().toUpperCase();
        return '<div class="row"><a href="'+e(productPath(p))+'">'+e(code)+'</a><a href="'+e(formUrl('distributor',code))+'">'+t('Quote by quantity','Запросить цену партии')+' →</a></div>';
      }).join('');
      const html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)} | SUNSHINE PARTS</title><meta name="description" content="${e(description)}">
<link rel="canonical" href="${link(slug)}">${alternates(pair)}
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${link(slug)}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<style>${css}
.grid>*{min-width:0}body{overflow-wrap:anywhere}.hero aside p{font-size:16px;color:#425662}.cards article{display:flex;flex-direction:column}.cards a{margin-top:auto}.row{display:grid;grid-template-columns:minmax(170px,1fr) 3fr;gap:22px;padding:18px 0;border-top:1px solid #d4dce1}.row :first-child{font-weight:bold}.hero aside h2{font-size:23px}.section .links{margin-top:24px}.eyebrow{text-transform:uppercase}
@media(max-width:650px){.row{grid-template-columns:1fr;gap:5px}.hero .btn{width:100%}}
</style></head><body>
<header><nav class="wrap"><a class="logo" href="/"><img width="40" height="29" src="/assets/images/sunshine-parts-mark.webp" alt=""><b>SUNSHINE</b> PARTS</a>
<div class="links"><a href="${parent}">${parentName}</a><a href="${pair[1-index]}" lang="${other}">${t('Русский','English')}</a></div></nav></header>
<main><section class="hero"><div class="wrap grid"><div><div class="eyebrow">${scope} / ${label}</div>
<h1>${e(h1)}</h1><p>${e(description)}</p><div class="actions"><a class="btn" href="${e(formUrl(meter?'epc':'distributor',ref))}">${primary} →</a>
<a href="#options">${position}</a></div></div>
<aside><h2>${meter?t('8750W product data sheet','Описание 8750W в PDF'):t('ASCO quotation template','Шаблон заявки ASCO')}</h2>
<p>${e(meter?meterNote:valveNote)}</p>${actions}</aside></div></section>
<section class="wrap section" id="options"><h2>${position}</h2><div class="cards">
${cards.map(([buyer,name,copy,cta],i)=>{
  const part = meter && i<2 ? ref+' — '+t(i?'transmitter only':'sensor only',i?'только преобразователь':'только датчик') : ref;
  return '<article><div class="number">0'+(i+1)+'</div><h3>'+e(name)+'</h3><p>'+e(copy)+'</p><a href="'+e(formUrl(buyer,part))+'">'+e(cta)+' →</a></article>';
}).join('')}</div></section>
<section class="wrap section"><h2>${meter?t('Before you order an 8750W','Перед заказом 8750W'):t('How to prepare an ASCO parts list','Как подготовить спецификацию ASCO')}</h2>
${matrix.map(([key,copy])=>'<div class="row"><strong>'+e(key)+'</strong><span>'+e(copy)+'</span></div>').join('')}
${items?'<h2>'+t('Request a quantity price by model','Запрос цены по артикулу')+'</h2>'+items:''}
<div class="actions"><a class="btn" href="${e(formUrl(meter?'epc':'distributor',ref))}">${primary} →</a><a href="${parent}">${parentName}</a></div>
<div class="links">${referenceLinks.map(([url,name])=>'<a href="'+e(url)+'">'+e(name)+'</a>').join('')}</div></section></main>
<footer><div class="wrap links"><b>SUNSHINE PARTS</b><a href="/contact">${t('Contact','Контакты')}</a><a href="/privacy">${t('Privacy','Конфиденциальность')}</a></div></footer>
</body></html>`;
      const folder = path.join(distDir,slug.slice(1));
      fs.mkdirSync(folder,{recursive:true});
      fs.writeFileSync(path.join(folder,'index.html'),html);
    }
  }
  for (const [slug,title,h1,description] of pages) {
    const russian = slug === ru;
    const hat = slug === red;
    const guide = guides.find(g=>g.path===slug);
    const related = guides.filter(g=>g!==guide).map(g=>'<a href="'+g.path+'">'+e(g.label)+'</a>').join('');
    const modelKey = p => String(p.model).toUpperCase().replace(/[^A-Z0-9]/g,'');
    const t = (english, russianText) => russian ? russianText : english;
    const part = guide ? guide.code : hat ? 'ASCO RedHat' : 'ASCO';
    const quote = t('Request a quote','Запросить цену');
    const chat = t('Hello, please quote ', 'Здравствуйте! Прошу сообщить цену на ');
    const details = t('. Quantity: ___ . Destination: ___', '. Количество: ___ . Город доставки: ___');
    const wa = 'https://wa.me/8613382230654?text=';
    const cards = guide ? guide.cards : hat ? [
      ['Valve or spare part?', 'For a complete valve, send the catalog number on the body. For a coil or repair kit, include the valve number and a photo of the part being replaced.'],
      ['Electrical rating', 'Copy the voltage and AC or DC marking from the coil. Include the frequency for AC and any suffix on the label. A coil code alone may fit several bodies.'],
      ['Ports and operation', 'Note the port size, thread and flow diagram. Include the medium, pressure range and normal position so we can check the requested configuration.']
    ] : [
      [t('2-way valves','Двухходовые клапаны'),t('For opening or closing a line, specify the medium, port size and whether the valve is normally open or closed. Include the full 8210 code if shown.','Укажите среду, размер присоединения и исполнение — нормально открытое или закрытое. Для серии 8210 нужен полный артикул.')],
      [t('3-way solenoid valves','Трёхходовые клапаны'),t('For a 3-way valve such as an ASCO 8320, send the flow diagram, coil rating and full model suffix.','Для трёхходового клапана ASCO серии 8320 пришлите схему, напряжение катушки и полный код модели.')],
      [t('Pneumatic valves','Пневматические клапаны'),t('For an actuator valve, include the port layout and mounting style. A photo of the connections helps distinguish similar 551 configurations.','Для клапана управления приводом укажите схему портов и тип монтажа. Для серии 551 полезно фото подключений.')]
    ];
    const chosen = guide ? models.filter(p=>guide.match(modelKey(p))) : hat ? models.filter(p => /red[ -]?hat/i.test([p.model,p.name,p.sourceTitle].join(' '))) : models;
    const shown = chosen.slice().sort((a,b)=>Number(guides.some(g=>g.match(modelKey(b))))-Number(guides.some(g=>g.match(modelKey(a))))).slice(0,12);
    const productLinks = shown.map(p => {
      const name = String(p.model).trim();
      const label = /^asco\b/i.test(name) ? name : 'ASCO ' + name;
      const img = /^\/assets\//.test(p.image || '') ? '<img loading="lazy" src="'+e(p.image)+'" alt="'+e(label)+'">' : '';
      return '<article><a href="'+e(productPath(p))+'">'+img+'<h3>'+e(label)+'</h3></a><a class="btn secondary" href="'+rfq(label, russian)+'">'+quote+'</a></article>';
    }).join('');
    const schema = {'@context':'https://schema.org','@type':shown.length?'CollectionPage':'WebPage',name:h1,description,url:link(slug),inLanguage:t('en','ru')};
    if (shown.length) schema.mainEntity = {'@type':'ItemList',itemListElement:shown.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.model,url:link(productPath(p))}))};
    const html = `<!doctype html>
<html lang="${t('en','ru')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title><meta name="description" content="${e(description)}">
<link rel="canonical" href="${link(slug)}">${hat||guide?'':alt}
<meta property="og:title" content="${e(title)}"><meta property="og:url" content="${link(slug)}"><meta property="og:description" content="${e(description)}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script><style>${css}</style></head>
<body><header><nav class="wrap"><a class="logo" href="/"><img width="40" height="29" src="/assets/images/sunshine-parts-mark.webp" alt=""><b>SUNSHINE</b> PARTS</a>
<div class="links"><a href="/catalog/solenoid-valves">${t('Solenoid valves','Все электромагнитные клапаны')}</a>
<a href="${hat||guide?en:red}">${hat||guide?'All ASCO valves':'ASCO RedHat'}</a>
<a href="${russian?en:ru}" lang="${russian?'en':'ru'}">${t('Русский','English')}</a></div></nav></header>
<main><section class="hero"><div class="wrap grid"><div><div class="eyebrow">${t('INDUSTRIAL VALVES','ПРОМЫШЛЕННЫЕ КЛАПАНЫ')}</div>
<h1>${h1}</h1><p>${description}</p>
<div class="links"><a class="btn" href="${russian?"/quote#lang=ru":"/quote"}">${t('Quote a parts list','Запросить цены по списку')} ↗</a><a href="#selection">${guide?'Selection checklist':hat?'Read your nameplate':t('Select by function','Подбор по функции')}</a>
${shown.length?'<a href="#models">'+t('Browse models','Модели')+'</a>':''}</div></div>
<aside><form id="request" action="/quote"><label for="model">${t('Model or catalog number','Артикул или модель')}</label>
<input id="model" maxlength="130" placeholder="${hat?'ASCO RedHat':t('Enter the full code','Введите полный код')}" autocomplete="off">
<div class="actions"><button class="btn" type="submit">${quote}</button><a id="chat" class="btn secondary" href="${wa+encodeURIComponent(chat+part+details)}">WhatsApp</a></div>
<small>${t('No code? Attach a photo of the nameplate in WhatsApp. Include the quantity and delivery city.','Нет артикула? Прикрепите фото шильдика в WhatsApp и укажите количество и город доставки.')}</small>
</form></aside></div></section>
<nav class="wrap" aria-label="${t('Valve series','Серии клапанов')}"><strong>${t('Browse ASCO valves','Серии ASCO на английском')}</strong><div class="links">${related}<a href="${volumePages[russian?1:0]}">${t('Bulk pricing & Excel list','Оптовые цены и шаблон Excel')}</a></div></nav>
<section class="wrap section" id="selection"><h2>${guide?guide.heading:hat?'How to identify a RedHat replacement':t('Select by valve function','Подбор клапана по функции')}</h2>
<div class="cards">${cards.map(([name,copy],i)=>'<article><div class="number">0'+(i+1)+'</div><h3>'+name+'</h3><p>'+copy+'</p></article>').join('')}</div></section>
${shown.length?'<section class="wrap section" id="models"><h2>'+t('Model references','Артикулы для запроса')+'</h2><div class="cards">'+productLinks+'</div></section>':''}
<section class="wrap section"><h2>${t('Pricing and availability','Цена и срок поставки')}</h2>
<p>${t('We check the exact configuration, quantity and destination before quoting. If you need the original brand only, please specify that in your request.','Цена и срок поставки зависят от исполнения, количества и места доставки. Если нужен только оригинал ASCO, укажите это в запросе.')}</p>
<h3><a href="${volumePages[russian?1:0]}">${t('Project orders and recurring purchases','Проектные и регулярные закупки')} →</a></h3>
<p>${t('Paste your Excel rows with part numbers, coil voltages and quantities. For scheduled orders, include annual demand, delivery dates and the documents you need. You can request a separate quote for alternatives.','Вставьте строки из Excel с артикулами, напряжением катушек и количеством. Для регулярных поставок укажите годовой объём, график поставок и необходимые документы. Цены на аналоги можно запросить отдельно.')}</p>
<div class="actions"><a class="btn" href="${russian?"/quote#lang=ru":"/quote"}">${t('Quote a parts list','Запросить цены по списку')} ↗</a><a class="btn secondary" href="${rfq(part, russian)}">${quote}</a></div></section></main>
<footer><div class="wrap links"><b>SUNSHINE PARTS</b><a href="/products?brand=ASCO">${t('ASCO catalog','Каталог ASCO')}</a><a href="/contact">${t('Contact','Контакты')}</a><a href="/privacy">${t('Privacy','Конфиденциальность')}</a></div></footer>
<script>
const model = document.getElementById('model');
function requestPart(){
  const value = model.value.trim();
  return !value ? '${part}' : /^asco/i.test(value) ? value : 'ASCO ' + value;
}
model.addEventListener('input',function(){
  document.getElementById('chat').href='${wa}'+encodeURIComponent('${chat}'+requestPart()+'${details}');
});
document.getElementById('request').addEventListener('submit',function(event){
  event.preventDefault();
  location.assign('/quote#'+(document.documentElement.lang==='ru'?'lang=ru&':'')+'part='+encodeURIComponent(requestPart()));
});
</script></body></html>`;
    const folder = path.join(distDir,slug.slice(1));
    fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,'index.html'),html);
  }
  for (const [file,urls] of [['sitemap-core.xml',[en,red,...guides.map(g=>g.path),volumePages[0],meterPages[0],motors[0]]],['sitemap-i18n.xml',[ru,volumePages[1],meterPages[1],motors[1]]]]) {
    const target = path.join(distDir,file);
    const xml = fs.readFileSync(target,'utf8');
    const entries = urls.filter(u => !xml.includes('<loc>'+link(u)+'</loc>'))
      .map(u => '  <url><loc>'+link(u)+'</loc></url>').join('\n');
    if (entries) fs.writeFileSync(target,xml.replace('</urlset>',entries+'\n</urlset>'));
  }
}
writeAscoGuides();
