// Series → brand cross-reference used to label catalogue products.
// Only series codes that are unambiguous in the trade are listed; anything else returns null
// so the card falls back to the plain model instead of guessing a brand.
//
// Many supplier listings paste several codes into one field (part number + port size + voltage
// + the machine the part fits). Tokens that carry no brand information are ignored, so the one
// real part number still decides the brand.

const SERIES = [
  // Hydraulic pumps
  [/(^|\b)(k3v|k5v|k7v|kvc|kmf|kpm|m2x|m5x|mx\b)/, 'Kawasaki'],
  [/(^|\b)(a10v|a11v|a4v|a4vg|a2f|a2fo|a2fm|a6v|a6vm|a7v|a8v|a20vo|aa10v|pgh|pgf|azpf|rkp)/, 'Rexroth'],
  [/^r9[0-9a-z]{6,9}$/, 'Rexroth'],
  [/(^|\b)(hpv|hpr\d|hmf|bmf|lpv)/, 'Linde'],
  [/(^|\b)(ap2d)/, 'KYB'],
  [/(^|\b)(pv2r|srg|bsg)/, 'Yuken'],
  [/(^|\b)(t6c|t6gc|t6|t7ds|t7|2520vq|3520vq|v10|v20|2520v|3520v|4535v|pvq)/, 'Eaton (Vickers)'],
  [/(^|\b)(90r|90m|51v|51c|omr|omp|oms|omt|omv|oml|mp1)/, 'Danfoss'],
  [/(^|\b)(nv\b|pvd|vdc|iph)/, 'Nachi'],

  // Hydraulic valves
  [/(^|\b)(dsg|mpw)/, 'Yuken'],
  [/^\d{2}-.*n1-50$/, 'Yuken'],
  [/(^|\b)(4we|4wre|dbw|dbet|dbds|hdbds|z2s|z2fs|m-3sew|m-sew|4wra|2frm)/, 'Rexroth'],
  [/^db[12]0-/, 'Rexroth'],
  [/(^|\b)(dg4v|cg5|dg5s)/, 'Eaton (Vickers)'],
  [/(^|\b)(d1vw|d3w|d81vw)/, 'Parker'],
  [/(^|\b)(d633)/, 'Moog'],

  // Pneumatics
  [/(^|\b)(itv|sy\d{4}|vqd|vp3|vf\d|vfr|aw\d|ac\d\d|ar\d\d)/, 'SMC'],
  [/(^|\b)(4v|3v|4s|4a|3a|2v|4m|4h|4r|xpm|hav|gv\d|2w0\d{2})/, 'AirTAC'],
  [/(^|\b)(4ga|4kb|4gd|ssd|cmk|adk)/, 'CKD'],
  [/(^|\b)(mvsc)/, 'Mindman'],
  [/(^|\b)(dnc|dsnu|dsbc|adn|mfh|dsbg|cpv|cpe|vmpa|mha|ms1h|vuvg|ms4)/, 'Festo'],
  [/(^|\b)(cdq2|cq2|mgp|mhz2|cy1|cy3|c96|cxsm|mxs|vx2\d|vq\d)/, 'SMC'],
  [/(^|\b)(35a|36a|45a|52a|55b|111b|411a|8262|8210|8215|scg353|wsnf?g353|g353a|g?551a|m551)/, 'ASCO'],

  // Refrigeration / process solenoid valves
  [/(^|\b)(evr\d|evra|ev225)/, 'Danfoss'],
  [/^\d{3}[a-z]\d{3,4}$/, 'Danfoss'],

  // Turbochargers
  [/(^|\b)(gt|gta|gtb|gtx|gtw|gtc|mgt|ta\d{2}|tb\d{2}|t25|t28|t3\/t4|t04)/, 'Garrett'],
  [/(^|\b)(he|hx|h1c|h2c|h2d|h2e|hc5)/, 'Holset'],
  [/(^|\b)(rhf|rhb|rhc|rhv|rhg|rhe)/, 'IHI'],
  [/(^|\b)(td0|te0|tf0)/, 'Mitsubishi'],
  [/(^|\b)(k03|k04|k26|k27|k29|k31|k33|k36|k50|kp\d{2}|bv\d{2}|s1b|s2b|s3b|s4b|s2\d{2}|s3\d{2}|s4\d{2}|s5\d{2})/, 'BorgWarner'],
  [/(^|\b)(ktr\d)/, 'Komatsu']
];

// Tokens that describe the connection, the supply, the nominal size or the machine the part
// fits — never the manufacturer of the part itself.
const IGNORE = [
  /^g\d+\/?\d*$/,                          // G1/8, G1/4, G2
  /^rc\d+\/?\d*$/,                         // RC1/8
  /^\d*v(dc|ac)$/,                         // 24VDC
  /^(dc|ac)\d+v$/,                         // DC24V, AC220V
  /^ng\d+$/,                               // NG6
  /^dn\d+$/,                               // DN13
  /^\d+$/,                                 // bare part numbers, bore sizes
  /^\d{5}-\d{5}$/,                        // Garrett / Mitsubishi part numbers
  /^\d{2}[a-z]-/,                         // Rexroth option block (32R-NZF02F071K)
  /^(pc|zx|ex|sk|sy|dx|ec|cat|wa|dh)\d{2,4}(-\d+)?$/,
  /^5g$/,
  /^m\d+$/                                 // M5, M8 thread size
];

const isIgnored = (token) => IGNORE.some((pattern) => pattern.test(token));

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
    if (!matched) {
      if (isIgnored(token)) continue;
      return null;
    }
    found.add(matched);
  }
  return found.size === 1 ? [...found][0] : null;
}


