// Converts the wind power poster set the customer dropped on the desktop into web-sized WebP
// gallery images. Posters stay untouched; only the derived WebP files are committed.
//   node scripts/build-wind-images.mjs

import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = 'C:\\Users\\Redmi\\Desktop\\风力发电机';
const outRoot = join(root, 'public/assets/images/wind');
const WIDTH = 1000;

const plan = [
  ['10kw-hawt', ['01_Product_Overview.png', '02_Product_Details.png', '03_Product_Structure.png', '04_Product_Applications.png', '05_System_Connection.png', '06_Key_Features.png']],
  ['5kw-hawt', ['101_Product_Overview (1).png', '101_Product_Overview (2).png']],
  ['20kw-hawt', ['501_Product_Overview (1).png', '501_Product_Overview (2).png']],
  ['50kw-hawt', ['601_Product_Overview (1).png', '601_Product_Overview (2).png']],
  ['h-type-vawt', ['701_Product_Overview (1).png', '701_Product_Overview (2).png']],
  ['helical-vawt', ['801_Product_Overview (1).png', '801_Product_Overview (2).png']],
  ['5kw-vawt-mppt', ['1101_Product_Overview (1).png', '1101_Product_Overview (2).png']],
  ['1-10kw-vawt', ['1201_Product_Overview (1).png', '1201_Product_Overview (2).png']],
  ['500w-5kw-pmsg', ['11101_Product_Overview (1).png', '11101_Product_Overview (2).png']],
  ['disc-pmdg', ['001_Product_Overview (1).png', '001_Product_Overview (2).png']],
  ['category', ['风力发电机应用方案信息图.png']]
];

let before = 0;
let after = 0;

for (const [slug, files] of plan) {
  const outDir = slug === 'category' ? outRoot : join(outRoot, slug);
  await mkdir(outDir, { recursive: true });
  let index = 0;
  for (const file of files) {
    const source = join(sourceDir, file);
    try {
      await stat(source);
    } catch {
      console.log(`skip (missing): ${slug}/${file}`);
      continue;
    }
    index += 1;
    const name = slug === 'category' ? 'wind-power-category.webp' : `${String(index).padStart(2, '0')}.webp`;
    const target = join(outDir, name);
    const info = await sharp(source)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 76, effort: 5 })
      .toFile(target);
    const original = (await stat(source)).size;
    before += original;
    after += info.size;
    console.log(`${(slug + '/' + name).padEnd(42)} ${(original / 1048576).toFixed(2)} MB -> ${(info.size / 1024).toFixed(0)} KB  ${info.width}x${info.height}`);
  }
}

console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(2)} MB`);