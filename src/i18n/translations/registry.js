// Single entry point for the matrix dictionaries (one row per English source, one column per
// language). The client lazy-loads this module; the prerender step imports it directly, so both
// sides always translate with exactly the same vocabulary.
import { UI_TERMS } from './ui-terms.js';
import { PAGES_COPY } from './page-copy.js';
import { BODY_COPY } from './body-copy.js';
import { LONG_COPY_1 } from './longform-1.js';
import { LONG_COPY_2 } from './longform-2.js';
import { LONG_COPY_3 } from './longform-3.js';
import { LONG_COPY_4 } from './longform-4.js';
import { LONG_COPY_5 } from './longform-5.js';
import { LONG_COPY_6 } from './longform-6.js';
import { LONG_COPY_7 } from './longform-7.js';
import { LONG_COPY_8 } from './longform-8.js';
import { LONG_COPY_9 } from './longform-9.js';
import { LONG_COPY_10 } from './longform-10.js';
import { LONG_COPY_11 } from './longform-11.js';
import { LONG_COPY_12 } from './longform-12.js';
import { LONG_COPY_13 } from './longform-13.js';
import { LONG_COPY_14 } from './longform-14.js';
import { LONG_COPY_15 } from './longform-15.js';
import { LONG_COPY_16 } from './longform-16.js';
import { LONG_COPY_17 } from './longform-17.js';
import { LONG_COPY_18 } from './longform-18.js';
import { LONG_COPY_19 } from './longform-19.js';
import { LONG_COPY_20 } from './longform-20.js';

export const MATRICES = [UI_TERMS, PAGES_COPY, BODY_COPY, LONG_COPY_1, LONG_COPY_2, LONG_COPY_3, LONG_COPY_4, LONG_COPY_5, LONG_COPY_6, LONG_COPY_7, LONG_COPY_8, LONG_COPY_9, LONG_COPY_10, LONG_COPY_11, LONG_COPY_12, LONG_COPY_13, LONG_COPY_14, LONG_COPY_15, LONG_COPY_16, LONG_COPY_17, LONG_COPY_18, LONG_COPY_19, LONG_COPY_20];

export const transpose = (rows, language) => {
  const table = {};
  for (const [source, row] of Object.entries(rows || {})) {
    if (row && typeof row[language] === 'string') table[source] = row[language];
  }
  return table;
};

export const dictionaryFor = (language) => Object.assign({}, ...MATRICES.map((matrix) => transpose(matrix, language)));

export const countRows = () => MATRICES.reduce((total, matrix) => total + Object.keys(matrix || {}).length, 0);

