// URL helpers shared by the app, the SEO layer and the prerender step.
// English stays unprefixed ("/products"); other languages get a real path prefix ("/es/products").

// Every prefix the site has ever published, so old links can still be recognised and redirected.
export const LANGUAGE_CODES = ['en', 'es', 'pt', 'fr', 'ru', 'it', 'de', 'nl', 'ar', 'ko', 'ja', 'hi', 'th', 'tr', 'vi', 'id'];
// Only these languages are prerendered, listed in hreflang and advertised in the switcher. GSC showed
// 426 indexed pages spread thin over 15 locales (English itself only 7.5% indexed), so the other ten
// were retired on 2026-12-22 to concentrate crawl budget. They stay in LANGUAGE_CODES for redirects.
export const ACTIVE_LANGUAGE_CODES = ['en', 'es', 'pt', 'it', 'de', 'ar'];
export const DEFAULT_LANGUAGE = 'en';

export const isActiveLanguage = (code) => ACTIVE_LANGUAGE_CODES.includes(code);

export function splitLang(pathname = '/') {
  const clean = pathname || '/';
  const parts = clean.split('/').filter(Boolean);
  if (parts.length && LANGUAGE_CODES.includes(parts[0])) {
    return { lang: parts[0], path: '/' + parts.slice(1).join('/') };
  }
  return { lang: DEFAULT_LANGUAGE, path: clean.startsWith('/') ? clean : '/' + clean };
}

export function withLang(lang, path = '/') {
  const safe = path || '/';
  if (!lang || lang === DEFAULT_LANGUAGE) return safe;
  return `/${lang}${safe === '/' ? '' : safe}`;
}

export function slugifyModel(model) {
  return String(model || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function productPath(item) {
  const model = String(item?.model || '').trim();
  if (model) return `/products/detail/${slugifyModel(model)}`;
  return `/products/item/${item?.key || ''}`;
}

export function productSlugOf(item) {
  const model = String(item?.model || '').trim();
  return model ? slugifyModel(model) : String(item?.key || '');
}
// Some group variants also have their own catalog entry. Always prefer that entry.
export function productForSlug(products, slug) {
  return products.find(product => productSlugOf(product) === slug)
    || products.find(product => product.variants?.some(variant => productSlugOf(variant) === slug));
}
