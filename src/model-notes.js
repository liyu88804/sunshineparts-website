// Model-level notes for the English product pages.
// Every value here comes from published series documentation or from parts catalogues
// that list the reference numbers; nothing is estimated. Notes exist only for models
// where a real, checkable body of data could be assembled — the rest of the catalogue
// keeps the neutral template.
//
// Structure per model:
//   title      – section headline, model-led
//   intro      – two paragraphs that replace the generic description copy
//   table      – verified data rows [label, value]
//   fitFor     – where the reference actually belongs
//   notFitFor  – the mix-up this model attracts
//   confusedWith – [reference, why it is different]
//   reading    – internal blog links (real slugs from src/blog.js)
//   faqs       – extra [question, answer] rows folded into the page FAQ

export const MODEL_NOTES = {
  '4m31008': {
    title: '4M310-08: what the NAMUR series data fixes, and what the machine decides',
    intro: [
      'The 4M310-08 is a five-port, two-position NAMUR solenoid valve. Inlet and outlet are both 1/4 in., and the side face carries the NAMUR pad, so the body bolts straight onto a quarter-turn pneumatic actuator without an adapter plate.',
      'The published series data fixes the pressure window, the proof pressure, the temperature range and the aluminium body at 310 g. What it does not fix is the coil: the same 4M310-08 body ships with DC12V, DC24V, AC24V, AC110V or AC220V coils, and the electrical entry and manual override are chosen per order. Those three details are what a quotation has to pin down.'
    ],
    table: [
      ['Valve type', '5 port 2 position (5/2), single solenoid, spring return'],
      ['Port size', 'Inlet = outlet = 1/4 in.'],
      ['Operating pressure', '0.15–0.8 MPa (21–114 psi)'],
      ['Proof pressure', '1.2 MPa (175 psi)'],
      ['Working temperature', '−20 to +70 °C'],
      ['Body material', 'Aluminium alloy'],
      ['Mass (approx.)', '310 g'],
      ['Coil protection', 'IP65 (DIN 40050)'],
      ['Actuation time', '0.05 s and below'],
      ['Coil voltages', 'DC12V · DC24V · AC24V · AC110V · AC220V (selected at order)']
    ],
    fitFor: [
      'Quarter-turn pneumatic actuators with a NAMUR pad',
      'Food equipment and general air circuits — the application recorded for this listing',
      'Retrofit where the failed body was a 4M series NAMUR unit with 1/4 in. ports'
    ],
    notFitFor: [
      'Circuits that need 3/8 in. ports — that body is the 4M310-10',
      'Applications needing memory without a continuous signal — that is the double-solenoid 4M320-08',
      'Inline manifold mounting with no NAMUR pad — the 4V series is the inline family'
    ],
    confusedWith: [
      ['4V310-08', 'Same 1/4 in. ports and the same coil options, but an inline body with no NAMUR pad — it will not bolt onto the actuator'],
      ['4M210-08', 'Smaller NAMUR body: 1/4 in. inlet, 1/8 in. outlet'],
      ['4M310-10', 'Same body, larger ports: 3/8 in. inlet, 1/4 in. outlet'],
      ['4M320-08', 'Double-solenoid version of the same body — keeps position without a continuous signal']
    ],
    reading: [
      '/blog/solenoid-valve-coil-replacement-match-the-label',
      '/blog/4v310-08-vs-4v310-10-solenoid-valve'
    ],
    faqs: [
      ['Can a 4V310-08 replace a 4M310-08?', 'Ports and coil can match while the mounting does not. The 4V body is inline; the 4M body carries the NAMUR pad that bolts to the actuator. Check the actuator interface before ordering.'],
      ['Which coil voltage should I specify?', 'Tell us the supply available on the panel. The 4M310-08 is offered with DC12V, DC24V, AC24V, AC110V and AC220V coils; the coil is part of the order, not a fixed feature of the body.']
    ]
  },

  kp35: {
    title: 'KP35: a fixed-geometry wastegate turbo, and the engines it actually serves',
    intro: [
      'The KP35 is a fixed-geometry turbo for small diesel engines. The passage feeding the turbine never changes shape; boost is capped by an integral wastegate that lets part of the exhaust bypass the turbine, and the actuator rod setting decides the point where that valve begins to open.',
      'That fixed geometry explains where the unit sits in a range: on the 1.3 and 1.5 litre diesel families it serves the lower-output versions, while the variable-vane unit covers the higher outputs. It also explains the usual failure order — actuator rod and wastegate first, then bearing housing and wheels — because the rod setting carries the boost control.'
    ],
    table: [
      ['Type', 'Fixed geometry, integral wastegate with pneumatic actuator rod'],
      ['Application class', '1.2–1.5 L passenger-car and light-commercial diesel'],
      ['Engines commonly listed', 'Fiat/GM 1.3 JTD Multijet (SJTD, Z13DT) · Opel 1.3 CDTI · Suzuki 1.3 DDiS · Renault 1.5 dCi (K9K) lower outputs'],
      ['Reference families', '5435 988 00xx · 5435 970 00xx · 5435 971 00xx'],
      ['Rotor group', 'Journal bearing, oil-cooled bearing housing'],
      ['Compressor wheel (5435 988 0005 group)', 'Inducer 25.9 mm · exducer 37 mm · 5+5 blades'],
      ['Turbine wheel (same group)', 'Inducer 27.6 mm · exducer 34.7 mm · 9 blades'],
      ['Variable-vane alternative on the same engines', 'BV39 / BV38 — different boost control, not interchangeable']
    ],
    fitFor: [
      'Fiat 1.3 JTD / Multijet with the SJTD or Z13DT engine',
      'Opel 1.3 CDTI applications (Corsa, Agila, Combo, Tigra)',
      'Suzuki 1.3 DDiS and Renault 1.5 dCi K9K in its lower-output form',
      'Any unit whose label reference begins 5435'
    ],
    notFitFor: [
      'Higher-output versions of the same engines that were built with a variable-vane unit — the ECU drives vanes, not a wastegate',
      'The 2.0 TDI application where a KP35 appears only as the high-pressure stage of an R2S compound set together with a K04 — one unit cannot replace the pair'
    ],
    confusedWith: [
      ['BV39 / BV38', 'Variable-vane units on the same 1.3 and 1.5 diesel families: no wastegate, a vane ring at the turbine inlet, and a different actuator'],
      ['R2S (K04 + KP35)', 'Compound set used on 2.0 TDI applications — the KP35 is one stage of two, not a stand-alone replacement']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit'
    ],
    faqs: [
      ['How do I tell a KP35 from a BV39?', 'Read the label: references beginning 5435 are KP35 fixed-geometry units, 5439 references are BV39 variable-vane. On the bench, a vane ring at the turbine inlet means variable geometry.'],
      ['Can I fit a KP35 where the car originally had a BV39?', 'No. The boost is controlled differently — wastegate rod against ECU-driven vanes — so the replacement has to match the control strategy the engine was calibrated for.']
    ]
  },

  ktr110l: {
    title: 'KTR110L: the machine cluster this reference really covers',
    intro: [
      'KTR110L is a large-frame Komatsu turbo, and it is the reference most often ordered for the wrong machine. The KTR110L part numbers that appear in parts catalogues belong to the big dozers, the PC750-6 excavator and the HD785-7 haul truck — not to a PC200-6, whose engine takes a smaller frame unit.',
      'This matters commercially: the two look alike in photos and both get sold as a "construction machinery turbo", while the flange pattern, the oil feed position and the actuator set differ. The machine serial plus the number stamped on the old unit tag settles it in one step.'
    ],
    table: [
      ['Series', 'Komatsu KTR110, large frame'],
      ['Variants seen in catalogues', 'KTR110L · KTR110L-897A · KTR110L-584E'],
      ['D155 dozer', '6505-65-5020 · 6505-68-5010 · 55195268'],
      ['HD785-7 haul truck', '6505-67-5030 · 6505-67-5040'],
      ['D375A-5 / D155 (KTR110L-897A)', '6505-61-5051'],
      ['PC750-6, SAA6D140E-3N-8 (KTR110L-584E)', '6505-65-5091 · 6505-65-5090 · 6505-61-5850']
    ],
    fitFor: [
      'Komatsu D155 and D375A-5 dozers',
      'Komatsu PC750-6 excavator with the SAA6D140E-3N-8 engine',
      'Komatsu HD785-7 haul truck',
      'Any unit whose tag carries one of the 6505 references listed above'
    ],
    notFitFor: [
      'PC200-6 / PC220-6 — those engines use 6207-81-8210 (S6D95L) or 6735-81-8300 (S6D102)',
      'PC300-5 / PC300-6 — 6222-81-8210, SA6D108 frame',
      'Any application where the failed unit is a T04E08 or HX35 frame'
    ],
    confusedWith: [
      ['6207-81-8210 / 6207-81-8220', 'PC200 / PC220, S6D95 frame — smaller housing and different flange'],
      ['6735-81-8300 / 6735-81-8031', 'PC200-6 with S6D102 engine, HX35 frame'],
      ['6222-81-8210', 'PC300-5/6 with SA6D108 engine — often quoted as a "PC turbo" alongside the KTR110L']
    ],
    reading: [
      '/blog/komatsu-excavator-turbo-cross-reference-model-to-part-number',
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/excavator-pump-cross-reference-k3v-k5v'
    ],
    faqs: [
      ['My PC200-6 needs a turbo — is it a KTR110L?', 'No. The PC200-6 is served by 6207-81-8210 / 6207-81-8331 (S6D95L) or 6735-81-8300 / 6735-81-8031 (S6D102). KTR110L is the large frame used on D155, D375A-5, PC750-6 and HD785-7.'],
      ['What do you need to confirm the match?', 'The machine model and serial, the engine model, and a photo of the tag on the old turbo. The 6505 reference on that tag identifies the exact variant.']
    ]
  },

  gt2260v: {
    title: 'GT2260V: one model name, four reference families',
    intro: [
      'The GT2260V is Garrett\'s variable-nozzle turbo for 3.0 litre six-cylinder diesels. A ring of movable vanes sits at the turbine inlet in place of a wastegate, so one housing behaves like a small A/R at low engine speed and a large one near rated power.',
      'The four reference families it is sold under belong to different vehicles: 742730 and 725364 to BMW\'s M57 3.0 d, 765985 to the later X5 / X6 3.0 sd, and 753959 to the Iveco Daily 3.0 F1C. They share a model name and little else that matters — the turbine housing, the outlet flange and the actuator are set per application, so the reference on the tag selects the part, not the name.'
    ],
    table: [
      ['Type', 'Variable nozzle turbine (VNT); no wastegate'],
      ['Reference families', '742730 · 725364 · 765985 · 753959'],
      ['BMW applications listed', '530d / 730d (M57N, M57TU, M57DTUE65) · X5 3.0d (M57N) · X5 / X6 3.0 sd'],
      ['BMW OE examples', '7790306G / 7790308G (742730) · 11657796314 (765985)'],
      ['Iveco application listed', 'Daily 3.0 F1C, Euro III'],
      ['Iveco OE examples', '504093025 · 504093025C (753959)'],
      ['Catalogue variants listed', '742730-5001S / -5003S / -5015S / -5018S · 753959-0001 to -0004 · 765985-0001 to -0006'],
      ['Later generation', 'GTB2260VK — redesigned aerodynamics, electronically actuated vane ring']
    ],
    fitFor: [
      'BMW 530d and 730d with M57N / M57TU where the tag reads 742730 or 725364',
      'BMW X5 / X6 3.0 sd where the tag reads 765985',
      'Iveco Daily 3.0 F1C where the tag reads 753959 and the OE number is 504093025',
      'Any core whose label reference is one of the four families above'
    ],
    notFitFor: [
      'Vehicles that left the factory with a GTB2260VK — later generation wheels and an electronic actuator, so the boost map does not carry over',
      'A different 3.0 d reference than the one on your tag — the name matches, the housing and actuator do not',
      'Fixed-geometry wastegate applications, where the manifold and the control strategy are different again'
    ],
    confusedWith: [
      ['725364 vs 742730', 'Both are GT2260V units listed for the BMW M57 3.0 d, but against different power ratings and build dates — 725364 sits with the M57TU / M57DTUE65 applications, 742730 with the 160 kW M57N. Ordering by model name alone gets the wrong one'],
      ['765985', 'The X5 / X6 3.0 sd reference; same model name, different build and a different OE family (11657796314)'],
      ['753959', 'Iveco Daily housing and outlet — it will not meet a BMW manifold'],
      ['GTB2260VK', 'The generation that replaced the GT: different compressor and turbine aerodynamics, and an electronic actuator in place of the pneumatic one, so the ECU calibration does not match']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/how-to-identify-a-hydraulic-pump-from-its-nameplate'
    ],
    faqs: [
      ['Is a GT2260V a direct replacement for a GTB2260VK?', 'No. The GTB generation has different wheel aerodynamics and drives the vanes electronically; the actuator and the boost map the ECU expects are not the same. Match the reference family and the actuator.'],
      ['Which reference do I need?', 'The one on the tag of the failed unit — 742730, 725364, 765985 or 753959 — together with the vehicle OE number. All four are sold as GT2260V, and only the reference tells them apart.']
    ]
  },

  rhc93: {
    title: 'RHC93: the IHI frame for Isuzu 6WG1 machines',
    intro: [
      'RHC93 is the IHI RHC9 frame built for Isuzu\'s 6WG1 — the 15.681 litre six (147 × 154 mm) that powers Hitachi\'s heavy excavators from the ZX600 upward. It is a full displacement class larger than the RHG6 used on 6HK1 machines, and both get sold under the same "Isuzu excavator turbo" description.',
      'Parts catalogues attach three Isuzu numbers to RHC93: 114400-3840, 114400-3841 and 114400-3970, with short specs CIDL, CIDU and CIDP and V-codes VB300019, VA300025 and VA300022. The build, not the model name, separates them — so the number on the old unit or its tag is the only reliable selector.'
    ],
    table: [
      ['Series', 'IHI RHC9, large frame, oil-cooled bearing housing'],
      ['Engine', 'Isuzu 6WG1T / 6WG1TC — 15,681 cc, 147 × 154 mm, six cylinder'],
      ['Isuzu 114400-3840', 'Short spec CIDL, VA/VB300019'],
      ['Isuzu 114400-3841', 'Short spec CIDU, VA300025'],
      ['Isuzu 114400-3970', 'Short spec CIDP, VA300022'],
      ['Build reference listed for 114400-3970', 'RHC93-19223Q39NHBRL7417CC'],
      ['Housing geometry (same listing)', 'Turbine A/R 39 · compressor angle 218° · turbine angle 38°'],
      ['Machines listed with 6WG1', 'Hitachi ZX600 (BB-6WG1X) · ZX800 / ZX850H (BB-6WG1T)']
    ],
    fitFor: [
      'Hitachi ZX600, ZX800 and ZX850H with the 6WG1 engine',
      'Isuzu 6WG1T / 6WG1TC applications where the tag reads 114400-3840, -3841 or -3970',
      'Rebuilds where the old CHRA carries an RHC9 / RHC93 casting mark'
    ],
    notFitFor: [
      'ZX330 / ZX350 class machines — the 6HK1 takes RHG6 (114400-3890 / -3900 / -4380), a smaller frame',
      '6BG1 machines such as the EX200 series — those use RHE61 or RHC7 references',
      '6SD1 machines — RHE7 (114400-3341)',
      'Any 6HK1 / 6UZ1 application, which sits one or two displacement classes below 6WG1'
    ],
    confusedWith: [
      ['RHC92 (114400-3830, VA300018)', 'Same 6WG1 engine family and the same frame size; catalogues list RHC92 against the 6WG1T build while RHC93 covers the 6WG1TC numbers, so take the OEM number rather than the name'],
      ['RHG6 (114400-3890 / -3900 / -4380)', 'The 6HK1 (7,790 cc) turbo used on ZX330-class machines — a smaller frame with different flanges'],
      ['RHE7 (114400-3341)', '6SD1 engine, another frame again, frequently quoted as "the Isuzu six-cylinder turbo"']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/isuzu-excavator-turbo-cross-reference-engine-class',
      '/blog/excavator-pump-cross-reference-k3v-k5v'
    ],
    faqs: [
      ['Is RHC93 the turbo for a ZX330?', 'No. The ZX330 runs the Isuzu 6HK1, which takes the RHG6 (114400-3890 / -3900 / -4380). RHC93 belongs to the 6WG1 machines — ZX600, ZX800, ZX850H.'],
      ['Several RHC93 listings quote different part numbers — which is mine?', 'All three are genuine RHC93 references for different builds: 114400-3840, -3841 and -3970. The number on the old unit or its tag decides; a photo of the tag settles it in one step.']
    ]
  },

  rhe6: {
    title: 'RHE6: the frame behind Isuzu 6BG1 and Hino J08C listings',
    intro: [
      'RHE6 sits in the middle of IHI\'s RHE group: above the RHC7 and RHG6 frames used on 6BG1 machines, below the RHE7 that serves 6SD1. Most of the RHE6 demand comes from two engines — Isuzu\'s 6BG1 in construction equipment and Hino\'s J08C in trucks — and from the fact that "RHE" on its own identifies neither.',
      'The catalogue numbers make the split visible. RHE61 carries VA720015 / 114400-3320 and VA720032 / 114400-3480 against 6BG1; the plain RHE6 appears as VA720061 / 114400-4030 with short spec CIDK; RHE62 is listed with 24100-4151A under V-720060. One digit in the reference decides whether the unit fits.'
    ],
    table: [
      ['Series', 'IHI RHE6 — RHE6, RHE61, RHE62 builds'],
      ['Isuzu 6BG1T', '114400-3320 (RHE61, VA720015) · 114400-3480 (RHE61, VA720032)'],
      ['Isuzu 6BG1, construction', '114400-4030 (RHE6, VA720061), short spec CIDK'],
      ['Hino listing', '24100-4151A (RHE62, V-720060), catalogued against J08C'],
      ['Next size up', 'RHE7 — 114400-3341 (VC730022), 6SD1'],
      ['Frame above that', 'RHE8 — 24100-2712A (VC740011), K13C']
    ],
    fitFor: [
      'Isuzu 6BG1 / 6BG1T applications, including the EX200-5 class excavators',
      'Isuzu 6BG1 in construction equipment where the tag reads 114400-4030',
      'Hino trucks where the tag reads 24100-4151A',
      'Rebuilds with an RHE6 / RHE61 casting mark on the old centre housing'
    ],
    notFitFor: [
      '6SD1 engines — that is RHE7 (114400-3341)',
      'Hino K13C — RHE8 (24100-2712A)',
      '6HK1 machines — RHG6 (114400-3890 / -3900 / -4380)',
      '6WG1 heavy excavators — RHC92 / RHC93, a much larger frame'
    ],
    confusedWith: [
      ['RHE7 (114400-3341, VC730022)', 'One digit up, and the 6SD1 unit most often quoted in place of an RHE6 — housing and wheel sizes differ'],
      ['RHE8 (24100-2712A, VC740011)', 'Hino K13C, larger again'],
      ['RHG6 (114400-3890 / -3900)', '6HK1 engine; different frame, and the usual substitute offer when an RHE6 is out of stock'],
      ['RHC7 (114400-2961, VC250074)', '6BG1T but the older, smaller frame — same engine, not the same turbo']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/isuzu-excavator-turbo-cross-reference-engine-class',
      '/blog/excavator-pump-cross-reference-k3v-k5v'
    ],
    faqs: [
      ['Is RHE6 the same as RHE61?', 'RHE61 is a build of the RHE6 family: 114400-3320 (VA720015) and 114400-3480 (VA720032) are RHE61 references, while the plain RHE6 appears as 114400-4030 / VA720061. The OEM number, not the family name, identifies the part.'],
      ['Which engine does RHE6 serve?', 'Catalogue listings tie it to Isuzu 6BG1 / 6BG1T and, for the RHE62 build, to Hino\'s J08C. If your engine is a 6SD1 you are in RHE7 territory; K13C is RHE8.']
    ]
  },

  vb31: {
    title: 'VB31: the IHI variable-nozzle unit on Toyota\'s 2KD-FTV',
    intro: [
      'VB31 is the IHI RHV4 variable-nozzle turbo fitted to Toyota\'s 2KD-FTV 2.5 D-4D. A vane ring replaces the wastegate: an actuator on the compressor side drives it through a crank and unison ring, so the housing gives boost at low engine speed without a bypass valve.',
      'In the aftermarket the same unit is sold under two names at once — VB31 and CT16V — and against two Toyota numbers, 17201-0L070 and 17201-0L071, which cover different build ranges of the same 2.5 D-4D. The fixed-geometry CT16 is a separate turbo, and a CT16 is not a substitute for a CT16V.'
    ],
    table: [
      ['Type', 'Variable nozzle turbine (VNT) with electronic vane actuator'],
      ['Series', 'IHI RHV4, sold as VB31 / CT16V'],
      ['Engine', 'Toyota 2KD-FTV, 2.5 L D-4D'],
      ['Toyota numbers', '17201-0L070 · 17201-0L071'],
      ['Power ratings listed', '88 kW (120 hp) and 106 kW (144 hp) versions'],
      ['Cooling', 'Oil and water cooled'],
      ['Applications listed', 'Hilux Vigo / KUN26 · Fortuner · Innova · HiAce with 2KD-FTV'],
      ['Fixed-geometry sibling', 'CT16 (wastegate) — 17201-0L030 / 17201-30120']
    ],
    fitFor: [
      'Hilux Vigo / KUN26 with the 2KD-FTV 2.5 D-4D',
      'Fortuner, Innova and HiAce with the same engine',
      'Units whose tag reads 17201-0L070 or 17201-0L071'
    ],
    notFitFor: [
      '1KD-FTV 3.0 applications, which use their own numbers (17201-0L040 / -0L041 / -0L042)',
      '1GD-FTV / 2GD-FTV 2.8 and 2.4 engines — later generation VNT, different mounting and control',
      'Vehicles that left the factory with a wastegate CT16 — the ECU has no vane control to drive'
    ],
    confusedWith: [
      ['CT16 (wastegate)', 'Similar housing family, bypass valve instead of vanes: 17201-0L030 / 17201-30120 belong to it. Fitting one where the ECU expects vane control leaves the boost map wrong'],
      ['1KD-FTV CT16V (17201-0L040 / -0L041 / -0L042)', 'The 3.0 litre version of the same idea — different flow and different numbers'],
      ['VB35 / VB41', 'Other IHI variable frames used on different displacements; the model name alone does not cross them']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/china-hydraulic-parts-supplier-checklist'
    ],
    faqs: [
      ['Is VB31 the same as CT16V?', 'In practice yes — CT16V is the name used in aftermarket catalogues for the variable-nozzle 2KD-FTV unit, and VB31 is IHI\'s designation. Both appear against 17201-0L070 / 17201-0L071.'],
      ['My Hilux had a CT16 — can I fit a VB31?', 'No. The CT16 controls boost with a wastegate and the VB31 with vanes; the engine was calibrated for one of them. Replace like for like.'],
      ['Do I need 17201-0L070 or 17201-0L071?', 'They cover different build ranges and ratings of the same 2KD-FTV. Quote the number on the old tag together with the VIN or engine number and the match is unambiguous.']
    ]
  },

  rosemount8750w: {
    title: 'Rosemount 8750W: the configuration decides the meter, not the series',
    intro: [
      'The 8750W is Emerson\'s utility magnetic flowmeter: a flanged sensor with a welded, sealed coil housing and a transmitter that can be integral, remote field mount or wall mount. The series covers line sizes from ½ in (15 mm) to 48 in (1200 mm), and every one of them is a different article once the liner, the electrode and the transmitter are chosen.',
      'That is why a data sheet for the 8750W platform runs to dozens of ordering codes while a request usually arrives as "one 8750W". The tag string on the meter, not the series name, carries the liner, the electrode material, the flange standard, the transmitter style, the supply and the output.'
    ],
    table: [
      ['Series', 'Rosemount 8750W, flanged magnetic flowmeter for utility, water and wastewater'],
      ['Line size', '½ in (15 mm) to 48 in (1200 mm); size codes 005 to 120 and above'],
      ['Base accuracy', '0.5 % of rate standard; 0.2 % high accuracy option (platform data sheet)'],
      ['Velocity range', '0 to 39 ft/s (0 to 12 m/s); preferred service 2 to 20 ft/s (0.6 to 6.1 m/s)'],
      ['Liner options', 'PTFE −29 to 120 °C · ETFE to 149 °C · polyurethane −18 to 60 °C · neoprene to 80 °C · Adiprene'],
      ['Electrodes offered', '316L stainless steel (S) · nickel alloy 276 (H)'],
      ['Electrode types', 'Standard button, bullet-nose, and versions with a reference electrode'],
      ['Not offered on this series', 'Platinum, tantalum and titanium electrodes; hygienic 3-A design'],
      ['Transmitter', 'T integral field mount · R remote field mount · W wall mount'],
      ['Supply', '1 = 90 to 250 VAC · 2 = 12 to 42 VDC'],
      ['Output', 'A = 4–20 mA with HART plus pulse · F = FOUNDATION fieldbus · M = Modbus RS-485'],
      ['Flange codes', 'A1 ASME 150 · A3 ASME 300 · AD / AE AWWA C207 class D / E from 30 in']
    ],
    fitFor: [
      'Water, wastewater, utility and process water lines with conductive fluid',
      'Line sizes from ½ in to 48 in where a flanged sensor is required',
      'Panels with either AC or DC supply and a HART, fieldbus or Modbus host',
      'Applications where the installed meter tag already carries an 8750W string'
    ],
    notFitFor: [
      'Non-conductive fluids — hydrocarbons, solvents and gases are outside any magnetic meter',
      'Aggressive chemical duty that needs a platinum or tantalum electrode; this series does not offer them',
      'Hygienic service (food, beverage, pharmaceutical) — the sanitary sensor is a different model',
      'Lines whose pressure class exceeds the selected flange rating'
    ],
    confusedWith: [
      ['8705 flanged sensor', 'The process-duty flanged sensor rated at 0.25 % of rate with a wider electrode range; a different platform, not a variant of the 8750W'],
      ['8711 wafer sensor', 'Flangeless, 0.15 to 8 in, bolted between flanges — the size range alone shows it is not interchangeable with a 48 in 8750W'],
      ['8732E / 8712E transmitters', 'Transmitter models that can be paired with Rosemount sensors; the letter in the 8750W string sets which one the meter ships with']
    ],
    reading: [
      '/blog/rosemount-8750w-cross-reference-what-has-to-match',
      '/blog/rosemount-8750w-model-code-read-the-tag-before-the-data-sheet',
      '/blog/electromagnetic-flowmeter-selection-checklist'
    ],
    faqs: [
      ['Is an 8750W a wafer or a flanged meter?', 'Flanged. The wafer (flangeless) sensor in the same family is the 8711, and its size range stops at 8 in.'],
      ['Can I put a tantalum electrode in an 8750W?', 'No. The series offers 316L stainless and nickel alloy 276; platinum, tantalum and titanium are not available on it. A quote claiming otherwise is describing a different sensor.'],
      ['What decides the accuracy figure?', 'The transmitter and the calibration option, not the line size. The platform data sheet lists 0.5 % of rate as standard and 0.2 % as the high accuracy option, so the string has to be read together with the transmitter code.']
    ]
  },

  rhf55: {
    title: 'RHF55: one frame, four Subaru VF numbers',
    intro: [
      'RHF55 is an IHI journal-bearing, single-scroll turbo frame used across Subaru\'s EJ25 turbo cars from 2004 to 2021. The frame is shared; the VF code is the build. VF39, VF43, VF48 and VF52 all sit on RHF55 and none of them is a straight swap for another.',
      'So "RHF55" answers what the centre housing is, not what the car needs. The Subaru part number and the VF code decide the compressor cover, the wastegate actuator setting and the outlet.'
    ],
    table: [
      ['Frame', 'IHI RHF55, journal bearing, single scroll, internal wastegate'],
      ['Compressor wheel', '46 mm inducer / 60 mm exducer, 6 + 6 blades'],
      ['Turbine wheel', '53.3 mm / 48 mm, 11 blades'],
      ['Turbine A/R', '18R'],
      ['VF39', '2004–2006 Impreza WRX STI, EJ257 · 14411AA570 / -AA571 / -AA572'],
      ['VF43', '2007 STI · 14411-AA620 · enlarged wastegate port'],
      ['VF48', '2008–2021 STI, EJ257 · 14411AA700'],
      ['VF52', 'Legacy GT / Outback 2.5 · 14411AA760 / -AA800'],
      ['Build example', 'RHF55-94001P18NR5BRL479CBZ (VF39 build)']
    ],
    fitFor: [
      'Subaru EJ25 turbo cars whose tag carries one of the VF numbers above',
      'Units being rebuilt as a cartridge on the original housings',
      'Vehicles staying at factory boost targets'
    ],
    notFitFor: [
      'EJ20 twin-scroll and ball-bearing builds — RHF5HB (VF34, VF36, VF53) is a different frame',
      'Legacy GT VF40 / VF54 — RHF5H, different cover and outlet',
      'Subaru EE20 diesel — RHV4 variable nozzle (VF50, VF55, VF57)',
      'Any request that names RHF55 without the VF code or the Subaru number'
    ],
    confusedWith: [
      ['RHF5HB (VF34 / VF36 / VF53)', 'Ball-bearing EJ20 frame; the centre housing and the wheels differ, so nothing swaps'],
      ['RHF5H (VF40 / VF54)', 'Legacy and Forester XT builds with their own compressor cover'],
      ['RHV4 (VF50 / VF55 / VF57)', 'Variable-nozzle diesel frame on the EE20 — an actuator-driven unit, not a wastegate one']
    ],
    reading: [
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/isuzu-excavator-turbo-cross-reference-engine-class'
    ],
    faqs: [
      ['Will a VF48 fit where a VF39 came off?', 'Both are RHF55 builds, but they are calibrated differently and the Subaru numbers differ (14411-AA572 against 14411-AA700). Treat them as different parts and confirm against the number on the old tag.'],
      ['Is RHF55 the same as RHF5?', 'No. RHF5 is the earlier, smaller frame used on Isuzu 4JX1 and the Duramax LB7; RHF55 is the Subaru EJ25 frame. The number after "RHF" is the frame, and it changes the wheels.'],
      ['Cartridge or complete unit?', 'If the housings are sound, a cartridge keeps the original cover and actuator setting. If the wastegate port or the cover is cracked, the complete unit is the safer route.']
    ]
  },
  '4v31008': {
    title: '4V310-08: what the 4V300 series data fixes, and what the machine decides',
    intro: [
      'The 4V310-08 is a five-port, two-position inline solenoid valve with 1/4 in. ports, single solenoid and spring return. It is the threaded-port counterpart of the 4M310-08, which carries the same function on a NAMUR pad.',
      'The series data fixes the function, the port thread, the pressure window and the temperature range. It does not fix the coil: the same body ships with DC12V, DC24V, AC110V or AC220V coils, and the electrical entry and manual override are chosen per order. Those three fields decide whether the valve drops into an existing panel.'
    ],
    table: [
      ['Valve type', '5 port 2 position (5/2), single solenoid, spring return'],
      ['Port size', 'Inlet = outlet = exhaust = 1/4 in. (08 suffix)'],
      ['Working pressure', '0.15–0.8 MPa'],
      ['Proof pressure', '1.2 MPa'],
      ['Working temperature', '−20 to +70 °C'],
      ['Body material', 'Aluminium alloy'],
      ['Mounting', 'Inline, threaded ports — no NAMUR pad']
    ],
    fitFor: [
      'Double-acting cylinders up to the flow the 1/4 in. ports will pass at the working pressure',
      'Cylinder circuits where the valve sits in the line and the pipework is already threaded 1/4 in.',
      'Replacements where the old body is a 4V300 series 5/2 unit and the coil is being reused or re-ordered with the same voltage'
    ],
    notFitFor: [
      'A circuit that was built around a NAMUR pad valve (4M series) — the pad has no threaded ports, so the pipework changes',
      'A cylinder that needs the extra flow of 3/8 in. ports at the same cycle time',
      'A 5/3 centre condition: the -08 and -10 bodies in this function are 5/2 only'
    ],
    confusedWith: [
      ['4V310-10', 'Same 5/2 function, 3/8 in. ports instead of 1/4 in. Flow capacity changes and the fittings do not interchange.'],
      ['4M310-08', 'Same function and port thread on the valve side, but the body seals against a NAMUR pad and has no threaded work ports.'],
      ['3V210-08', 'Three-port 3/2 body for a single-acting cylinder; the port count and the circuit behaviour are different.']
    ],
    reading: ['/blog/4v310-08-vs-4v310-10-solenoid-valve', '/blog/rexroth-4we-yuken-dsg-vickers-dg4v-directional-valve-code'],
    faqs: [
      ['Is the coil included when I order a 4V310-08?', 'It is ordered with the body but it is a separate line: state the voltage, AC or DC, and the connector type. A body quoted without a coil cannot be commissioned.'],
      ['Can a 4V310-08 be fitted where a 4M310-08 came off?', 'Only with new pipework. The 4M mounts on the actuator pad and has no threaded work ports, so the two are the same circuit in different plumbing.'],
      ['What decides whether the 1/4 in. body is enough?', 'The cylinder speed you need. Flow follows bore area times stroke times cycles per minute, and an undersized valve shows up as a slow stroke or chattering rather than as a leak.']
    ]
  },
  '4v31010': {
    title: '4V310-10: the 3/8 in. body, and when it is the wrong choice',
    intro: [
      'The 4V310-10 carries the same five-port, two-position function as the 4V310-08 with 3/8 in. ports instead of 1/4 in. The suffix is the port thread, not the function, so a page or a quote that shows only the series can hide which of the two is being supplied.',
      'The larger ports pass more flow at the same pressure drop, which is why this body turns up on faster cylinders. It also needs 3/8 in. fittings, so a swap in either direction normally changes the pipework as well as the valve.'
    ],
    table: [
      ['Valve type', '5 port 2 position (5/2), single solenoid, spring return'],
      ['Port size', 'Inlet = outlet = exhaust = 3/8 in. (10 suffix)'],
      ['Working pressure', '0.15–0.8 MPa'],
      ['Proof pressure', '1.2 MPa'],
      ['Working temperature', '−20 to +70 °C'],
      ['Body material', 'Aluminium alloy'],
      ['Mounting', 'Inline, threaded ports — no NAMUR pad']
    ],
    fitFor: [
      'Cylinder circuits where the 1/4 in. body was marginal on cycle time',
      'Replacements on machines already plumbed with 3/8 in. fittings',
      'Applications where pressure drop across the valve matters more than valve cost'
    ],
    notFitFor: [
      'A 1/4 in. installation that would need adaptors on every port — the restriction moves, it does not disappear',
      'A NAMUR pad footprint, which needs the 4M series regardless of port size',
      'A 5/3 function; this body is 5/2'
    ],
    confusedWith: [
      ['4V310-08', 'Same function with 1/4 in. ports. The two are not interchangeable in pipework even though the bodies look alike.'],
      ['4V320-10', 'Double solenoid version of the same 5/2 body: it holds position when the signal is removed, which changes the safe state.'],
      ['4M310-10', 'Same function and port thread, mounted on a NAMUR pad instead of inline.']
    ],
    reading: ['/blog/4v310-08-vs-4v310-10-solenoid-valve', '/blog/solenoid-valve-coil-replacement-match-the-label'],
    faqs: [
      ['Does the 10 suffix mean 10 mm?', 'No. On this series the suffix is the port thread: 08 is 1/4 in., 10 is 3/8 in., 15 is 1/2 in. The number is a series code, not a bore.'],
      ['Will a 4V310-10 make the cylinder faster than the -08?', 'It removes a restriction, so the cylinder sees more flow at the same pressure — but only if the rest of the line can pass it. If the tubing or the fittings are 1/4 in., the larger valve on its own changes little.'],
      ['Can I keep the same coil when changing body size?', 'Yes, if the coil voltage, the power and the connector match and the sleeve diameter is the same. Confirm from the coil label before reusing it.']
    ]
  }
};

const noteKey = (model) => String(model || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const modelNoteFor = (model) => MODEL_NOTES[noteKey(model)] || null;


