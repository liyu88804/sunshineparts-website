import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('..', 'sunshineparts-website');
const IMP = path.join(ROOT, 'src', 'catalog-import.js');
const CUR = path.join(ROOT, 'src', 'catalog.js');

const VOCAB = ['hydraulic axial piston pump', 'hydraulic radial piston pump', 'pneumatic namur solenoid valve', 'pneumatic soft start valve',
  'pneumatic directional valve', 'pneumatic control valve', 'hydraulic directional valve', 'hydraulic control valve',
  'pneumatic air cylinder', 'roundline pneumatic cylinder', 'rodless pneumatic cylinder', 'pneumatic rotary actuator',
  'hydraulic pump assembly', 'mobile hydraulic pump', 'axial piston pump', 'radial piston pump', 'hydraulic piston pump',
  'hydraulic vane pump', 'hydraulic pilot gear pump', 'internal gear hydro rotary pump', 'internal gear hydro pump',
  'internal gear pump', 'gear pump', 'turbocharger assembly', 'pneumatic solenoid valve', 'namur solenoid valve',
  'solenoid valve', 'proportional valve', 'servo valve', 'directional valve', 'control valve', 'check valve',
  'flow control valve', 'pilot valve', 'air pilot valve', 'soft start valve', 'start valve', 'pneumatic valve',
  'mechanical pneumatic valve', 'pneumatic actuator', 'rotary actuator', 'pneumatic cylinder', 'air cylinder',
  'vane pump', 'piston pump', 'hydraulic pump', 'pump assembly', 'turbocharger', 'assembly', 'valve', 'pump', 'cylinder', 'actuator', 'motor'];

