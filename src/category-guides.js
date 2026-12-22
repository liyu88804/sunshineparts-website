// Long-form selection guidance for each catalog category page.
// Facts here are family-level engineering practice (what has to match), not claims about
// specific listings. Model-level numbers stay in the product records and MODEL NOTES.

export const CATEGORY_GUIDES = {
  'hydraulic-pumps': {
    lead: 'A Rexroth hydraulic pump is quoted from its operating point and order code, not from its series name. Two pumps that look identical on the outside can differ in displacement, pressure rating, control type and shaft, and only one of them will drop into an existing system.',
    points: [
      ['Displacement and pressure class', 'Displacement decides flow at a given shaft speed; the pressure rating decides whether the pump survives the relief setting. Both are stamped or coded on the nameplate, and a same-series pump with a different displacement will change cycle times even when it bolts up.'],
      ['Control type changes the machine', 'Pressure compensation, load sensing, constant power and proportional control are different regulators on the same basic pump. A pump with the wrong control can be mechanically correct and still make the machine behave wrongly, so the control code has to be read as carefully as the displacement.'],
      ['Mounting, shaft and rotation', 'Flange type, pilot diameter, shaft spline or key, and direction of rotation from the shaft end are the three items that most often stop a replacement from being fitted. Port position and thread finish the list.']
    ],
    reads: ['how-to-identify-a-hydraulic-pump-from-its-nameplate', 'rexroth-a10vso-cross-reference-read-the-order-code', 'k3v112dt-pilot-pump-or-main-pump'],
    modelTable: {
      caption: 'Rexroth hydraulic pump families, and what decides the quote in each one',
      head: ['Family', 'Type', 'Typical application', 'Confirm before quoting'],
      rows: [
        ['A10VSO / A10VS, sizes 18–140', 'Variable displacement axial piston, open circuit', 'Industrial power units, presses, injection moulding machines', 'Control code (DR, DFR, DFLR), direction of rotation, shaft and flange'],
        ['A4VSO, sizes 40–500', 'Variable displacement axial piston, open circuit, high pressure', 'Heavy industrial hydraulics, press and mill drives', 'Control type, mounting pattern, through drive'],
        ['A2FM / A2FO', 'Fixed displacement axial piston', 'Mobile drives, winches, fan and rotary head drives', 'Displacement, direction of rotation, port position'],
        ['A7V / A7VO', 'Variable displacement bent axis', 'Mobile machinery, closed circuit transmissions', 'Control, shaft end, boost pump'],
        ['A11VO', 'Variable displacement axial piston, open circuit', 'Mobile cranes, concrete pumps, drilling rigs', 'Whether it drops into an A10VSO space — it is not a straight swap'],
        ['K3V / K5V tandem', 'Mobile main pump with pilot pump section', 'Excavator main pump assemblies', 'Machine model, regulator type, pilot pump section']
      ]
    },
    partsNote: {
      heading: 'Rexroth hydraulic pump parts come from the same code',
      body: 'Rotating groups, cylinder blocks, valve plates, swash plates, shafts, seal kits, charge pumps, regulators and control solenoids are all quoted from the pump code plus the position in the pump. A seal kit is not shared across control types, and a valve plate is both size- and rotation-specific, so photographing the plate settles it faster than describing the fault.'
    },
    faqs: [
      ['Is a Rexroth hydraulic pump the same as a Bosch Rexroth one?',
        'They are the same pump family at different points in time. The Rexroth pump business became part of Bosch Rexroth, so a plate marked Mannesmann Rexroth, Rexroth or Bosch Rexroth cross-references to one current order code. Quote from the code on the plate, not from the brand line above it.'],
      ['Why can two A10VSO pumps of the same size be different parts?',
        'The size sets displacement and nothing else. The blocks after it — control type (DR, DFR, DFLR), series 31 or 32, direction of rotation and shaft — decide the part. Two A10VSO 45 pumps with different control codes fit the same flange and make the machine behave differently, so the full string has to be copied exactly.'],
      ['Can I order Rexroth hydraulic pump parts without the whole pump?',
        'Yes. Seal kits, cylinder blocks, pistons and slippers, valve plates, swash plates, drive shafts, charge pumps, regulators and control solenoids are quoted on their own. Send the pump code plus the position, because a seal kit is not shared across control types and a valve plate is size- and rotation-specific.'],
      ['What decides the price and the lead time of a replacement pump?',
        'Size, control type, series and quantity decide the price; destination decides the freight. Minimum order is one piece, lead time is confirmed per model in the quotation, and a request with the full code, quantity and destination comes back with the commercial fields already filled in.'],
      ['How do I read a Mannesmann Rexroth nameplate?',
        'Series, size, control and direction of rotation are the four lines that matter, and the letter blocks around them map by position to the current Bosch Rexroth code. A photo of the plate straight on, with every line readable, is enough to match a pump that has been out of production for years.']
    ]
  },
  'hydraulic-valves': {
    lead: 'Hydraulic valves are matched on three levels: the interface (how it bolts to the manifold), the function (what the spool does), and the electrical or hydraulic pilot that drives it. Getting the interface right and the function wrong is the most common expensive mistake.',
    points: [
      ['Interface size before anything else', 'CETOP / NG 3, 5, 6, 10 and the ISO 4401 port patterns are physical standards. A valve from another maker will fit the same subplate only if the interface size and port pattern match, so the size is confirmed from the mounting face, not from the model prefix.'],
      ['Spool function and centre condition', 'Two-position or three-position, spring centred, spring offset or detent, and which ports connect in the centre position all change machine behaviour. The function code on the nameplate carries this information and it must be copied exactly.'],
      ['Coil, pilot and adjustment', 'Solenoid voltage and power, AC or DC, DIN or flying lead connection, manual override, and whether the valve is direct or pilot operated all belong in the request. Proportional and servo valves add a command signal and a null adjustment that must be set up on the machine.']
    ],
    reads: ['4v310-08-vs-4v310-10-solenoid-valve', 'hydraulic-pump-replacement-five-details-that-decide-fit']
  },
  'solenoid-valves': {
    lead: 'A solenoid valve has two independent halves that are quoted separately in practice: the valve body (function, ports, pressure) and the coil (voltage, power, connection). Buyers who send both get a usable quotation on the first reply.',
    points: [
      ['Function and port count', '2/2, 3/2, 5/2 and 5/3 describe ports and positions. Whether the valve is normally closed, normally open, or has a spring return decides what the machine does when power is removed — a safety question, not just a convenience.'],
      ['Port size and thread standard', 'G thread and NPT are not interchangeable, and 1/4 versus 3/8 changes flow capacity. The port marking on the body settles it faster than a photo of the valve in place.'],
      ['Coil voltage from the label', 'The coil label states voltage, AC or DC, frequency, and power consumption. Replacing a 220 VAC coil with a 24 VDC coil is a common ordering error because the valve body looks the same.']
    ],
    reads: ['solenoid-valve-coil-replacement-match-the-label', '4v310-08-vs-4v310-10-solenoid-valve']
  },
  'pneumatic-valves': {
    lead: 'Pneumatic valves are usually replaced because a seal has worn or a coil has failed, and the replacement has to reproduce the same circuit behaviour. Function, porting, voltage and manual override are the four fields that decide it.',
    points: [
      ['Function and actuation', 'Single solenoid spring return, double solenoid, air pilot or manual actuation are different circuits. The valve has to match how the cylinder is supposed to behave when the signal drops.'],
      ['Flow capacity and porting', 'Port size alone does not fix flow; the Cv or orifice value does. On a fast cycle, an undersized valve shows up as slow stroke or chattering rather than as a leak.'],
      ['Manifold and NAMUR mounting', 'Valves mounted on a manifold or directly on a NAMUR pad must match the pad pattern, gasket and port arrangement. A valve with the right function but the wrong pad cannot be fitted without adaptors.']
    ],
    reads: ['4v310-08-vs-4v310-10-solenoid-valve']
  },
  'pneumatic-cylinders': {
    lead: 'Cylinders are dimensioned, not just coded. Bore and stroke are only the beginning — mounting style, rod end, cushioning and seal material decide whether the cylinder fits the machine and survives the environment.',
    points: [
      ['Bore, stroke and mounting', 'Bore sets force at a given pressure; stroke sets travel. The mounting style (foot, flange, clevis, trunnion) and its dimensions are what the machine actually constrains, and they differ between makers even at the same bore.'],
      ['Rod end and cushioning', 'Rod thread, eye or clevis, and adjustable or fixed end cushioning affect both the mechanical interface and how the load is stopped. Missing cushioning shows up as impact noise and short seal life.'],
      ['Seal material against the medium', 'NBR, PU, FKM and PTFE are chosen against the working fluid and temperature, not against price. A seal that swells in the wrong medium fails within weeks even when dimensions are correct.']
    ],
    reads: ['identify-a-hydraulic-cylinder-seal-without-a-parts-book']
  },
  'process-control-valves': {
    lead: 'A control valve is a package: body, trim, actuator and positioner. Quotations go wrong when the body is matched but the actuator or positioner is not, because the package then cannot hold the required shutoff or respond to the control signal.',
    points: [
      ['Body, trim and shutoff class', 'Size, pressure class, connection and trim material follow the process data. The required shutoff class (for example ANSI / FCI Class IV or VI) decides the trim and seat, and it is a process requirement rather than an option.'],
      ['Actuator: spring return or double acting', 'Air-to-open and air-to-close define the safe position on air failure. Supply pressure and diaphragm or piston area must produce enough thrust for the shutoff class at the actual differential pressure.'],
      ['Positioner and signal', '4–20 mA with HART, 0–10 V, or a digital protocol, plus whether feedback and limit switches are needed. The positioner also determines the calibration and diagnostics available on site.']
    ],
    reads: []
  },
  'industrial-instruments': {
    lead: 'Instrument records are configuration records. Two transmitters with the same measuring range are not interchangeable unless the reference, wetted material, process connection, output and approval also match — and those fields live in the order code, not in the catalogue headline.',
    points: [
      ['Measured variable, range and span', 'Gauge, absolute and differential pressure are different references and cannot substitute for each other. The calibrated range and span also fix the accuracy statement, so both must be quoted in the request.'],
      ['Wetted material and process connection', 'Diaphragm and body material must suit the medium; the process connection (thread, flange, sanitary fitting) must suit the pipe. Material and connection are encoded in the model string and are frequently the reason a same-model unit does not fit.'],
      ['Output, power and approval', '4–20 mA with HART, fieldbus, or a pulse output; loop-powered or separately supplied; and any area classification or certificate the site requires. These are commercial and safety fields, so they are confirmed before price.']
    ],
    reads: ['rosemount-8750w-cross-reference-what-has-to-match', 'rosemount-8750w-model-code-read-the-tag-before-the-data-sheet', 'electromagnetic-flowmeter-selection-checklist']
  },
  turbochargers: {
    lead: 'Turbochargers are identified by assembly number, not by casting number. The same housing casting appears on several assemblies, and the assembly number plus the engine reference is what narrows the replacement to one part.',
    points: [
      ['Assembly number and engine reference', 'The tag number identifies the built assembly; the casting number only identifies the housing. Engine model, serial range and any OEM part number on the tag should be sent together with the assembly number.'],
      ['Actuator, orientation and connections', 'Wastegate, electronic actuator or variable nozzle; the clocking of the compressor housing; oil feed, oil drain and coolant connections. These decide whether the unit can be fitted without changing pipework.'],
      ['Cartridge or complete unit', 'A cartridge (CHRA) reuses the existing housings and needs the housings to be serviceable. A complete unit is the safer route when the turbine housing is cracked or the actuator is electronic and calibrated.']
    ],
    reads: ['turbocharger-cartridge-or-complete-unit', 'isuzu-excavator-turbo-cross-reference-engine-class', 'komatsu-excavator-turbo-cross-reference-model-to-part-number']
  },
  'hydraulic-motors': {
    lead: 'A hydraulic motor is specified from the load it drives: torque, speed and duty cycle first, then shaft, mounting and the auxiliary ports. Displacement alone does not describe a motor.',
    points: [
      ['Displacement against torque and speed', 'Displacement and pressure produce torque; displacement and flow produce speed. A motor with a different displacement can deliver the same torque at a different pressure and speed, so the duty point decides whether it is acceptable.'],
      ['Shaft, mounting and brake', 'Spline or keyed shaft, pilot diameter, bolt pattern, and whether a brake, gearbox or valve block is part of the assembly. A swing motor assembly is a different quotation scope from a bare motor.'],
      ['Case drain and port layout', 'Drain position, port size and whether the motor is used in closed or open circuit affect installation. On excavator travel and swing drives, the reduction gear is frequently part of the required item.']
    ],
    reads: ['excavator-pump-cross-reference-k3v-k5v', 'hydraulic-pump-replacement-five-details-that-decide-fit']
  }
};

export const guideFor = group => CATEGORY_GUIDES[group?.slug] || null;
