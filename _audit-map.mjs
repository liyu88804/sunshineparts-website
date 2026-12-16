import { readFile, writeFile } from 'node:fs/promises';
import { brandForModel } from './src/catalog-brands.js';
const raw = await readFile('src/catalog-import.js', 'utf8');
const list = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
const stats = {}; const unmapped = [];
for (const i of list) {
  const b = brandForModel(i.family, i.model);
  const key = `${i.family} => ${b || '(none)'}`;
  stats[key] = (stats[key] || 0) + 1;
  if (!b) unmapped.push(`${i.family}\t${i.model}\t${i.name}`);
}
console.log(Object.entries(stats).sort().map(([k,v])=>`${v}\t${k}`).join('\n'));
console.log('mapped:', list.length - unmapped.length, '/', list.length);
await writeFile('C:/Users/Redmi/Doubao/chats/2026-12-14/new-chat/repo-check/_audit/unmapped.txt', unmapped.join('\n'));
