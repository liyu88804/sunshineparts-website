import { readFile } from 'node:fs/promises';
const raw = await readFile('src/catalog-import.js', 'utf8');
const list = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
const counts = {};
for (const i of list) {
  const tokens = String(i.model || '').split(',').map(t => t.trim()).filter(Boolean);
  if (!tokens.length) { counts['(no model)'] = (counts['(no model)']||0)+1; continue; }
  const t = tokens[0].toLowerCase();
  const m = t.match(/^[a-z]+/);
  counts[m ? m[0] : t] = (counts[m ? m[0] : t] || 0) + 1;
}
console.log('distinct alpha prefixes:', Object.keys(counts).length);
Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,90).forEach(([k,v])=>console.log(v, k));
