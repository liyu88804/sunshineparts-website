// Converts the customer instrument image set into site-ready WebP at 900 px,
// one folder per model: public/assets/images/instruments/<slug>/01..06.webp
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE = 'C:\\Users\\Redmi\\Desktop\\工业仪表';
const OUT = path.resolve('public/assets/images/instruments');

const SETS = [
  ['1208', 'Rosemount_1208'],
  ['2088g', 'Rosemount_2088G'],
  ['21202130', 'Rosemount_2120_2130'],
  ['3051sf', 'Rosemount_3051SF'],
  ['5300', 'Rosemount_5300'],
  ['5408', 'Rosemount_5408'],
  ['644', 'Rosemount_644'],
  ['8600d', 'Rosemount_8600D'],
  ['8750w', 'Rosemount_8750W']
];

const convert = async (input, output, width = 900) => {
  await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toFile(output);
  const { size } = await stat(output);
  return size;
};

let totalIn = 0;
let totalOut = 0;

for (const [slug, prefix] of SETS) {
  const files = (await readdir(SOURCE))
    .filter((name) => name.startsWith(`${prefix}_`) && name.endsWith('.png'))
    .sort();
  const dir = path.join(OUT, slug);
  await mkdir(dir, { recursive: true });
  let index = 0;
  for (const file of files) {
    index += 1;
    const from = path.join(SOURCE, file);
    const to = path.join(dir, `${String(index).padStart(2, '0')}.webp`);
    totalIn += (await stat(from)).size;
    totalOut += await convert(from, to);
  }
  console.log(`${slug}: ${index} images`);
}

await mkdir(path.join(OUT, 'category'), { recursive: true });
const categorySource = path.join(SOURCE, 'Rosemount_3051SF_01_main.png');
totalIn += (await stat(categorySource)).size;
totalOut += await convert(categorySource, path.join(OUT, 'category', 'industrial-instruments-category.webp'), 1200);

console.log(`total ${(totalIn / 1024 / 1024).toFixed(2)} MB -> ${(totalOut / 1024 / 1024).toFixed(2)} MB`);