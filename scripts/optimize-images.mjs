// One-off image optimization: the hero banners and category visuals were
// multi-megabyte PNGs used as decoration and card images. Convert them to WebP
// at a sane width, keep the PNGs on disk for reference, and report the savings.
//   node scripts/optimize-images.mjs

import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(root, 'docs/asset-originals');
const outDir = join(root, 'public/assets/images');
const MAX_WIDTH = 1600;

const targets = [
  'original-banner-power.png',
  'original-banner-solutions.png',
  'original-banner-quality.png',
  'inspection-workflow-v1.png',
  'category-pump-representative.png',
  'category-hydraulic-valve-representative.png',
  'category-cylinder-representative.png',
  'category-pneumatic-valve-representative.png',
  'homepage-banner-01.jpg',
  'homepage-banner-02.jpg',
  'homepage-banner-03.jpg'
];

let before = 0;
let after = 0;

for (const file of targets) {
  const source = join(imagesDir, file);
  try {
    await stat(source);
  } catch {
    console.log(`skip (missing): ${file}`);
    continue;
  }
  const target = join(outDir, file.replace(/\.(png|jpe?g)$/i, '.webp'));
  const info = await sharp(source)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toFile(target);
  const original = (await stat(source)).size;
  before += original;
  after += info.size;
  console.log(`${file.padEnd(46)} ${(original / 1048576).toFixed(2)} MB -> ${(info.size / 1024).toFixed(0)} KB`);
}

if (before) console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(2)} MB`);
