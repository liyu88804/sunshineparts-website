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
      '/blog/turbocharger-cartridge-or-complete-unit',
      '/blog/excavator-pump-cross-reference-k3v-k5v'
    ],
    faqs: [
      ['My PC200-6 needs a turbo — is it a KTR110L?', 'No. The PC200-6 is served by 6207-81-8210 / 6207-81-8331 (S6D95L) or 6735-81-8300 / 6735-81-8031 (S6D102). KTR110L is the large frame used on D155, D375A-5, PC750-6 and HD785-7.'],
      ['What do you need to confirm the match?', 'The machine model and serial, the engine model, and a photo of the tag on the old turbo. The 6505 reference on that tag identifies the exact variant.']
    ]
  }
};

const noteKey = (model) => String(model || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const modelNoteFor = (model) => MODEL_NOTES[noteKey(model)] || null;
