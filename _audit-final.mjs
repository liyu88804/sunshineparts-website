import { readFile, writeFile } from 'node:fs/promises';
import { brandForModel } from './src/catalog-brands.js';
const raw = await readFile('src/catalog-import.js', 'utf8');
const imported = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
const { processControlProducts } = await import('./src/catalog-process.js');
const curated = [{ family: 'Pumps', model: 'K5V80' }];
const all = [...imported, ...processControlProducts];
let branded = 0; const missing = [];
for (const p of all) { const b = p.brand || brandForModel(p.family, p.model); if (b) branded++; else missing.push(`${p.family}\t${p.model || '(no model)'}\t${p.name}`); }
console.log(`branded ${branded} / ${all.length}`);
const noModel = missing.filter(m => m.split('\t')[1] === '(no model)').length;
console.log(`missing = ${missing.length}, of which no model code = ${noModel}, has code but unknown = ${missing.length - noModel}`);
const byFam = {};
for (const m of missing) { const f = m.split('\t')[0]; byFam[f] = (byFam[f]||0)+1; }
console.log(byFam);
await writeFile('C:/Users/Redmi/Doubao/chats/2026-12-14/new-chat/repo-check/_audit/needs-brand.txt', missing.join('\n'));
