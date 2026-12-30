// Per-route document metadata for the single-page app.
// Keeps title / description / canonical / hreflang / Open Graph in sync with the current route
// so shared links and search results show the right information in the right language.

import { descriptionFor } from './i18n/description.js';
import { productsWithImages } from './catalog.js';
import { categoryAt } from './buyer-categories.js';
import { postBySlug } from './blog.js';
import { LEAD_TIME, MOQ_DEFAULT, REPLY_WINDOW } from './commercial-terms.js';
import { ACTIVE_LANGUAGE_CODES, DEFAULT_LANGUAGE, LANGUAGE_CODES, productForSlug, productSlugOf, splitLang, withLang } from './routing.js';

export const SITE_URL = 'https://www.sphyd.com';
const DEFAULT_IMAGE = `${SITE_URL}/assets/images/homepage-banner-01.jpg`;
const BRAND = 'SUNSHINE PARTS';

const STATIC_META = {
  '/': {
    title: `ASCO Solenoid Valves & Industrial Parts | ${BRAND}`,
    description:
      'Find ASCO solenoid valves, hydraulic pumps, pneumatic parts and process instruments. Send a model number or nameplate photo to request pricing and availability.'
  },
  '/products': {
    title: `Industrial Parts Catalog | ASCO Valves & Hydraulic Pumps | ${BRAND}`,
    description: 'Search industrial components by brand, part number or product family. Compare ASCO solenoid valves, hydraulic pumps and pneumatic parts or send a parts list.'
  },
  '/quote': {
    title: `Industrial Parts RFQ | Bulk & Project Quotes | ${BRAND}`,
    description: 'Paste your parts list for an itemized quote on ASCO valves, hydraulic parts and automation components. Include quantities, delivery dates and document requests.'
  },
  '/about': {
    title: `Industrial Parts Supplier | Sunshinepower (Wuxi) | ${BRAND}`,
    description: 'Learn how SUNSHINE PARTS handles ASCO valve, hydraulic and pneumatic parts inquiries for industrial distributors, maintenance teams and equipment builders.'
  },
  '/solutions': {
    title: `Industrial Parts Supply for MRO, EPC & Distributors | ${BRAND}`,
    description: 'Prepare an RFQ for distributor stock, factory maintenance, EPC tenders or OEM production. Check what to include for ASCO valves and mixed parts orders.'
  },
  '/industries': {
    title: `Industries We Supply · Construction, Industrial, Maintenance | ${BRAND}`,
    description:
      'Components for construction equipment, industrial systems, maintenance programs and component distributors.'
  },
  '/cases': {
    title: `Industrial RFQ Examples | Valves, Spares & Tenders | ${BRAND}`,
    description: 'Use sample requests for ASCO valve replacement, scheduled maintenance and EPC bids to prepare your own parts list, delivery schedule and document requirements.'
  },
  '/certifications': {
    title: `Industrial Parts Documentation & Inspection Requests | ${BRAND}`,
    description: 'Request a datasheet, inspection report or certificate for a specific part. Identify the model, applicable standard and required stage for document review.'
  },
  '/contact': {
    title: `Contact ${BRAND} · Email, WhatsApp, Quotation`,
    description: 'Contact SUNSHINE PARTS by email or WhatsApp, or send an inquiry with the model, quantity and destination.'
  },
  '/blog': {
    title: `Buyer notes · Model matching and replacement sourcing | ${BRAND}`,
    description:
      'Short practical notes on identifying hydraulic, pneumatic and process components: nameplates, fit details, flowmeter selection and preparing a quotation request.'
  },
  '/catalog/hydraulic-pump-parts': {
    title: `Rexroth hydraulic pump parts: seal kits, valve plates, rotating groups | ${BRAND}`,
    description:
      'Rexroth hydraulic pump parts matched from the pump code and the position: seal kits, cylinder blocks, valve plates, swash plates, shafts, charge pumps and regulators. MOQ 1 pc, reply within 2 working hours.',
    path: '/catalog/hydraulic-pump-parts'
  },
  '/privacy': {
    title: `Privacy Policy | ${BRAND}`,
    description: 'How SUNSHINE PARTS collects and uses inquiry information submitted through this website.'
  },
  '/terms': {
    title: `Terms of Use | ${BRAND}`,
    description: 'Terms covering the use of the SUNSHINE PARTS website, product information and quotation requests.'
  }
};

const NOT_FOUND_META = {
  title: `Page not found | ${BRAND}`,
  description: 'The page you requested is not available. Browse the catalog or send an inquiry.',
  noindex: true
};

