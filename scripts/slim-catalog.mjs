// Strips runtime-unused, byte-heavy fields from src/catalog-import.js.
// Kept fields are everything the app actually reads; removed fields were only
// bookkeeping from the source scrape (marketplace URL, image URL, visual grouping,
// source category name, marketplace product id).
// Run: node scripts/slim-catalog.mjs --write
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const target = resolve('src/catalog-import.js');
const DROP = ['sourceUrl', 'sourceImage', 'visualGroup', 'catalogCategory', 'productId'];

const before = readFileSync(target, 'utf8');
const module = await import(`${pathToFileURL(target).href}?v=${Date.now()}`);
const items = module.importedProducts;

const strip = (row) => {
  const next = { ...row };
  DROP.forEach((field) => { delete next[field]; });
  return next;
};

const slim = items.map((item) => {
  const copy = strip(item);
  if (Array.isArray(item.variants) && item.variants.length) {
    copy.variants = item.variants.map(strip);
  }
  return copy;
});

// Guard: nothing outside DROP may change.
const prune = (value) => {
  if (Array.isArray(value)) return value.map(prune);
  if (value && typeof value === 'object') {
    const next = {};
    Object.keys(value).sort().forEach((key) => {
      if (!DROP.includes(key)) next[key] = prune(value[key]);
    });
    return next;
  }
  return value;
};
const verify = JSON.stringify(prune(items)) === JSON.stringify(prune(slim));
if (!verify) {
  console.error('ABORT: field pruning changed something other than the dropped fields');
  process.exit(1);
}
if (slim.length !== items.length) {
  console.error('ABORT: item count changed');
  process.exit(1);
}

const body = `export const importedProducts = ${JSON.stringify(slim)};\n`;
const beforeKb = (Buffer.byteLength(before, 'utf8') / 1024).toFixed(1);
const afterKb = (Buffer.byteLength(body, 'utf8') / 1024).toFixed(1);
const variantCount = slim.reduce((total, item) => total + (item.variants?.length || 0), 0);
const familyCounts = slim.reduce((map, item) => map.set(item.family, (map.get(item.family) || 0) + 1), new Map());
const models = slim.filter((item) => String(item.model || '').trim()).length;

console.log(`items ${slim.length}, variants ${variantCount}, with model ${models}`);
console.log('families', [...familyCounts.entries()].map(([k, v]) => `${k}:${v}`).join(' '));
console.log(`size ${beforeKb} KB -> ${afterKb} KB`);

if (process.argv.includes('--write')) {
  writeFileSync(target, body, 'utf8');
  console.log('written', target);
} else {
  console.log('dry run (pass --write to save)');
}
