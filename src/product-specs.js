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
  ],

  // Wind power line-up. Values are typical configuration ranges for each power class — they are
  // reference figures, not a published data sheet, so every page repeats "confirm at quotation".
  '10kwhawt': [
    ['Rated power', '10 kW at 11 m/s'],
    ['Rotor diameter', '7.8 m'],
    ['Rotor type', 'Three-blade, upwind horizontal axis, fixed pitch'],
    ['Start-up wind speed', '3.0 m/s'],
    ['Rated wind speed', '11 m/s'],
    ['Cut-out wind speed', '25 m/s with furling / brake'],
    ['Generator', 'Direct-drive permanent magnet synchronous generator'],
    ['Electrical output', 'Three-phase AC through controller; 48 / 96 / 220 V DC charging options'],
    ['Tower', '6–12 m steel pole or lattice tower, site dependent'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  '5kwhawt': [
    ['Rated power', '5 kW at 11 m/s'],
    ['Rotor diameter', '5.6 m'],
    ['Rotor type', 'Three-blade, upwind horizontal axis, fixed pitch'],
    ['Start-up wind speed', '3.0 m/s'],
    ['Rated wind speed', '11 m/s'],
    ['Cut-out wind speed', '25 m/s with furling / brake'],
    ['Generator', 'Direct-drive permanent magnet synchronous generator'],
    ['Electrical output', 'Three-phase AC through controller; 48 / 96 / 220 V DC charging options'],
    ['Tower', '6–9 m steel pole tower, site dependent'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  '20kwhawt': [
    ['Rated power', '20 kW at 11 m/s'],
    ['Rotor diameter', '10 m'],
    ['Rotor type', 'Three-blade, upwind horizontal axis, fixed pitch'],
    ['Start-up wind speed', '3.0 m/s'],
    ['Rated wind speed', '11 m/s'],
    ['Cut-out wind speed', '25 m/s with furling / brake'],
    ['Generator', 'Direct-drive permanent magnet synchronous generator'],
    ['Electrical output', 'Three-phase AC 380 / 400 V through controller, grid-tie or off-grid'],
    ['Tower', '12–18 m steel pole or lattice tower, site dependent'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  '50kwhawt': [
    ['Rated power', '50 kW at 12 m/s'],
    ['Rotor diameter', '15 m'],
    ['Rotor type', 'Three-blade, upwind horizontal axis, fixed pitch'],
    ['Start-up wind speed', '3.0 m/s'],
    ['Rated wind speed', '12 m/s'],
    ['Cut-out wind speed', '25 m/s with pitch / brake control'],
    ['Generator', 'Permanent magnet synchronous generator'],
    ['Electrical output', 'Three-phase AC 380 / 400 V 50 Hz, grid-tie controller'],
    ['Tower', '18–30 m lattice or tube tower, site dependent'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  'htypevawt': [
    ['Rated power', '3–10 kW depending on model'],
    ['Rotor diameter', '3.0 m'],
    ['Rotor height', '3.5 m'],
    ['Rotor type', 'H-type vertical axis, three straight blades, omnidirectional'],
    ['Start-up wind speed', '2.5 m/s'],
    ['Rated wind speed', '10 m/s'],
    ['Cut-out wind speed', '25 m/s'],
    ['Generator', 'Permanent magnet synchronous generator, low speed'],
    ['Electrical output', 'Three-phase AC through controller; DC battery charging available'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  'helicalvawt': [
    ['Rated power', '1–3 kW depending on model'],
    ['Rotor diameter', '2.2 m'],
    ['Rotor height', '2.8 m'],
    ['Rotor type', 'Helical (twisted) blade vertical axis, omnidirectional'],
    ['Start-up wind speed', '2.5 m/s'],
    ['Rated wind speed', '10 m/s'],
    ['Cut-out wind speed', '25 m/s'],
    ['Generator', 'Permanent magnet synchronous generator, low speed'],
    ['Noise', 'Low-noise spiral blade profile for residential areas'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  '5kwvawtmppt': [
    ['System rated power', '5 kW wind turbine input'],
    ['Rotor type', 'Vertical axis, omnidirectional, no yaw system required'],
    ['Controller', 'MPPT wind charge controller with dump load'],
    ['Battery bank', '48 V DC, capacity sized to load profile'],
    ['Inverter', 'Off-grid inverter, 220 / 230 V AC output'],
    ['Hybrid input', 'Solar PV can be paralleled on the same battery bank'],
    ['Start-up wind speed', '2.5 m/s'],
    ['Rated wind speed', '10 m/s'],
    ['Typical loads', 'Lighting, refrigerator, TV, washing machine, small pump'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ],
  '110kwvawt': [
    ['Rated power', '1 / 2 / 3 / 5 / 10 kW models'],
    ['Rotor type', 'Vertical axis, omnidirectional, modular blade set'],
    ['Generator', 'Permanent magnet synchronous generator'],
    ['Start-up wind speed', '2.5 m/s'],
    ['Rated wind speed', '10–11 m/s'],
    ['Cut-out wind speed', '25 m/s'],
    ['Electrical output', 'Three-phase AC through controller; DC charging available'],
    ['Mounting', 'Ground pole, rooftop frame or tower, model dependent'],
    ['Specification status', 'Series reference values — final values confirmed at quotation']
  ],
  '500w5kwpmsg': [
    ['Rated power', '500 W / 1 kW / 2 kW / 3 kW / 5 kW'],
    ['Generator type', 'Axial flux, coreless (ironless) permanent magnet generator'],
    ['Phase', 'Three-phase AC'],
    ['Rated speed', '200–500 rpm, model dependent'],
    ['Feature', 'Low RPM, high torque, low cogging for small wind rotors'],
    ['Cooling', 'Natural air cooling, no external fan'],
    ['Mounting', 'Flange or foot mounting with shaft coupling'],
    ['Maintenance', 'Bearing service only, no brushes or slip rings'],
    ['Specification status', 'Series reference values — final values confirmed at quotation']
  ],
  'discpmdg': [
    ['Generator type', 'Disc-type permanent magnet generator, direct drive'],
    ['Rated power', '1–10 kW depending on model'],
    ['Phase', 'Three-phase AC'],
    ['Rated speed', '100–300 rpm, low-speed rotor coupling'],
    ['Construction', 'Finned aluminium housing, sealed terminal box'],
    ['Cooling', 'Natural air cooling through housing fins'],
    ['Mounting', 'Foot-mounted with keyed shaft'],
    ['Application', 'Wind turbine integration and low-speed direct drive systems'],
    ['Specification status', 'Reference configuration — final values confirmed at quotation']
  ]
};

const specKey = (model) => String(model || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const specsForModel = (model) => PRODUCT_SPECS[specKey(model)] || [];