// Model families that carry their own search demand keep a search-facing title hint.
// Only the prefixes listed here are affected; every other product page keeps the generic title.
const MODEL_TITLE_HINTS = [
  { match: /^a10v/i, phrase: 'Rexroth hydraulic pump replacement' },
  { match: /^a4vso/i, phrase: 'Rexroth hydraulic pump replacement' },
  { match: /^a2f[mo]/i, phrase: 'Rexroth hydraulic pump replacement' },
  { match: /^a7v/i, phrase: 'Rexroth hydraulic pump replacement' },
  { match: /^a15v/i, phrase: 'Rexroth hydraulic pump replacement' }
];

// Fallback phrase per product family, used when a model has no specific hint of its own.
// It keeps the family keyword in the title of every single-code model page in that family.
const FAMILY_TITLE_HINTS = {
  Pumps: 'hydraulic pump replacement',
  Valves: 'hydraulic valve replacement',
  'Solenoid Valves': 'solenoid valve replacement',
  'Pneumatic Valves': 'pneumatic valve replacement',
  Cylinders: 'pneumatic cylinder replacement',
  'Process Control Valves': 'process control valve replacement',
  'Industrial Instruments': 'process instrument replacement',
  Turbocharger: 'turbocharger replacement',
  Motors: 'hydraulic motor replacement'
};

function productMeta(slug) {
  let decoded;
  try { decoded = decodeURIComponent(slug || ''); } catch { return null; }
  const product = productForSlug(productsWithImages, decoded);
  if (!product) return null;
  const model = String(product.model || '').trim();
  const label = model ? `${model} ${product.name}` : product.name;
  // Multi-model keys ("A10vo63, A10vo71") read badly in a title; a space alone is fine ("Rosemount 8750W").
  const single = model && !model.includes(',');
  const modelHint = single ? MODEL_TITLE_HINTS.find((entry) => entry.match.test(model)) : null;
  const phrase = modelHint ? modelHint.phrase : (single ? FAMILY_TITLE_HINTS[product.family] : null);
  const hint = phrase ? { phrase } : null;
  const ascoCode = single && product.family === 'Solenoid Valves' && /\bASCO\b/i.test(product.brand || '')
    ? model.replace(/^ASCO\s+/i, '').toUpperCase() : '';
  return {
    title: /^Rosemount\s+8750W$/i.test(model) ? `Rosemount 8750W Magnetic Flow Meter | Quote | ${BRAND}` : ascoCode ? `ASCO ${ascoCode} Solenoid Valve | Quote | ${BRAND}` : hint ? `${model} ${hint.phrase} | ${BRAND}` : `${label} · Quotation | ${BRAND}`,
    description: /^Rosemount\s+8750W$/i.test(model)
      ? 'Request a Rosemount 8750W magnetic flow meter quote. Send the full model code, line size and quantity, or a nameplate photo for a replacement or project order.'
      : ascoCode
      ? `Request pricing and availability for the ASCO ${ascoCode} solenoid valve. Send the coil voltage, nameplate photo, quantity and destination for matching.`
      : hint
      ? `${model} ${hint.phrase.toLowerCase()}. MOQ ${MOQ_DEFAULT}, ${LEAD_TIME}, reply within ${REPLY_WINDOW}.`
      : `Request a quotation for ${label} from SUNSHINE PARTS. Send the quantity, destination and a nameplate photo for model matching and availability.`,
    path: model ? `/products/detail/${productSlugOf(product)}` : `/products/item/${productSlugOf(product)}`,
    image: product.image ? `${SITE_URL}${product.image.startsWith('/') ? '' : '/'}${product.image}` : undefined,
    // Catalogue rows without a model number carry no searchable identifier and repeat the same shell
    // copy 250 times, so they stay crawlable for buyers moving through the catalog but out of the index.
    noindex: !model
  };
}

