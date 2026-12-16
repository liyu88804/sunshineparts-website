import { readFile } from 'node:fs/promises';
const raw = await readFile('src/catalog-import.js', 'utf8');
const list = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
for (const i of [0, 60, 200, 300, 400, 500]) console.log(JSON.stringify({ family: i.family, model: list[i].model, name: list[i].name, sourceTitle: list[i].sourceTitle, fit: list[i].fit }).slice(0, 400));
const withBrandWords = list.filter(i => /rexroth|kawasaki|parker|danfoss|eaton|yuken|vickers|atos|fest|smc|airtac|nachi|linde|holset|garrett|borgwarner|siemens|abb|fisher|cummins|caterpillar/i.test(`${i.name} ${i.sourceTitle}`));
console.log('rows mentioning a brand word:', withBrandWords.length, '/', list.length);
