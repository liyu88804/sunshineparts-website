// URL helpers shared by the app, the SEO layer and the prerender step.
// English stays unprefixed ("/products"); other languages get a real path prefix ("/es/products").

export const LANGUAGE_CODES = ['en', 'es', 'pt', 'fr', 'ru', 'it', 'de', 'nl', 'ar', 'ko', 'ja', 'hi', 'th', 'tr', 'vi', 'id'];
export const DEFAULT_LANGUAGE = 'en';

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
