// Image weight pass.
//
// 1. The hero banners and category visuals were multi-megabyte PNGs used as
//    decoration and card images. Convert them to WebP at the width they are
//    actually displayed at (2x of the CSS box), keeping the PNGs in
//    docs/asset-originals for reference.
// 2. The product grid shows 800x800 gallery covers in ~212px slots, so build a
//    424px card variant next to each cover and let the grid use it.
// 3. The header/footer logo ships as a WebP built from the PNG master.
//
//   node scripts/optimize-images.mjs
// Safe to re-run: originals are only rebuilt from docs/asset-originals, card
// variants only when the cover is newer, the logo only when the PNG changes.

import sharp from 'sharp';
import { readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const imagesDir = join(root, 'docs/asset-originals');
const outDir = join(root, 'public/assets/images');
const galleryDir = join(outDir, 'product-gallery');

// width = 2x the widest CSS box the image is rendered in.
const targets = [
  ['original-banner-power.png', 1280],
  ['original-banner-solutions.png', 1280],
  ['original-banner-quality.png', 1280],
  ['inspection-workflow-v1.png', 1312],
  ['category-pump-representative.png', 1280],
  ['category-hydraulic-valve-representative.png', 1280],
  ['category-cylinder-representative.png', 1280],
  ['category-pneumatic-valve-representative.png', 1280],
  ['homepage-banner-01.jpg', 1280],
  ['homepage-banner-02.jpg', 1280],
  ['homepage-banner-03.jpg', 1280]
];

let before = 0;
let after = 0;

for (const [file, width] of targets) {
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
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 })
    .toFile(target);
  const original = (await stat(source)).size;
  before += original;
  after += info.size;
  console.log(`${file.padEnd(46)} ${(original / 1048576).toFixed(2)} MB -> ${(info.size / 1024).toFixed(0)} KB`);
}

if (before) console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(2)} MB`);

// --- product card variants ---------------------------------------------------
const covers = [];
const walk = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name === '01.webp') covers.push(full);
  }
};

try {
  await stat(galleryDir);
  await walk(galleryDir);
} catch {
  console.log('skip card variants: no product-gallery directory');
}

let made = 0;
let reused = 0;
let cardBytes = 0;
for (const cover of covers) {
  const target = cover.replace(/01\.webp$/, '01-card.webp');
  let needsBuild = true;
  try {
    const [sourceStat, targetStat] = await Promise.all([stat(cover), stat(target)]);
    needsBuild = sourceStat.mtimeMs > targetStat.mtimeMs;
  } catch {
    needsBuild = true;
  }
  if (needsBuild) {
    const buffer = await sharp(cover)
      .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 72, effort: 4 })
      .toBuffer();
    await writeFile(target, buffer);
    made += 1;
  } else {
    reused += 1;
  }
  cardBytes += (await stat(target)).size;
}

if (covers.length) {
  console.log(`\nCard variants: ${covers.length} covers, built ${made}, reused ${reused}, average ${(cardBytes / covers.length / 1024).toFixed(1)} KB`);
}

// --- logo --------------------------------------------------------------------
const logoPng = join(outDir, 'sunshine-parts-mark.png');
const logoWebp = join(outDir, 'sunshine-parts-mark.webp');
try {
  const [pngStat, webpStat] = await Promise.all([stat(logoPng), stat(logoWebp).catch(() => null)]);
  if (!webpStat || pngStat.mtimeMs > webpStat.mtimeMs) {
    const info = await sharp(logoPng).resize({ width: 256 }).webp({ quality: 92 }).toFile(logoWebp);
    console.log(`Logo: ${(pngStat.size / 1024).toFixed(1)} KB PNG -> ${(info.size / 1024).toFixed(1)} KB WebP`);
  }
} catch {
  console.log('skip logo: no PNG master');
}