const STOP = new Set(['for', 'and', 'of', 'the', 'a', 'an', 'with']);
const titleCase = (s) => s.split(' ').map((w) => STOP.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

const canonicalType = (body) => {
  const lower = (body || '').toLowerCase().replace(/\s+/g, ' ');
  let best = null;
  for (const p of VOCAB) if (lower.includes(p) && (!best || p.split(' ').length > best.split(' ').length)) best = p;
  return best ? titleCase(best) : null;
};

const cleanApp = (raw) => {
  let a = (raw || '').replace(/\s+/g, ' ').trim().replace(/^(?:and|&|,)\s*/i, '').replace(/[.;,]+$/, '');
  a = a.replace(/\band\b\s*$/i, '').trim();
  const w = a.split(' ');
  if (w.length > 8) a = w.slice(0, 8).join(' ');
  return a ? a.toLowerCase() : '';
};

const buildName = (rawName, model) => {
  let body = (rawName || '').replace(/\s+/g, ' ').trim();
  const parts = body.split(/\s+for\s+/i);
  body = parts[0];
  let app = cleanApp(parts.slice(1).join(' for '));
  if (model) body = body.replace(new RegExp(model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' ');
  let type = canonicalType(body);
  if (!type) type = canonicalType(rawName);
  if (!type) {
    const words = body.split(/\s+/).filter(Boolean);
    type = titleCase(words.slice(-2).join(' ')) || 'Industrial Component';
  }
  if (type === 'Motor') type = /swing|rotation/i.test(body) ? 'Hydraulic Swing Motor' : 'Hydraulic Motor';
  if (type === 'Pump') type = 'Hydraulic Pump';
  if (type === 'Valve') type = 'Hydraulic Valve';
  let out = type;
  if (app && (out.length + app.length) <= 74) out += ` for ${app}`;
  return out.replace(/\s+/g, ' ').trim();
};

const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const likeModel = (m) => /[0-9]/.test(m) || /^[a-z]{1,4}[- ]?\d/i.test(m) || m.length <= 14;

const deriveFamily = (name) => {
  const c = String(name || '').split(/\s+for\s+/i)[0].toLowerCase();
  if (/turbocharger/.test(c)) return 'Turbocharger';
  if (/solenoid/.test(c)) return 'Solenoid Valves';
  if (/pneumatic/.test(c) && /valve/.test(c)) return 'Pneumatic Valves';
  if (/cylinder|actuator/.test(c)) return 'Cylinders';
  if (/valve/.test(c)) return 'Valves';
  if (/pump/.test(c)) return 'Pumps';
  if (/motor/.test(c)) return 'Motors';
  return 'Valves';
};

// ---------- load imported ----------
const impSrc = fs.readFileSync(IMP, 'utf8');
const head = impSrc.slice(0, impSrc.indexOf('['));
const imported = JSON.parse(impSrc.slice(impSrc.indexOf('['), impSrc.lastIndexOf(']') + 1));

// ---------- transform groups ----------
const stats = { groupsIn: imported.length, mergedGroups: 0, droppedGroups: 0, renamedVariantFields: 0, familyChanges: {} };

const mapped = imported.map((g, i) => {
  const variants = (g.variants && g.variants.length ? g.variants : [{ model: g.model, name: g.name, price: g.price, moq: g.moq }])
    .map((v) => {
      const realModel = !!(v.model && v.model.trim()) && likeModel(v.model.trim()) ? v.model.trim() : (v.model || '');
      return { ...v, model: realModel, name: buildName(v.name || g.name, realModel) };
    })
    .filter((v, index, list) => list.findIndex((other) => (norm(other.model) || other.name) === (norm(v.model) || v.name)) === index);

  const primary = variants[0] || {};
  let model = (g.model && g.model.trim()) ? g.model.trim() : (primary.model || '');
  if (model && !likeModel(model) && !variants.some((v) => v.model === model)) model = model;

  const name = buildName(g.name, model);
  const family = deriveFamily(name);
  if (family !== g.family) stats.familyChanges[`${g.family} -> ${family}`] = (stats.familyChanges[`${g.family} -> ${family}`] || 0) + 1;

  const appMatch = name.match(/\sfor\s(.+)$/i);
  const fitIsBoilerplate = !g.fit || /^imported from product catalogue|^imported from product catalog/i.test(g.fit);
  const fit = fitIsBoilerplate
    ? (appMatch ? appMatch[1].charAt(0).toUpperCase() + appMatch[1].slice(1) : 'Industrial and mobile machinery applications')
    : g.fit;

  return {
    ...g,
    key: g.productId || `sp-${i + 1}`,
    family,
    model,
    name,
    fit,
    sourceTitle: g.sourceTitle || g.name,
    variants,
  };
});

// ---------- dedupe across groups by model ----------
const groupsByModel = new Map();
const out = [];
for (const g of mapped) {
  const k = norm(g.model);
  if (!k) { out.push(g); continue; }
  if (!groupsByModel.has(k)) { groupsByModel.set(k, g); out.push(g); continue; }
  const base = groupsByModel.get(k);
  stats.mergedGroups++;
  if ((g.gallery || []).length > (base.gallery || []).length) base.gallery = [...new Set([...(g.gallery || []), ...(base.gallery || [])])].slice(0, 6);
  else base.gallery = [...new Set([...(base.gallery || []), ...(g.gallery || [])])].slice(0, 6);
  if (!base.price && g.price) base.price = g.price;
  if (!base.moq && g.moq) base.moq = g.moq;
  const seen = new Set(base.variants.map((v) => norm(v.model) || v.name));
  for (const v of g.variants) {
    const vk = norm(v.model) || v.name;
    if (!seen.has(vk)) { base.variants.push(v); seen.add(vk); }
  }
  base.mergedFrom = (base.mergedFrom || 0) + 1;
}

// ---------- disambiguate identical names without a model ----------
const QUALIFIERS = [
  [/double acting|double-acting/i, 'Double Acting'],
  [/single acting|single-acting/i, 'Single Acting'],
  [/spring return|spring-return/i, 'Spring Return'],
  [/rotary/i, 'Rotary'],
];
let disambig = 0;
const byName = new Map();
for (const g of out) if (!g.model) { const l = byName.get(g.name) || []; l.push(g); byName.set(g.name, l); }
for (const [name, list] of byName) {
  if (list.length < 2) continue;
  const used = new Set([name]);
  for (const g of list.slice(1)) {
    const src = `${g.sourceTitle || ''} ${(g.variants || []).map((v) => v.name).join(' ')}`;
    let applied = false;
    for (const [re, word] of QUALIFIERS) {
      if (!re.test(src)) continue;
      const candidate = name.replace(/^/, `${word} `);
      if (candidate === name || used.has(candidate)) continue;
      g.name = candidate;
      used.add(candidate);
      disambig++;
      applied = true;
      break;
    }
    if (!applied) g.duplicateName = true;
  }
}
const finalCount = new Map();
for (const g of out) if (!g.model) finalCount.set(g.name, (finalCount.get(g.name) || 0) + 1);
const residualDupNames = [...finalCount.values()].filter((c) => c > 1).length;

// ---------- merge remaining model-less duplicates that share an identical name ----------
const mergedByName = new Map();
const finalGroups = [];
let mergedNoModel = 0;
for (const g of out) {
  if (g.model) { finalGroups.push(g); continue; }
  const hit = mergedByName.get(g.name);
  if (!hit) { mergedByName.set(g.name, g); finalGroups.push(g); continue; }
  mergedNoModel++;
  hit.gallery = [...new Set([...(hit.gallery || []), ...(g.gallery || [])])].slice(0, 6);
  if (!hit.price && g.price) hit.price = g.price;
  if (!hit.moq && g.moq) hit.moq = g.moq;
  hit.mergedFrom = (hit.mergedFrom || 0) + 1;
  const seen = new Set(hit.variants.map((v) => norm(v.model) || v.name));
  for (const v of g.variants) {
    const vk = norm(v.model) || v.name;
    if (!seen.has(vk)) { hit.variants.push(v); seen.add(vk); }
  }
}
out.length = 0;
out.push(...finalGroups);
delete stats.residualDupNames;
stats.mergedNoModel = mergedNoModel;
stats.residualDupNames = residualDupNames;

// ---------- sort: real models first, then family ----------
out.sort((a, b) => {
  const am = a.model ? 0 : 1, bm = b.model ? 0 : 1;
  if (am !== bm) return am - bm;
  return String(a.family).localeCompare(String(b.family));
});

// ---------- write imported ----------
const impOut = `${head}${JSON.stringify(out)};\n`;
fs.writeFileSync(IMP, impOut, 'utf8');

// ---------- curated catalog.js ----------
const curSrc = fs.readFileSync(CUR, 'utf8');
const startMark = 'export const products = [';
const s = curSrc.indexOf(startMark);
const arrStart = curSrc.indexOf('[', s);
const e = curSrc.indexOf('];', arrStart);
let curStats = { count: 0, renamed: 0 };
if (s >= 0 && e > arrStart) {
  const literal = curSrc.slice(arrStart, e + 1);
  let arr = null;
  try { arr = eval(literal); } catch (err) { console.error('catalog.js parse failed:', err.message); }
  if (Array.isArray(arr)) {
    curStats.count = arr.length;
    for (const item of arr) {
      const before = item.name;
      const model = (item.model || '').trim();
      item.name = buildName(before, model);
      item.family = deriveFamily(item.name);
      item.key = item.key || `curated-${norm(model) || arr.indexOf(item)}`;
      if (item.name !== before) curStats.renamed++;
    }
    const newSrc = curSrc.slice(0, arrStart) + JSON.stringify(arr) + curSrc.slice(e + 1);
    fs.writeFileSync(CUR, newSrc, 'utf8');
  }
}

console.log(JSON.stringify({
  groupsIn: stats.groupsIn,
  groupsOut: out.length,
  mergedGroups: stats.mergedGroups,
  withModel: out.filter((g) => g.model).length,
  withoutModel: out.filter((g) => !g.model).length,
  familyChanges: stats.familyChanges,
  curated: curStats,
  sample: out.slice(0, 5).map((g) => ({ key: g.key, model: g.model, name: g.name })),
  sampleNoModel: out.filter((g) => !g.model).slice(0, 4).map((g) => ({ key: g.key, name: g.name })),
}, null, 2));