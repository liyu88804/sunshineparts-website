// Language dictionaries are heavy (15 locales x several hundred strings), so they are loaded
// on demand instead of being bundled into the first screen. English needs no dictionary: the
// rendered markup already is the source language.
// The matrices in translations/registry.js stay server-side (prerendering renders all 15);
// generated/<lang>.js holds the same rows already collapsed to one locale, so a visitor only
// downloads their own language.

import { registerDictionary, registerTokens } from './static-text.js';

const MODULES = import.meta.glob('./translations/{es,pt,fr,de,it,nl,ru,ar,ja,ko,hi,th,tr,vi,id}.js');
const GENERATED = import.meta.glob('./translations/generated/*.js');

const READY = new Set();
const PENDING = {};

export const ensureDictionary = (language) => {
  if (!language || language === 'en') return Promise.resolve();
  if (READY.has(language)) return Promise.resolve();
  if (PENDING[language]) return PENDING[language];
  const load = MODULES[`./translations/${language}.js`];
  const loadGenerated = GENERATED[`./translations/generated/${language}.js`];
  if (!load && !loadGenerated) return Promise.resolve();
  PENDING[language] = Promise.all([load ? load() : Promise.resolve({}), loadGenerated ? loadGenerated() : Promise.resolve({})])
    .then(([languageModule, generatedModule]) => {
      const generated = generatedModule.default || {};
      registerTokens(language, generated.tokens || {});
      registerDictionary(language, {
        ...(generated.exact || {}),
        ...(languageModule.default || {})
      });
      READY.add(language);
      delete PENDING[language];
    })
    .catch(() => {
      delete PENDING[language];
    });
  return PENDING[language] || Promise.resolve();
};