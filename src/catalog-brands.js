// Series → brand cross-reference used to label catalogue products.
// Only series codes that are unambiguous in the trade are listed; anything else returns null
// so the card falls back to the plain model instead of guessing a brand.

const SERIES = [
  // Hydraulic pumps
  [/(^|\b)(k3v|k5v|k7v|kvc|kmf|kpm|m2x|m5x|mx\b)/, 'Kawasaki'],
  [/(^|\b)(a10v|a11v|a4v|a4vg|a2f|a2fo|a2fm|a6v|a6vm|a7v|a8v|a20vo|aa10v|pgh|pgf|azpf|rkp)/, 'Rexroth'],
  [/^r9\d{7}$/, 'Rexroth'],
  [/(^|\b)(hpv|hpr|hmf|bmf|lpv)/, 'Linde'],
  [/(^|\b)(ap2d)/, 'KYB'],
  [/(^|\b)(pv2r|srg|bsg)/, 'Yuken'],
  [/(^|\b)(t6c|t6gc|t6|t7ds|t7|2520vq|3520vq|v10|v20|2520v|3520v|4535v|pvq)/, 'Eaton (Vickers)'],
  [/(^|\b)(90r|90m|51v|51c|omr|omp|oms|omt|omv|oml|mp1)/, 'Danfoss'],
  [/(^|\b)(nv\b|pvd|vdc|iph)/, 'Nachi'],

  // Hydraulic valves
  [/(^|\b)(dsg|mpw)/, 'Yuken'],
  [/(^|\b)(4we|4wre|dbw|dbet|dbds|z2s|z2fs|m-3sew|m-sew|4wra)/, 'Rexroth'],
  [/(^|\b)(dg4v|cg5|dg5s)/, 'Eaton (Vickers)'],
  [/(^|\b)(d1vw|d3w)/, 'Parker'],

  // Pneumatics
  [/(^|\b)(itv|sy\d|vqd|vp3|vf\d|vfr|aw\d|ac\d\d|ar\d\d)/, 'SMC'],
  [/(^|\b)(4v|3v|4s|4a|3a|2v|4m|4h|4r|xpm|hav|gv\d)/, 'AirTAC'],
  [/(^|\b)(4ga|4kb|4gd|ssd|cmk|adk)/, 'CKD'],
  [/(^|\b)(dnc|dsnu|dsbc|adn|mfh|dsbg|cpv|cpe|vmpa|mha|ms1h|vuvg|ms4)/, 'Festo'],
  [/(^|\b)(cdq2|cq2|mgp|mhz2|cy1|cy3|c96|cxsm|mxs)/, 'SMC'],
  [/(^|\b)(35a|45a|52a|55b|111b|411a|8262|8210|8215)/, 'ASCO'],

  // Turbochargers
  [/(^|\b)(gt|gta|gtb|gtx|gtw|gtc|t25|t28|t3\/t4|t04)/, 'Garrett'],
  [/(^|\b)(he|hx|h1c|h2c|h2d|h2e|hc5)/, 'Holset'],
  [/(^|\b)(rhf|rhb|rhc|rhv|rhg)/, 'IHI'],
  [/(^|\b)(td0|tf0)/, 'Mitsubishi'],
  [/(^|\b)(k03|k04|k27|k29|k31|k33|k36|s1b|s2b|s3b|s4b)/, 'BorgWarner'],

  // Refrigeration / process
  [/(^|\b)(evr|evra|evr2)/, 'Danfoss'],
  [/^\d{3}f\d{3,4}$/, 'Danfoss']
];

export function brandForModel(family, model) {
  const text = String(model || '').toLowerCase().trim();
  if (!text) return null;
  const tokens = text.split(',').map((token) => token.trim()).filter(Boolean);
  if (!tokens.length) return null;
  const found = new Set();
  for (const token of tokens) {
    let matched = null;
    for (const [pattern, brand] of SERIES) {
      if (pattern.test(token)) { matched = brand; break; }
    }
    if (!matched) return null;
    found.add(matched);
  }
  return found.size === 1 ? [...found][0] : null;
}