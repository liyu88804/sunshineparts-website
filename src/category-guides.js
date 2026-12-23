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
      body: 'Seal kits, cylinder blocks, valve plates, swash plates, shafts, charge pumps and regulators are quoted from the pump code plus the position in the pump. The full parts list, with what has to be confirmed for each part, sits on its own page.',
      href: '/catalog/hydraulic-pump-parts',
      linkLabel: 'Open the parts list →'
    },
    faqHeading: 'What buyers ask before a Rexroth hydraulic pump order',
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
    reads: ['rexroth-4we-yuken-dsg-vickers-dg4v-directional-valve-code', '4v310-08-vs-4v310-10-solenoid-valve', 'hydraulic-pump-replacement-five-details-that-decide-fit'],
    modelTable: {
      heading: 'Hydraulic valve functions, and what decides the quote in each one',
      caption: 'Relief, reducing and flow control valves look alike from outside and do different jobs in the circuit',
      head: ['Function', 'What it does in the circuit', 'Typical bodies', 'Confirm before quoting'],
      rows: [
        ['Directional (solenoid, lever or manual)', 'Steers flow between ports; the centre condition decides what the actuator does when the signal drops', 'DSG, 4WE, 4V pattern bodies', 'Spool symbol, centre condition, coil voltage and connector'],
        ['Pressure relief', 'Caps system pressure by dumping excess flow to tank; it sets the ceiling the pump works against', 'DBD direct acting, DBW pilot operated', 'Set pressure, flow range, adjustment type, port size'],
        ['Pressure reducing', 'Holds a lower secondary pressure downstream of a higher primary pressure, normally with its own drain', 'DR, ZDR reducing valves', 'Primary and secondary pressure, drain line, relief function on the secondary side'],
        ['Flow control and flow regulator', 'Fixes actuator speed by limiting flow; a regulator adds pressure or temperature compensation', '2FRM, FG, one-way flow control', 'Rated flow, compensation type, free reverse flow, port size'],
        ['Proportional and servo', 'Follows an electrical command instead of a fixed spool position', '4WRE proportional, servo valve bodies', 'Command signal, amplifier card, null adjustment and hysteresis']
      ]
    },
    faqHeading: 'What buyers ask before a hydraulic valve order',
    brandTable: {
      heading: 'Valve labels by maker, and what to read first',
      caption: 'Size and spool function are two separate blocks in every maker\u2019s code; matching one without the other does not fit',
      head: ['Label you have', 'Series to look for', 'What to read first', 'What to send'],
      rows: [
        ['Rexroth / Bosch Rexroth', '4WE6, 4WE10 directional; 4WRE proportional; DBD / DBW pressure; ZDR reducing', 'Size (NG6 or NG10), spool symbol, spring return or detent, coil voltage', 'Full order code plus the hydraulic symbol from the drawing'],
        ['Yuken', 'DSG-01, DSG-03, DSG-06 directional; DSHG pilot operated', 'Size class, spool number, coil and connector', 'Label photo and the machine drawing symbol'],
        ['Vickers / Eaton', 'DG4V-3 (NG6 class), DG4V-5 (NG10 class), CG5V', 'Size class, spool type letter, coil rating', 'Full code including the coil suffix'],
        ['Parker', 'D1VW and D3W directional, TDA reducing', 'Size class, spool code, seal and coil options', 'Tag photo plus the manifold face or port threads'],
        ['Only a machine part number', 'Any of the above, sold as a machine assembly', 'Machine model, NG size, number of ports on the subplate', 'Parts book page or a photo of the mounting face']
      ]
    },
    faqs: [
      ['Is a Yuken DSG-01 the same as a Rexroth 4WE6?',
        'They occupy a similar size class and are not the same part. The subplate pattern, the spool numbering and the coil mounting each follow the maker\u2019s own standard, so an equivalent is matched from the interface size, the spool function and the coil supply - never from the model prefix alone.'],
      ['Relief valve or reducing valve — which one is in my circuit?',
        'A relief valve protects the line it is connected to and normally dumps to tank; a reducing valve feeds a lower pressure to a branch and usually has its own drain to tank. Read the symbol: two squares with an arrow to tank is relief, a valve with a separate drain line and a secondary pressure setting is reducing. Sending the page from the hydraulic diagram settles it faster than a photo.'],
      ['How do I read the mounting face to get the interface size?',
        'Count the ports and measure the port pattern: CETOP / NG 3 has 4 ports, NG 6 has 4 ports on a larger pattern, NG 10 has 4 ports larger again, and ISO 4401 adds locating pin positions. The size is confirmed from the subplate face or gasket, not from the model prefix, because the same prefix is used across several interface sizes.'],
      ['Can another maker\u2019s valve fit the same manifold?',
        'Only when three things match: the interface size and port pattern (CETOP / NG or ISO 4401), the spool function, and the coil or pilot supply. Adaptor plates exist, but they change the stack height and can restrict flow, so the interface is confirmed from the mounting face before a substitute is offered.'],
      ['What does the spool code actually describe?',
        'Which ports connect in each position, what happens in the centre position, and whether the valve is spring centred, spring offset or detent. A valve with the correct interface and the wrong centre condition will hold or drop a load differently, which is a machine behaviour problem rather than a fitting problem.'],
      ['Is the coil quoted with the valve?',
        'It can be either way. A complete valve is quoted from the body code; a coil on its own is quoted from its label plus the sleeve diameter and connector. Sending the label photograph along with the body code avoids quoting a coil that fits the plug but not the valve.']
    ]
  },
  'solenoid-valves': {
    lead: 'A solenoid valve has two independent halves that are quoted separately in practice: the valve body (function, ports, pressure) and the coil (voltage, power, connection). Buyers who send both get a usable quotation on the first reply.',
    points: [
      ['Function and port count', '2/2, 3/2, 5/2 and 5/3 describe ports and positions. Whether the valve is normally closed, normally open, or has a spring return decides what the machine does when power is removed — a safety question, not just a convenience.'],
      ['Port size and thread standard', 'G thread and NPT are not interchangeable, and 1/4 versus 3/8 changes flow capacity. The port marking on the body settles it faster than a photo of the valve in place.'],
      ['Coil voltage from the label', 'The coil label states voltage, AC or DC, frequency, and power consumption. Replacing a 220 VAC coil with a 24 VDC coil is a common ordering error because the valve body looks the same.']
    ],
    reads: ['solenoid-valve-coil-replacement-match-the-label', '4v310-08-vs-4v310-10-solenoid-valve'],
    modelTable: {
      heading: 'Solenoid valve bodies, and what decides the quote in each one',
      caption: 'Port count, rest position and body material decide the part; the coil is quoted on top of it',
      head: ['Body', 'Ports and positions', 'Where it is used', 'Confirm before quoting'],
      rows: [
        ['2/2 normally closed', 'Two ports; open only while the coil is energised', 'Water, air and steam shut-off on a line', 'Orifice size, body and seal material, coil voltage, thread'],
        ['3/2', 'Three ports, two positions: pressure, work and exhaust', 'Single-acting cylinder control, pilot lines', 'Normally closed or normally open, port thread, manual override'],
        ['5/2', 'Five ports, two positions: double-acting cylinder control', 'Double-acting cylinder circuits', 'Inline or NAMUR pad, spring return or double solenoid'],
        ['5/3', 'Five ports, three positions with a centre condition', 'Holding or venting a double-acting cylinder', 'Centre condition (closed, exhaust or pressure centre)'],
        ['Cryogenic', 'Extended stem keeps the coil away from the cold body', 'LNG, LN2 and cold-box lines', 'Working temperature, stem length, body and seal material']
      ]
    },
    faqHeading: 'What buyers ask before a solenoid valve order',
    faqs: [
      ['What is the difference between a 2/2 and a 5/2 solenoid valve?',
        'Port count and what the valve can drive. A 2/2 valve opens or closes one line and is used for shut-off; a 5/2 valve has pressure, exhaust and two work ports and is used to drive a double-acting cylinder in both directions. The bodies are not interchangeable in a circuit even when the coils look the same.'],
      ['Can a standard solenoid valve be used at cryogenic temperature?',
        'Not without a cryogenic body. The standard unit puts the coil next to the cold port, so the coil ices and the seal hardens. A cryogenic valve uses an extended stem to keep the coil at ambient, with a body and seat material chosen for the temperature - which is why a same-size standard valve is not a substitute.'],
      ['Do an ASCO-pattern valve and a 4V body share a footprint?',
        'No. Both may be 5/2 with 1/4 in ports, but the coil fixing, the sleeve diameter and the mounting (inline threaded ports or a NAMUR pad) differ. Confirm the mounting and the coil from the label before either is quoted as a replacement for the other.'],
      ['Is a 4V310-08 interchangeable with a 4M310-08?',
        'No. Both are 5/2 valves with 1/4 in ports, but the 4V is an inline valve with threaded ports and the 4M mounts on a NAMUR pad. The circuit does the same job; the pipework does not. Confirm the mounting before ordering either as a replacement for the other.'],
      ['What has to be read from the coil label?',
        'Voltage, AC or DC, frequency, power consumption and duty rating, plus the connector type and the sleeve diameter the coil fits. A 24 VDC coil and a 24 VAC coil are not interchangeable even though the label voltage looks the same.'],
      ['Do I need the complete valve or only the coil?',
        'If the body still shifts by hand and the coil is open circuit, a coil is enough. If the body is seized or leaking, only a complete valve solves it. Say which symptom you have and the quotation can be scoped correctly the first time.']
    ]
  },
  'pneumatic-valves': {
    lead: 'Pneumatic valves are usually replaced because a seal has worn or a coil has failed, and the replacement has to reproduce the same circuit behaviour. Function, porting, voltage and manual override are the four fields that decide it.',
    points: [
      ['Function and actuation', 'Single solenoid spring return, double solenoid, air pilot or manual actuation are different circuits. The valve has to match how the cylinder is supposed to behave when the signal drops.'],
      ['Flow capacity and porting', 'Port size alone does not fix flow; the Cv or orifice value does. On a fast cycle, an undersized valve shows up as slow stroke or chattering rather than as a leak.'],
      ['Manifold and NAMUR mounting', 'Valves mounted on a manifold or directly on a NAMUR pad must match the pad pattern, gasket and port arrangement. A valve with the right function but the wrong pad cannot be fitted without adaptors.']
    ],
    reads: ['4v310-08-vs-4v310-10-solenoid-valve'],
    modelTable: {
      heading: 'Pneumatic solenoid valve bodies, and what decides the quote in each one',
      caption: 'Function and mounting are fixed first; the coil and the manual override come after',
      head: ['Body', 'Function', 'Typical use', 'Confirm before quoting'],
      rows: [
        ['3V (3/2)', 'Three ports, two positions; one work port', 'Single-acting cylinders, clamping, ejectors', 'Normally closed or normally open, port size 1/8 or 1/4, coil voltage'],
        ['4V (5/2)', 'Five ports, two positions; two work ports', 'Double-acting cylinders on packaging and assembly machines', 'Inline or manifold mounting, single or double solenoid'],
        ['4V (5/3)', 'Adds a centre position that stops or vents the cylinder', 'Holding a carriage, venting on stop or emergency', 'Centre condition and the safe state on signal loss'],
        ['4M (NAMUR)', '5/2 valve mounted on a NAMUR pad, no pipework', 'Direct mount on a quarter-turn pneumatic actuator', 'Pad pattern, gasket, spring return, coil voltage'],
        ['Air pilot or manually actuated', 'No coil; pilot air or a lever drives the spool', 'Hazardous areas, valve terminals, commissioning', 'Pilot pressure, lever or button type, return spring']
      ]
    },
    faqHeading: 'What buyers ask before a pneumatic valve order',
    faqs: [
      ['Pneumatic solenoid valve or air-pilot valve — which one do I have?',
        'Look at the operator on top of the body. A solenoid valve has a coil with a voltage label and a connector; an air-pilot valve has a small pilot port instead, fed from the same air supply. The circuit behaviour is the same, but an air-pilot body cannot be driven from a PLC output without adding a solenoid pilot valve.'],
      ['What does the 08 or 10 suffix on a 4V310 change?',
        'The port thread size: 08 is 1/4 in and 10 is 3/8 in, on the same 5/2 function. Flow capacity changes with it, so a swap in either direction changes cylinder speed and may need the pipework or fittings changed as well.'],
      ['What flow do I need for a given cylinder speed?',
        'Flow follows bore area multiplied by stroke and cycles per minute, and the valve has to pass that with an acceptable pressure drop. Port size alone does not settle it: two 1/4 in valves can differ in Cv, and an undersized valve shows up as a slow stroke or chattering rather than as a leak. State the cycle time in the request.'],
      ['Can a manifold valve be replaced by an inline valve?',
        'Only with new pipework. A manifold or NAMUR valve is sealed against a gasket face and has no threaded ports of its own, so an inline valve changes the plumbing as well as the part. Where the base still exists, the replacement is normally another manifold valve.'],
      ['What matters more than port size for flow?',
        'The Cv or orifice value. Two 1/4 in valves can pass noticeably different flows, and on a fast cycle an undersized valve shows up as a slow stroke or chattering rather than as a leak. If the cycle time is critical, state it in the request.'],
      ['Is the manual override worth specifying?',
        'Yes, on anything that has to be commissioned or moved without air or power. It is also a maintenance and safety feature: a valve without override cannot be stroked by hand to prove the circuit.']
    ]
  },
  'pneumatic-cylinders': {
    lead: 'Cylinders are dimensioned, not just coded. Bore and stroke are only the beginning — mounting style, rod end, cushioning and seal material decide whether the cylinder fits the machine and survives the environment.',
    points: [
      ['Bore, stroke and mounting', 'Bore sets force at a given pressure; stroke sets travel. The mounting style (foot, flange, clevis, trunnion) and its dimensions are what the machine actually constrains, and they differ between makers even at the same bore.'],
      ['Rod end and cushioning', 'Rod thread, eye or clevis, and adjustable or fixed end cushioning affect both the mechanical interface and how the load is stopped. Missing cushioning shows up as impact noise and short seal life.'],
      ['Seal material against the medium', 'NBR, PU, FKM and PTFE are chosen against the working fluid and temperature, not against price. A seal that swells in the wrong medium fails within weeks even when dimensions are correct.']
    ],
    reads: ['identify-a-hydraulic-cylinder-seal-without-a-parts-book'],
    modelTable: {
      heading: 'Pneumatic cylinder families, and what decides the quote in each one',
      caption: 'Bore and stroke are the start; mounting, rod end and acting type decide the part',
      head: ['Series', 'Type', 'Typical use', 'Confirm before quoting'],
      rows: [
        ['CXSM', 'Compact, double acting, optional twin-rod guide', 'Clamping and short strokes in tight spaces', 'Bore, stroke, mounting hole pattern, port position'],
        ['CY1B / CY1L', 'Rod type, double acting, with end cushioning', 'General machine movements, longer strokes', 'Bore, stroke, cushion type, rod thread'],
        ['MDU / MDUB', 'Compact plate cylinder', 'Small fixtures, ejector movements', 'Bore, stroke, plate thickness, port size'],
        ['Single acting (spring return)', 'One air port; the spring returns the rod', 'Clamping, pressing, fail-safe return on air loss', 'Spring force, port position, stroke'],
        ['Guided / twin rod', 'Two rods carrying a plate resist rotation', 'Loads with side force or torque', 'Carriage hole pattern, allowable moment, stroke']
      ]
    },
    faqHeading: 'What buyers ask before a pneumatic cylinder order',
    faqs: [
      ['Single acting or double acting — how do I tell which I have?',
        'Count the air ports. One port with a spring return is single acting; two ports is double acting. Single acting cylinders are used where the return has to happen without air, so replacing one with a double acting body changes the machine behaviour even when the dimensions match.'],
      ['Pneumatic cylinder, air cylinder or cylinder actuator — same part?',
        'They describe the same item, and all three are used in drawings and purchase lists. What decides the part is the dimensional data: bore, stroke, retracted length, mounting centres and rod thread, plus the acting type. Send those five and the description word no longer matters.'],
      ['How do I size a cylinder for a load?',
        'Force is bore area multiplied by gauge pressure, and the retract force is lower because the rod takes area away from the piston. Add a margin for friction and for the pressure actually available at the cylinder, not at the compressor, then check the stroke against the retracted length the machine allows.'],
      ['Same bore and stroke — will the cylinder fit?',
        'Not necessarily. Retracted length, mounting centres and bolt size, rod thread, port position and sensor slot placement all differ between makers at the same bore and stroke. Those five dimensions from the old cylinder decide it faster than the model number.'],
      ['When is a guided actuator needed instead of a plain cylinder?',
        'When the load puts side force on the rod, when the carriage has to resist rotation, or when two cylinders would otherwise have to be synchronised. A guided unit carries the moment in its own bearing, which a plain cylinder cannot.'],
      ['Which seal material do I need?',
        'It follows the medium and the temperature, not the price: NBR for general compressed air, PU for abrasion and higher pressure, FKM for heat and aggressive media, PTFE where friction has to be minimal. A seal that swells in the wrong medium fails within weeks even at the correct dimensions.']
    ]
  },
  'process-control-valves': {
    lead: 'A control valve is a package: body, trim, actuator and positioner. Quotations go wrong when the body is matched but the actuator or positioner is not, because the package then cannot hold the required shutoff or respond to the control signal.',
    points: [
      ['Body, trim and shutoff class', 'Size, pressure class, connection and trim material follow the process data. The required shutoff class (for example ANSI / FCI Class IV or VI) decides the trim and seat, and it is a process requirement rather than an option.'],
      ['Actuator: spring return or double acting', 'Air-to-open and air-to-close define the safe position on air failure. Supply pressure and diaphragm or piston area must produce enough thrust for the shutoff class at the actual differential pressure.'],
      ['Positioner and signal', '4–20 mA with HART, 0–10 V, or a digital protocol, plus whether feedback and limit switches are needed. The positioner also determines the calibration and diagnostics available on site.']
    ],
    reads: [],
    modelTable: {
      heading: 'What a control valve quotation is made of',
      caption: 'Body, trim, actuator and positioner are four separate decisions; a quote that mixes them up fails on site',
      head: ['Item', 'What it decides', 'Typical types', 'Confirm before quoting'],
      rows: [
        ['Body and trim', 'Capacity and shutoff; Cv comes from the duty sheet, not from the line size', 'Globe, cage-guided, eccentric rotary plug', 'Size, pressure class, Cv, shutoff class (Class IV or VI)'],
        ['Actuator', 'Thrust for shutoff, and the safe position when air fails', 'Spring-return diaphragm, piston', 'Air-to-open or air-to-close, supply pressure, stroke'],
        ['Positioner', 'How the valve follows the control signal', 'Electro-pneumatic, HART, digital', 'Input signal, feedback, linkage kit, air supply pressure'],
        ['Accessories', 'What the loop needs beyond the valve', 'Limit switches, solenoid pilot, filter regulator', 'Tag numbers, voltage, switch type']
      ]
    },
    faqHeading: 'What buyers ask before a control valve order',
    faqs: [
      ['Control valve or flow control valve — is it the same item?',
        'Not in practice. A control valve is a process item: body, trim, actuator and positioner, sized from Cv and shutoff class. A flow control valve is a function inside a hydraulic or pneumatic circuit that limits actuator speed. If the item sits in a process line and has a positioner, it is a control valve; if it sits on a manifold and sets cylinder speed, it is a flow control valve.'],
      ['Why does line size not decide the valve size?',
        'Because capacity is set by Cv at the actual differential pressure, and a reduced-port body is often smaller than the pipe. Sizing from line size alone gives a valve that is either too large (hunting at low load) or too small (cannot pass the design flow). Send flow, inlet and outlet pressure, temperature and the required shutoff class.'],
      ['What do I need to send for a positioner replacement?',
        'The full order code, the actuator type, the stroke or rotation, the linkage kit, the air supply pressure and the communication protocol. A side view of the valve helps identify the bracket and the feedback arrangement.'],
      ['Why does air-to-open or air-to-close matter?',
        'It defines the safe position when the air supply fails. A valve that opens on air loss may be correct for one process and dangerous for another, so the action is a process decision and has to be stated rather than inferred.'],
      ['Does the duty sheet change the quote?',
        'Yes. The required shutoff class and the actual differential pressure decide the trim, the seat and the actuator thrust. A body that matches in size but cannot hold shutoff will pass the leak test on paper and fail it on site.']
    ]
  },
  'industrial-instruments': {
    lead: 'Instrument records are configuration records. Two transmitters with the same measuring range are not interchangeable unless the reference, wetted material, process connection, output and approval also match — and those fields live in the order code, not in the catalogue headline.',
    points: [
      ['Measured variable, range and span', 'Gauge, absolute and differential pressure are different references and cannot substitute for each other. The calibrated range and span also fix the accuracy statement, so both must be quoted in the request.'],
      ['Wetted material and process connection', 'Diaphragm and body material must suit the medium; the process connection (thread, flange, sanitary fitting) must suit the pipe. Material and connection are encoded in the model string and are frequently the reason a same-model unit does not fit.'],
      ['Output, power and approval', '4–20 mA with HART, fieldbus, or a pulse output; loop-powered or separately supplied; and any area classification or certificate the site requires. These are commercial and safety fields, so they are confirmed before price.']
    ],
    reads: ['rosemount-8750w-cross-reference-what-has-to-match', 'rosemount-8750w-model-code-read-the-tag-before-the-data-sheet', 'electromagnetic-flowmeter-selection-checklist'],
    faqHeading: 'What buyers ask before a process instrument order',
    modelTable: {
      heading: 'Instrument records, and what decides the quote in each one',
      caption: 'Two transmitters with the same range are still different instruments; the code carries the difference',
      head: ['Item', 'What it decides', 'Typical types', 'Confirm before quoting'],
      rows: [
        ['Pressure transmitter', 'The reference (gauge, absolute or differential) and the calibrated range', 'Gauge and differential transmitters, 3051-style bodies', 'Reference type, range and span, diaphragm material, process connection'],
        ['Electromagnetic flowmeter', 'Flow from conductivity; the fluid decides the liner and the electrode', 'Full-bore and sanitary mag meters', 'Liner and electrode material, conductivity, straight runs, size at a stated velocity'],
        ['Level and interface', 'Whether the measurement is a point or continuous', 'Radar, guided wave, differential pressure level', 'Process connection, dielectric, tank geometry'],
        ['Gauge, switch and accessory', 'Local indication, or a trip point for the control system', 'Bourdon gauges, pressure switches, manifolds', 'Range, thread, contact rating, wetted material']
      ]
    },
    faqs: [
      ['What changes between a sanitary and an explosion-proof transmitter?',
        'The connection and the enclosure, and both are in the code. A sanitary unit uses a clamp or hygienic thread with an acceptable surface finish; an explosion-proof unit uses a certified housing, a sealed cable entry and often an intrinsically safe loop. The measuring range can be identical, so the range does not tell you which one you have.'],
      ['Can a differential pressure transmitter replace a gauge transmitter?',
        'No. A gauge unit measures against atmosphere, a differential unit measures between two ports, and an absolute unit measures against vacuum. The same calibrated range on a different reference reads differently on the same line, and the impulse piping does not match either.'],
      ['Why does the process connection decide so many model codes?',
        'Because the connection carries the diaphragm, the seal and the flange rating at once. A 1/2 in NPT thread, a DN50 flange and a sanitary clamp use different bodies and different wetted parts, so the same measuring range ends up as three different order codes.'],
      ['Same measuring range — can two transmitters be swapped?',
        'Only if the reference type, process connection, diaphragm material, output and any approval also match. Gauge, absolute and differential pressure are different references, and two units with the same range but different references read differently on the same line.'],
      ['Which data decides a flowmeter liner and electrode?',
        'The fluid, its temperature and pressure, its conductivity, and whether it is abrasive or coating. Straight pipe runs upstream and downstream decide whether the meter can hold its accuracy. Size follows flow rate at a stated velocity, not the pipe alone.'],
      ['Are calibration certificates available?',
        'Documentation is confirmed per order and stated in the quotation, because it depends on the exact configuration and the destination. Say up front which certificates or material records your site requires so they are priced in rather than added later.']
    ]
  },
  turbochargers: {
    lead: 'Turbochargers are identified by assembly number, not by casting number. The same housing casting appears on several assemblies, and the assembly number plus the engine reference is what narrows the replacement to one part.',
    points: [
      ['Assembly number and engine reference', 'The tag number identifies the built assembly; the casting number only identifies the housing. Engine model, serial range and any OEM part number on the tag should be sent together with the assembly number.'],
      ['Actuator, orientation and connections', 'Wastegate, electronic actuator or variable nozzle; the clocking of the compressor housing; oil feed, oil drain and coolant connections. These decide whether the unit can be fitted without changing pipework.'],
      ['Cartridge or complete unit', 'A cartridge (CHRA) reuses the existing housings and needs the housings to be serviceable. A complete unit is the safer route when the turbine housing is cracked or the actuator is electronic and calibrated.']
    ],
    reads: ['turbocharger-cartridge-or-complete-unit', 'isuzu-excavator-turbo-cross-reference-engine-class', 'komatsu-excavator-turbo-cross-reference-model-to-part-number'],
    faqHeading: 'What buyers ask before a turbocharger order',
    modelTable: {
      heading: 'Turbocharger configurations, and what decides the quote in each one',
      caption: 'The same turbocharger is sold as a built unit and as a cartridge; the scope changes with it',
      head: ['Configuration', 'What it covers', 'Typical use', 'Confirm before quoting'],
      rows: [
        ['Complete turbocharger', 'Both housings, the rotating assembly and the actuator, built and set', 'Housing damage, actuator failure, unknown history', 'Assembly number, engine model and serial range, actuator type'],
        ['Cartridge (CHRA)', 'Rotating assembly only; the existing housings are reused', 'Bearing or seal failure with serviceable housings', 'Assembly number, housing condition, balancing requirement'],
        ['Wastegate actuator', 'Pneumatic can and linkage, no rotating parts', 'Boost control fault with a healthy cartridge', 'Actuator part number, spring setting, rod length'],
        ['Electronic actuator or VNT', 'Motor-driven variable nozzle with a calibration step', 'Modern engines; fitting needs a calibration routine', 'Actuator number, calibration requirement, diagnostic access']
      ]
    },
    faqs: [
      ['Wastegate or variable geometry — which does my engine have?',
        'Look at the turbine housing. A wastegate unit has a pneumatic can with a rod on the compressor side (or an electronic actuator in the same place); a variable geometry unit has a ring of vanes inside the turbine housing driven by an actuator. The two are not interchangeable, and a variable geometry unit needs the vane position calibrated after fitting.'],
      ['Why is the engine serial range needed as well as the assembly number?',
        'Because one assembly number is often superseded part-way through an engine build. The serial range places the engine on the correct side of that change, and without it a unit that fits the model can still be the wrong revision for the machine.'],
      ['Does an electronic VNT turbocharger need calibrating after fitting?',
        'Yes. The nozzle position is learned against the actuator, and a unit fitted without that routine runs with the wrong vane position - low boost or overboost depending on the direction of the error. State whether the machine has the diagnostic access for the routine.'],
      ['Casting number or assembly number?',
        'The assembly number. One housing casting appears on several built assemblies, so a casting alone can point at the wrong unit. Send the tag number, the engine model and its serial range together.'],
      ['Cartridge or complete turbocharger?',
        'A cartridge reuses the existing housings and needs them to be serviceable, with no cracks and a good sealing face. A complete unit is the safer route when the turbine housing is cracked or the actuator is electronic and calibrated.'],
      ['Why does housing orientation matter?',
        'The compressor housing can be clocked, and the oil feed, oil drain and coolant ports have fixed positions. A unit that is mechanically identical but clocked differently will not line up with the existing pipework without re-clocking or new hoses.']
    ]
  },
  'hydraulic-motors': {
    lead: 'A hydraulic motor is specified from the load it drives: torque, speed and duty cycle first, then shaft, mounting and the auxiliary ports. Displacement alone does not describe a motor.',
    points: [
      ['Displacement against torque and speed', 'Displacement and pressure produce torque; displacement and flow produce speed. A motor with a different displacement can deliver the same torque at a different pressure and speed, so the duty point decides whether it is acceptable.'],
      ['Shaft, mounting and brake', 'Spline or keyed shaft, pilot diameter, bolt pattern, and whether a brake, gearbox or valve block is part of the assembly. A swing motor assembly is a different quotation scope from a bare motor.'],
      ['Case drain and port layout', 'Drain position, port size and whether the motor is used in closed or open circuit affect installation. On excavator travel and swing drives, the reduction gear is frequently part of the required item.']
    ],
    reads: ['char-lynn-danfoss-parker-motor-code-cross-reference', 'excavator-pump-cross-reference-k3v-k5v', 'hydraulic-pump-replacement-five-details-that-decide-fit'],
    faqHeading: 'What buyers ask before a hydraulic motor order',
    brandTable: {
      heading: 'Motor labels by maker, and what to read first',
      caption: 'The label carries the size, the machine carries the duty; both are needed before a match is proposed',
      head: ['Label you have', 'Series to look for', 'What to read first', 'What to send'],
      rows: [
        ['Eaton / Char-Lynn', 'S, T, 2000 and 4000 series, VIS', 'Displacement, mounting pilot, shaft spline', 'Label photo plus the machine model'],
        ['Danfoss (Sauer-Danfoss)', 'OMP, OMR, OMH, OMS, OMT, OMV orbital motors', 'Size class, shaft and port arrangement, drain position', 'The complete type code, not just the series letters'],
        ['Parker', 'TF, TE and TB orbital motors; F11 / F12 axial piston', 'Series, displacement, shaft, mounting', 'Tag photo plus torque and speed at the duty point'],
        ['Rexroth / Bosch Rexroth', 'A2FM and A10FM fixed, A6VM variable, MCR radial piston', 'Displacement, control type on A6VM, direction of rotation', 'Order code including the control block'],
        ['Machine part number only', 'Excavator travel and swing assemblies', 'Machine model, serial range, assembly number', 'Parts book page, or a photo of the assembly in place']
      ]
    },
    modelTable: {
      heading: 'Motor and drive assemblies, and what decides the quote in each one',
      caption: 'A bare motor, a motor with brake and a complete travel or swing drive are three different items',
      head: ['Item', 'What it covers', 'Typical use', 'Confirm before quoting'],
      rows: [
        ['Bare hydraulic motor', 'Motor only, shaft and ports', 'Fan drives, conveyors, augers', 'Displacement, shaft type, mounting, port layout, case drain'],
        ['Motor with brake', 'Motor plus an integrated parking brake', 'Winches and holding loads', 'Brake torque, release pressure, brake port'],
        ['Travel or swing assembly', 'Motor with reduction gearbox, often with brake and valve block', 'Excavator final drive and swing', 'Machine model and serial, assembly part number, reduction ratio'],
        ['Radial piston motor', 'High torque at low speed on an eccentric shaft', 'Winches, crushers, feeder drives', 'Displacement, shaft key, drain position, speed range']
      ]
    },
    faqs: [
      ['How do I tell a travel motor from a swing motor?',
        'By the drive it sits in. A travel motor drives a final drive with a two-stage reduction and usually has a brake released by the travel circuit; a swing motor drives a single reduction with a swing brake and often a relief and make-up block on the motor itself. The machine parts book names the assembly, which is faster than measuring the motor.'],
      ['What has to match besides displacement?',
        'Shaft and spline, mounting flange and pilot, port and drain positions, and whether a brake or gearbox is part of the item. A motor with the right displacement and the wrong shaft does not fit, and one with the right shaft but no brake cannot hold the load.'],
      ['Is a Char-Lynn S series the same as a Danfoss OMP?',
        'They do the same job at a similar size and are not interchangeable. Shaft spline, mounting pilot, port centres and drain position follow each maker\u2019s own standard, so a match is proposed from displacement plus those four dimensions, not from the series letter. Send the label of the old unit and the mounting face.'],
      ['Can a worn motor be rebuilt instead of replaced?',
        'Sometimes, and the housing decides it. A motor whose housing and shaft are sound can take a new rotating group, seals and bearings; one with a scored housing, a worn shaft or a damaged brake is normally replaced as a unit. Send photos of the shaft, the ports and the inside of the case drain, plus the code, and say which route you want quoted.'],
      ['Which makers\u2019 motors can be matched from a photo and a code?',
        'Codes from Eaton, Danfoss, Char-Lynn, Parker and Rexroth are read the same way: displacement, shaft, mounting and port layout first, then brake and gearbox. A photo of the label plus the machine model is usually enough to propose a match, because the label carries the size while the machine carries the duty.'],
      ['Motor on its own, or the complete travel or swing assembly?',
        'Different quotation scopes. A bare motor, a motor with brake, and a complete reduction drive with gearbox are three different items, and on excavators the assembly is usually what fails. Mark the required items on an exploded view and the scope is fixed in one reply.'],
      ['Does displacement decide torque?',
        'Torque comes from displacement multiplied by pressure drop, and speed from displacement and flow. A motor with a different displacement can deliver the same torque at a different pressure and speed, so the duty point decides whether it is an acceptable replacement.'],
      ['What has to be checked about the case drain?',
        'Its position, its size and whether the motor runs in open or closed circuit. A drain port in the wrong place can foul the mounting or starve the case, and a motor with no drain cannot be used where the case has to be vented.']
    ]
  }
};

export const guideFor = group => CATEGORY_GUIDES[group?.slug] || null;
