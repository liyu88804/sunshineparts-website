// Language dictionaries are heavy (15 locales x several hundred strings), so they are loaded
// on demand instead of being bundled into the first screen. English needs no dictionary: the
// rendered markup already is the source language.

import { STATIC_TEXT, registerDictionary } from './static-text.js';

const MODULES = import.meta.glob('./translations/{es,pt,fr,de,it,nl,ru,ar,ja,ko,hi,th,tr,vi,id}.js');

const READY = new Set();
const PENDING = {};

export const ensureDictionary = (language) => {
  if (!language || language === 'en') return Promise.resolve();
  if (READY.has(language)) return Promise.resolve();
  if (PENDING[language]) return PENDING[language];
  const load = MODULES[`./translations/${language}.js`];
  if (!load) return Promise.resolve();
  PENDING[language] = Promise.all([load(), import('./translations/registry.js')])
    .then(([languageModule, registry]) => {
      registerDictionary(language, {
        ...STATIC_TEXT[language],
        ...registry.dictionaryFor(language),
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