// pathname may be prefixed with a language code; the result always carries the bare path.
function resolveMeta(pathname, search = '') {
  const { lang, path } = splitLang(pathname || '/');
  const clean = path.replace(/\/$/, '') || '/';

  const group = categoryAt(clean);
  if (group && lang === 'en') {
    // Category pages carry an optional search-facing title/description; the H1 copy stays in buyer-categories.js.
    const title = group.seoTitle ? `${group.seoTitle} | ${BRAND}` : group.title + ' | Model matching and quotes | ' + BRAND;
    return { title,
      description: group.seoDescription || group.description, path: clean, lang };
  }
  if (lang === 'es' && clean === '/products/item/XavRzAdJZCpO') {
    const base = productMeta('XavRzAdJZCpO');
    if (base) return {
      ...base, lang,
      title: 'Fuelle de suspensión neumática | Cotización | ' + BRAND,
      description: 'Solicite una cotización del fuelle de suspensión neumática. Envíe fotos de la etiqueta y de los puntos de montaje, la cantidad y la ciudad de entrega.'
    };
  }
  if (lang === 'es' && clean === '/products/detail/g551a001ms') {
    const base = productMeta('g551a001ms');
    if (base) return { ...base, lang, title: 'Electroválvula ASCO G551A001MS | Cotización | ' + BRAND, description: 'Solicite una cotización de la válvula completa o de la bobina. Envíe la referencia completa, tensión, cantidad y ciudad de entrega.' };
  }
  if (STATIC_META[clean]) return { ...STATIC_META[clean], path: clean, lang };
  if (clean === '/') return { ...STATIC_META['/'], path: '/', lang };

  if (clean.startsWith('/products/detail/')) {
    const meta = productMeta(clean.slice('/products/detail/'.length));
    if (meta) return { ...meta, lang };
  }
  if (clean.startsWith('/products/item/')) {
    const meta = productMeta(clean.slice('/products/item/'.length));
    if (meta) return { ...meta, lang };
  }

  if (clean.startsWith('/blog/')) {
    const post = postBySlug(clean.slice('/blog/'.length));
    if (post) {
      return {
        title: `${post.title} | ${BRAND}`,
        description: post.description,
        path: `/blog/${post.slug}`,
        lang
      };
    }
  }

  // Legacy query-string URLs keep working until they are redirected client side.
  if (clean === '/products/detail') {
    const params = new URLSearchParams(search);
    const model = (params.get('model') || '').trim();
    const key = (params.get('k') || '').trim();
    const product = model
      ? productsWithImages.find((item) => item.model && item.model.toLowerCase() === model.toLowerCase())
      : productsWithImages.find((item) => item.key === key);
    const slug = product ? productSlugOf(product) : model ? model.toLowerCase() : key;
    const path = slug ? `/products/detail/${encodeURIComponent(slug)}` : '/products';
    const meta = productMeta(slug || '');
    if (meta) return { ...meta, path, lang };
  }

  return { ...NOT_FOUND_META, path: clean, lang };
}

function setMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
}

export function canonicalFor(path, lang = DEFAULT_LANGUAGE) {
  return `${SITE_URL}${withLang(lang, path)}`;
}

// Language alternates for the same page, plus x-default for the English version.
export function alternatesFor(path) {
  if (categoryAt(path) || (path.startsWith('/blog/') && postBySlug(path.slice(6))?.englishOnly)) return [];
  const list = ACTIVE_LANGUAGE_CODES.map((code) => ({ lang: code, href: canonicalFor(path, code) }));
  list.push({ lang: 'x-default', href: canonicalFor(path, DEFAULT_LANGUAGE) });
  return list;
}

export function applyRouteMeta(pathname, search = '') {
  if (typeof document === 'undefined') return;
  const meta = resolveMeta(pathname, search);
  const canonical = canonicalFor(meta.path, meta.lang || DEFAULT_LANGUAGE);
  const image = meta.image || DEFAULT_IMAGE;

  const description = descriptionFor(meta.lang || DEFAULT_LANGUAGE, meta.description);

  document.title = meta.title;
  document.documentElement.lang = meta.lang || DEFAULT_LANGUAGE;

  setMeta('meta[name="description"]', { name: 'description', content: description });
  setMeta('link[rel="canonical"]', { rel: 'canonical', href: canonical });
  setMeta('meta[name="robots"]', { name: 'robots', content: meta.noindex ? 'noindex, follow' : 'index, follow' });

  setMeta('meta[property="og:title"]', { property: 'og:title', content: meta.title });
  setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  setMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
  setMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: BRAND });
  setMeta('meta[property="og:image"]', { property: 'og:image', content: image });
  setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
  setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });
  setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: image });

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  if (!meta.noindex) {
    alternatesFor(meta.path).forEach((alternate) => {
      const link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', alternate.lang);
      link.setAttribute('href', alternate.href);
      document.head.appendChild(link);
    });
  }

  return meta;
}

// Called with the language prefix already stripped by the router.
export function isKnownRoute(pathname) {
  if (STATIC_META[pathname] || pathname === '/products/detail') return true;
  if (pathname.startsWith('/blog/')) return Boolean(postBySlug(pathname.slice('/blog/'.length)));
  return false;
}

export { resolveMeta };
export const staticRoutes = Object.keys(STATIC_META);
