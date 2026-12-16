import { readFile, writeFile } from 'node:fs/promises';
const raw = await readFile('src/catalog-import.js', 'utf8');
const list = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
console.log('total', list.length);
const fam = {}; for (const i of list) fam[i.family] = (fam[i.family] || 0) + 1;
console.log(fam);
await writeFile('C:/Users/Redmi/Doubao/chats/2026-12-14/new-chat/repo-check/_audit/models.txt', list.map(i => `${i.family}\t${i.model}`).join('\n'));
console.log('written');
