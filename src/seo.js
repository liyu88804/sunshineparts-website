// Per-route document metadata for the single-page app.
// Keeps title / description / canonical / Open Graph in sync with the current route
// so shared links and search results show the right information.

import { productsWithImages } from './catalog.js';

export const SITE_URL = 'https://www.sphyd.com';
const DEFAULT_IMAGE = `${SITE_URL}/assets/images/homepage-banner-01.jpg`;
const BRAND = 'SUNSHINE PARTS';

const STATIC_META = {
  '/': {
    title: `${BRAND} | Hydraulic & Pneumatic Components Supplier`,
    description:
      'SUNSHINE PARTS supplies hydraulic pumps, valves, solenoid and pneumatic valves, cylinders and actuators for excavators, mobile machinery and industrial systems. Send a model number for a quotation.'
  },
  '/products': {
    title: `Product Catalog · Hydraulic Pumps, Valves, Cylinders | ${BRAND}`,
    description:
      'Search the SUNSHINE PARTS catalog by model or product family: hydraulic pumps, hydraulic valves, solenoid valves, pneumatic valves, cylinders and actuators.'
  },
  '/quote': {
    title: `Request a Quotation | ${BRAND}`,
    description:
      'Send the model number, quantity and destination. Attach a nameplate photo for faster matching. SUNSHINE PARTS replies within one business day.'
  },
  '/about': {
    title: `About ${BRAND} · Sunshinepower (Wuxi) Co., Ltd.`,
    description:
      'Sunshinepower (Wuxi) Co., Ltd. supplies hydraulic and pneumatic components for machinery buyers, maintenance teams and distributors worldwide.'
  },
  '/solutions': {
    title: `Application Solutions · Model Matching | ${BRAND}`,
    description:
      'Model matching, replacement sourcing and export inquiry support for hydraulic and pneumatic components.'
  },
  '/industries': {
    title: `Industries We Supply · Construction, Industrial, Maintenance | ${BRAND}`,
    description:
      'Components for construction equipment, industrial systems, maintenance programs and component distributors.'
  },
  '/cases': {
    title: `Sourcing Cases · From Model to Quote | ${BRAND}`,
    description:
      'Examples of how a model number, nameplate photo or application detail becomes a focused component inquiry.'
  },
  '/certifications': {
    title: `Quality & Documentation | ${BRAND}`,
    description:
      'Product traceability, specification confirmation and documentation review before a quotation is issued.'
  },
  '/contact': {
    title: `Contact ${BRAND} · Email, WhatsApp, Quotation`,
    description: 'Contact SUNSHINE PARTS by email or WhatsApp, or send an inquiry with the model, quantity and destination.'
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

function setMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
}

function resolveMeta(pathname, search) {
  if (STATIC_META[pathname]) return { ...STATIC_META[pathname], path: pathname };

  if (pathname === '/products/detail') {
    const params = new URLSearchParams(search);
    const model = (params.get('model') || '').trim();
    const key = (params.get('k') || '').trim();
    if (!model && key) {
      const product = productsWithImages.find((item) => item.key === key);
      if (product) {
        return {
          title: `${product.name} | ${BRAND}`,
          description: `${product.name} from SUNSHINE PARTS. Send the application, quantity and destination for model matching, price and lead time.`,
          path: `/products/detail?k=${encodeURIComponent(key)}`
        };
      }
    }
    if (model) {
      const product = productsWithImages.find((item) => item.model && item.model.toLowerCase() === model.toLowerCase());
      const label = product ? `${model} ${product.name}` : model;
      return {
        title: `${label} · Quotation | ${BRAND}`,
        description: `Request a quotation for ${label} from SUNSHINE PARTS. Send the quantity, destination and a nameplate photo for model matching and availability.`,
        path: `/products/detail?model=${encodeURIComponent(model)}`
      };
    }
  }

  if (STATIC_META[pathname.replace(/\/$/, '') || '/']) {
    return { ...STATIC_META[pathname.replace(/\/$/, '') || '/'], path: pathname };
  }

  return { ...NOT_FOUND_META, path: pathname };
}

export function applyRouteMeta(pathname, search = '') {
  if (typeof document === 'undefined') return;
  const meta = resolveMeta(pathname, search);
  const canonical = `${SITE_URL}${meta.path}`;

  document.title = meta.title;

  setMeta('meta[name="description"]', { name: 'description', content: meta.description });
  setMeta('link[rel="canonical"]', { rel: 'canonical', href: canonical });
  setMeta('meta[name="robots"]', { name: 'robots', content: meta.noindex ? 'noindex, follow' : 'index, follow' });

  setMeta('meta[property="og:title"]', { property: 'og:title', content: meta.title });
  setMeta('meta[property="og:description"]', { property: 'og:description', content: meta.description });
  setMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  setMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
  setMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: BRAND });
  setMeta('meta[property="og:image"]', { property: 'og:image', content: DEFAULT_IMAGE });
  setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
  setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: meta.description });
  setMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: DEFAULT_IMAGE });

  return meta;
}

export function isKnownRoute(pathname) {
  return Boolean(STATIC_META[pathname]) || pathname === '/products/detail';
}