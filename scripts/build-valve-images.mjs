// Converts the process control valve image set from the desktop into web-sized WebP gallery images.
// Source files stay where they are; only the derived WebP files are committed.
//   node scripts/build-valve-images.mjs

import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = 'C:\\Users\\Redmi\\Desktop\\过程控制阀';
const outRoot = join(root, 'public/assets/images/process');
const WIDTH = 900;

const plan = [
  ['abb-edp300', ['EDP300_01_main.png', 'EDP300_02_details.png', 'EDP300_03_connection.png', 'EDP300_04_features.png', 'EDP300_05_application.png', 'EDP300_06_exploded.png']],
  ['abb-tzidc-v18345', ['ABB TZIDC工业定位器产品展示-1.png', 'ABB TZIDC阀门定位器产品详解-2.png', 'ABB阀门定位器系统连接示意图-3.png', 'ABB定位器智能功能信息图-4.png', 'ABB TZIDC V18345 爆炸结构图-6.png']],
  ['siemens-sipart-ps2', ['SIPART_PS2_03_English.png', 'SIPART_PS2_04_English.png', '西门子定位器工业细节展示海报-2.png']],
  ['fisher-627', ['Fisher_627_corrected_01_main.png', 'Fisher_627_corrected_02_details.png', 'Fisher_627_corrected_03_connection.png', 'Fisher_627_corrected_04_features.png', 'Fisher_627_corrected_05_application.png', 'Fisher_627_corrected_06_exploded.png']],
  ['fisher-mr95h', ['Fisher_MR95H_01_main.png', 'Fisher_MR95H_02_details.png', 'Fisher_MR95H_03_connection.png', 'Fisher_MR95H_04_features.png', 'Fisher_MR95H_05_application.png', 'Fisher_MR95H_06_exploded.png']],
  ['fisher-v150', ['Fisher_V150_01_main.png', 'Fisher_V150_02_details.png', 'Fisher_V150_03_connection.png', 'Fisher_V150_04_features.png', 'Fisher_V150_05_application.png', 'Fisher_V150_06_exploded.png']],
  ['go-switch-73', ['GO_Switch_73_01_main.png', 'GO_Switch_73_02_details.png', 'GO_Switch_73_03_connection.png', 'GO_Switch_73_04_features.png', 'GO_Switch_73_05_application.png', 'GO_Switch_73_06_exploded.png']],
  ['category', ['工业流程控制阀及配件解决方案.png']]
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
    const name = slug === 'category' ? 'process-valves-category.webp' : `${String(index).padStart(2, '0')}.webp`;
    const info = await sharp(source)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 76, effort: 5 })
      .toFile(join(outDir, name));
    const original = (await stat(source)).size;
    before += original;
    after += info.size;
    console.log(`${(slug + '/' + name).padEnd(40)} ${(original / 1048576).toFixed(2)} MB -> ${(info.size / 1024).toFixed(0)} KB  ${info.width}x${info.height}`);
  }
}

console.log(`\nTotal: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(2)} MB`);