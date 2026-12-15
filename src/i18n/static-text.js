// Exact-match and word-level translations for the interface text.
// The tables themselves live in translations/base-text.js (server side) and arrive in the browser
// through the visitor's own generated/<lang>.js chunk.

import { PRICE_PATTERNS } from './translations/patterns.js';
import { CONNECTIVES } from './translations/connectives.js';

export const ALL_TEXT = {};
export const TOKEN_TEXT = {};

export const registerDictionary = (language, table) => {
  ALL_TEXT[language] = { ...(table || {}) };
  delete NORMALIZED[language];
};

export const registerTokens = (language, table) => {
  TOKEN_TEXT[language] = { ...(table || {}) };
  delete TOKEN_MATCHERS[language];
};

// Markup and copy differ from the dictionary keys by case and by stray whitespace (CSS uppercased
// eyebrows, non-breaking spaces, line breaks inside a headline). The normalized index makes those
// lookups succeed instead of falling through to word-by-word substitution.
const NORMALIZED = {};
const normalizeKey = (value) => String(value).replace(/\s+/g, ' ').trim().toLowerCase();
const normalizedTable = (language) => {
  if (NORMALIZED[language]) return NORMALIZED[language];
  const table = {};
  for (const [source, target] of Object.entries(ALL_TEXT[language] || {})) {
    const key = normalizeKey(source);
    if (!key || table[key] !== undefined) continue;
    table[key] = target;
  }
  NORMALIZED[language] = table;
  return table;
};

const TOKEN_MATCHERS = {};
const tokenMatcher = (language) => {
  if (TOKEN_MATCHERS[language]) return TOKEN_MATCHERS[language];
  const own = TOKEN_TEXT[language] || {};
  const tokens = { ...(CONNECTIVES[language] || {}), ...own };
  if (!Object.keys(tokens).length) return null;
  const escape = (key) => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = Object.keys(tokens).sort((a, b) => b.length - a.length).map(escape);
  TOKEN_MATCHERS[language] = { tokens, pattern: new RegExp(`\\b(${keys.join('|')})\\b`, 'gi') };
  return TOKEN_MATCHERS[language];
};

const applyUnit = (row, unit) => {
  const key = String(unit || '').toLowerCase();
  return row.units[key] || unit;
};

// True when the language table already covers this exact string, even if the translation happens to be
// written the same way (for example "Application" in French). Callers use it to tell "no entry" apart
// from "entry that reads like the source".
export const hasStaticText = (language, value) => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  return Boolean(ALL_TEXT[language]?.[trimmed] ?? normalizedTable(language)[normalizeKey(trimmed)]);
};

export const translateStaticText = (language, value) => {
  const trimmed = String(value || '').trim();
  if (!trimmed) return value;
  const exact = ALL_TEXT[language]?.[trimmed] ?? normalizedTable(language)[normalizeKey(trimmed)];
  if (exact) return exact;

  const shapes = PRICE_PATTERNS[language];
  if (shapes) {
    const moq = trimmed.match(/^Min\. Order:\s*([\d,.]+)\s*(piece|pieces|set|sets)$/i);
    if (moq) {
      return shapes.moq.replace('{n}', moq[1]).replace('{unit}', applyUnit(shapes, moq[2]));
    }
    const price = trimmed.match(/^FOB Price:\s*(US\s*\$[\d.,\-\s]+)\s*\/\s*(piece|pieces|set|sets)$/i);
    if (price) {
      return shapes.price.replace('{price}', price[1].replace(/\s+/g, ' ').trim()).replace('{unit}', applyUnit(shapes, price[2]));
    }
  }

  const matcher = tokenMatcher(language);
  if (!matcher) return value;
  // Word-level substitution is a last resort for a single short label. Two or three English words almost
  // never keep their order in another language ("Direct contact" became "directo contacto"), so anything
  // longer waits for a real phrase entry instead of being rewritten word by word.
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length !== 1 || trimmed.length > 24) return value;
  // Every word has to be known: translating only some of them leaves a half-English label such as
  // "How nosotros handle" or "المزيد useful context.", which reads worse than a clean English label.
  const alphabetic = (trimmed.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  let hits = 0;
  const replaced = trimmed.replace(matcher.pattern, (match) => {
    const hit = matcher.tokens[match.toLowerCase()];
    if (hit === undefined) return match;
    hits += 1;
    return hit;
  });
  if (hits === 0 || hits < alphabetic) return value;
  return replaced.replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.;:!?、。])/g, '$1').trim();
};

