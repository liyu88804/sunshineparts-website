// Picks the paragraph that opens a page body as its search description.
// Sentences that never got a dictionary entry stay in English, so for non-Latin scripts the
// candidate has to contain characters from that script before it is accepted.

const SCRIPTS = {
  ar: /[\u0600-\u06FF]/,
  hi: /[\u0900-\u097F]/,
  ja: /[\u3040-\u30FF\u4E00-\u9FFF]/,
  ko: /[\uAC00-\uD7AF]/,
  ru: /[\u0400-\u04FF]/,
  th: /[\u0E00-\u0E7F]/
};

const MAX_LENGTH = 158;

export function clipDescription(text, max = MAX_LENGTH) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - 1);
  const cut = slice.lastIndexOf(' ');
  const body = (cut > max * 0.55 ? slice.slice(0, cut) : slice).replace(/[\s,;:·/–—-]+$/, '');
  return `${body}…`;
}

export function pickOpener(texts, language) {
  const script = SCRIPTS[language];
  const minLength = script ? 20 : 40;
  for (let i = 0; i < texts.length; i += 1) {
    const text = String(texts[i] || '').replace(/\s+/g, ' ').trim();
    if (text.length < minLength) continue;
    if (script && !script.test(text)) continue;
    return text;
  }
  return '';
}

export function descriptionFromDom(language, doc = typeof document === 'undefined' ? null : document) {
  if (!doc) return '';
  const main = doc.querySelector('main') || doc.body;
  if (!main) return '';
  const texts = Array.from(main.querySelectorAll('p')).map((node) => node.textContent || '');
  const opener = pickOpener(texts, language);
  return opener ? clipDescription(opener) : '';
}

export function descriptionFor(language, fallback, doc) {
  if (!language || language === 'en') return fallback;
  return descriptionFromDom(language, doc) || fallback;
}