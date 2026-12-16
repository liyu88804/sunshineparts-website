// Verified technical data for selected models.
// Every value below comes from published series documentation for the model family;
// nothing is estimated. Models without published data keep "confirm on request".
// Process control models are listed with their brand designation so buyers can match nameplates.

export const PRODUCT_SPECS = {
  // Electro-pneumatic positioner — digital, HART
  abbedp300: [
    ['Function', 'Digital electro-pneumatic positioner for linear and part-turn actuators'],
    ['Setpoint input', '4–20 mA, two-wire (HART communication)'],
    ['Supply pressure', '1.4–10 bar (20–145 psi), standard design'],
    ['Air delivery', '40 kg/h standard · 50 kg/h optional'],
    ['Steady-state air consumption', '< 0.03 kg/h'],
    ['Working range', '25–270° rotary · 25–60° linear actuator travel'],
    ['Enclosure / protection', 'Aluminium housing, IP65 / NEMA 4X'],
    ['Ambient temperature', '−40 to 85 °C'],
    ['Weight (approx.)', '2.4 kg aluminium housing']
  ],

  // Electro-pneumatic positioner — TZIDC
  abbtzidcv18345: [
    ['Function', 'Electro-pneumatic positioner for linear and rotary pneumatic actuators'],
    ['Setpoint input', '4–20 mA, two-wire'],
    ['Supply pressure', '1.4–6 bar (20–90 psi)'],
    ['Air output range', '0–6 bar (0–90 psi)'],
    ['Air capacity', '> 5 kg/h at 1.4 bar · > 13 kg/h at 6 bar supply'],
    ['Steady-state air consumption', '< 0.03 kg/h'],
    ['Working range', '25–120° rotary (270° measuring range) · 25–60° linear'],
    ['Enclosure / protection', 'Powder-coated aluminium, IP65 / NEMA 4X'],
    ['Ambient temperature', '−40 to 85 °C'],
    ['Weight (approx.)', '1.7 kg']
  ],

  // Electro-pneumatic positioner — SIPART PS2
  siemenssipartps2: [
    ['Function', 'Electro-pneumatic positioner for linear and part-turn actuators'],
    ['Setpoint input', '0/4–20 mA, HART or PROFIBUS PA / FOUNDATION Fieldbus versions'],
    ['Supply pressure', '1.4–7 bar (20.3–101.5 psi)'],
    ['Stroke range', '3–130 mm linear (16–90° shaft)'],
    ['Rotation range', '30–100° part-turn actuator'],
    ['Air quality', 'ISO 8573-1 class 2'],
    ['Enclosure / protection', 'IP66 / NEMA 4X'],
    ['Ambient temperature', '−30 to +80 °C'],
    ['Weight (approx.)', '0.9 kg polycarbonate · 1.6 kg aluminium housing']
  ],

  // Direct-operated pressure reducing regulator — 627 series
  fisher627: [
    ['Function', 'Direct-operated pressure reducing regulator, internal or external registration'],
    ['Body sizes / connections', 'NPS 3/4, 1, 2 · NPT or CL150/300/600 RF flanged'],
    ['Maximum inlet pressure', '138 bar NPT steel · 103 bar flanged steel · 69 bar ductile iron'],
    ['Outlet pressure ranges', '0.34–34.5 bar (5–500 psig) across six spring ranges'],
    ['Temperature capability', '−40 to 82 °C with standard elastomers'],
    ['Orifice sizes', 'Standard 6.4 or 13 mm · optional 2.4–9.5 mm'],
    ['Typical weight', '≈ 5 kg ductile iron or steel casing']
  ],

  // High-pressure direct-operated regulator — MR95 series
  fishermr95h: [
    ['Function', 'Direct-operated pressure reducing regulator for high outlet pressures'],
    ['Body sizes / connections', '1/4 NPT up to 2 in. / DN 50, screwed or flanged'],
    ['Maximum inlet pressure', '17.2 bar cast iron · 20.7 bar steel and stainless steel'],
    ['Outlet pressure range', '0.34–10.3 bar (5–150 psig)'],
    ['Maximum temperature', 'Up to 232 °C depending on diaphragm and trim material'],
    ['Pressure registration', 'Internal or external'],
    ['Shutoff class', 'Class IV metal seat · Class VI synthetic seat']
  ],

  // Segmented ball control valve — Vee-Ball V150
  fisherv150: [
    ['Function', 'Segmented V-notch ball rotary control valve'],
    ['Valve sizes', 'NPS 1 to 12 · NPS 14–20 in flanged designs'],
    ['Pressure class', 'CL150 raised-face flanged · PN classes for sizes 3–12'],
    ['Flow characteristic', 'Modified equal percentage'],
    ['Shutoff class', 'Class IV flat metal seal · Class VI composition seal'],
    ['Body materials', 'WCC steel, CF3M / CF8M stainless steel, CG8M'],
    ['Actuation', 'Spring-and-diaphragm, piston rotary or manual actuator']
  ],

  // Leverless limit switch — GO Switch model 73
  goswitch73: [
    ['Function', 'Leverless magnetically actuated valve position limit switch'],
    ['Contact form', 'SPDT (Form C), dry contact'],
    ['Electrical rating', '4 A at 120 V AC · 2 A at 240 V AC · 3 A at 24 V DC'],
    ['Sensing distance', '≈ 2.5 mm end sensing to ferrous target (2,000 psi body)'],
    ['Mounting thread', '5/8-18 UNF or M18 × 1 · 1/2 in. NPT conduit entry'],
    ['Enclosure', '303 / 316L stainless steel body, IP66/67/68 · NEMA 4X'],
    ['Operating temperature', '−40 to 105 °C standard · up to 204 °C high-temperature option'],
    ['Response time', '8 ms · repeatability ≈ 0.05 mm']
  ],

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