// Verified technical data for selected models.
// Every value below comes from published series documentation for the model family;
// nothing is estimated. Models without published data keep "confirm on request".
// Brand names are intentionally not printed on the site — only model designations.

export const PRODUCT_SPECS = {
  // Axial piston pumps — open circuit, swash plate, tandem
  k5v80: [
    ['Pump type', 'Swash-plate axial piston pump, open circuit, tandem'],
    ['Displacement', '80 cm³/rev per pump unit'],
    ['Rated pressure', '34.3 MPa (343 bar)'],
    ['Peak pressure', '39.2 MPa (392 bar)'],
    ['Max self-priming speed', '2,460 rpm']
  ],
  k3v63dt: [
    ['Pump type', 'Swash-plate axial piston pump, open circuit, tandem'],
    ['Displacement', '63 cm³/rev per pump unit'],
    ['Rated pressure', '34.3 MPa (343 bar)'],
    ['Peak pressure', '39.2 MPa (392 bar)'],
    ['Max self-priming speed', '2,650 rpm']
  ],
  k3v112dt: [
    ['Pump type', 'Swash-plate axial piston pump, open circuit, tandem'],
    ['Displacement', '117 cm³/rev per pump unit'],
    ['Rated pressure', '34.3 MPa (343 bar)'],
    ['Peak pressure', '39.2 MPa (392 bar)'],
    ['Max self-priming speed', '2,360 rpm']
  ],
  a11vo130: [
    ['Pump type', 'Variable displacement axial piston pump, swash plate'],
    ['Displacement', '130 cm³/rev max (0 cm³/rev min)'],
    ['Rated pressure', '350 bar'],
    ['Peak pressure', '400 bar'],
    ['Max speed', '2,100 rpm at full displacement · 2,500 rpm at reduced displacement'],
    ['Flow at max speed', '273 L/min'],
    ['Power at 350 bar', '159 kW'],
    ['Weight (approx.)', '66 kg']
  ],

  // Internal gear pump, fixed displacement
  pgh42xr900086356: [
    ['Pump type', 'Internal gear pump, fixed displacement, gap compensated'],
    ['Frame size', '4'],
    ['Displacement', '20.1 cm³/rev (020) · 25.3 cm³/rev (025)'],
    ['Max operating pressure', '350 bar'],
    ['Max flow (size 020, 1,450 rpm)', '28.9 L/min'],
    ['Min speed', '200 rpm'],
    ['Mounting', '2-hole flange, ISO 3019-1']
  ],

  // Hydraulic directional valve
  dsg013c2d24n150: [
    ['Valve type', 'Solenoid operated directional valve, size 01 (1/8)'],
    ['Max flow', '63 L/min'],
    ['Max operating pressure', '31.5 MPa (315 bar)'],
    ['Max tank-line back pressure', '21 MPa'],
    ['Coil voltage', 'DC 24 V'],
    ['Mass (approx.)', '2.2 kg']
  ],

  // Pilot operated check modular valve
  mpw01240: [
    ['Valve type', 'Pilot operated check modular valve, A and B lines'],
    ['Size / port', '01 · 1/8'],
    ['Max operating pressure', '31.5 MPa (315 bar)'],
    ['Max flow', '35 L/min'],
    ['Cracking pressure', '0.2 MPa'],
    ['Mass (approx.)', '1.2 kg']
  ],

  // Pneumatic NAMUR solenoid valve
  '4m31008': [
    ['Valve function', '5/2-way, single solenoid, spring return, NAMUR interface'],
    ['Port size', '1/4"'],
    ['Working pressure', '0.15–0.8 MPa (21–114 psi)'],
    ['Proof pressure', '1.2 MPa (175 psi)'],
    ['Working temperature', '−20 to 70 °C'],
    ['Max frequency', '4 cycles/s (no load)'],
    ['Body material', 'Aluminium alloy'],
    ['Mass (approx.)', '310 g']
  ],

  // ISO standard pneumatic cylinder
  gse80: [
    ['Cylinder standard', 'ISO 15552 / VDMA 24562'],
    ['Bore', '80 mm'],
    ['Action', 'Double acting'],
    ['Working pressure', '0.15–1.0 MPa (1.5–10 bar)'],
    ['Working medium', 'Air filtered through 40 μm element'],
    ['Cushioning', 'Adjustable both ends']
  ]
};

const specKey = (model) => String(model || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const specsForModel = (model) => PRODUCT_SPECS[specKey(model)] || [];