// Articles for /blog. Plain data: the pages are rendered from this list on the server at build time,
// so a new post only needs an entry here (plus a sitemap regeneration).

export const POSTS = [
  {
    slug: 'how-to-identify-a-hydraulic-pump-from-its-nameplate',
    date: '2026-12-18',
    title: 'How to identify a hydraulic pump from its nameplate',
    description:
      'A nameplate photo plus five details is usually enough to match a hydraulic pump. Here is what each field tells you, and which differences still cause a wrong replacement.',
    kicker: 'MODEL MATCHING',
    intro:
      'Most hydraulic pump inquiries fail for the same reason: the model number on the inquiry does not describe the pump on the machine. A nameplate answers that in one photo, if you photograph the right part of it.',
    sections: [
      {
        heading: 'Start with the plate, not the invoice',
        paragraphs: [
          'A pump is not one part number. The same series is built in several displacements, rotations, mounting patterns and control types, and the plate is where those variants are actually recorded. An invoice or a parts list often carries the machine maker\u2019s internal number, which does not cross-reference to the pump series on its own.'
        ]
      },
      {
        heading: 'Five photos that cover almost every case',
        paragraphs: ['Take these before you write the inquiry. They take two minutes and remove most of the back-and-forth later.'],
        list: [
          'The nameplate, straight on, filling the frame, with all lines readable',
          'The whole pump from the shaft side',
          'The mounting flange and bolt pattern',
          'The ports, so the position of each port is visible',
          'The control or compensator on top of the pump, if there is one'
        ]
      },
      {
        heading: 'What the fields mean',
        paragraphs: ['The exact layout differs by maker, but the information falls into the same groups.'],
        list: [
          'Series code \u2014 the family the pump belongs to; this is what the catalog searches on',
          'Displacement \u2014 usually in cm\u00b3/rev or ml/rev, sometimes coded as a number inside the model',
          'Pressure \u2014 rated and peak pressure, or a pressure class code',
          'Rotation \u2014 clockwise or counter-clockwise, seen from the shaft end; a code letter often carries it',
          'Mounting \u2014 SAE or ISO flange size, and the shaft type (spline, keyed, tapered)',
          'Control \u2014 pressure compensator, load sensing, torque limiting, or a plain pump'
        ]
      },
      {
        heading: 'Where replacements still go wrong',
        paragraphs: [
          'Two pumps with the same series and displacement can still differ in ways that stop them fitting: opposite rotation, a different shaft, ports on the other side, or a control the machine does not need. Those differences are rarely in the main model number \u2014 they sit in the suffix, or only on the plate.',
          'This is why a nameplate photo is worth more than a typed model. If the suffix is unreadable, say so in the inquiry instead of guessing it; a supplier who knows the series can often narrow it from the machine and the photo.'
        ]
      },
      {
        heading: 'What to send for a quotation',
        paragraphs: ['A complete first message is short:'],
        list: [
          'Model or series code exactly as printed, including the suffix',
          'Nameplate photo and one photo of the pump installed, if possible',
          'Quantity and destination country',
          'The machine it sits on, and what it is doing wrong',
          'Any deadline you are working to'
        ]
      }
    ],
    faqs: [
      [
        'The nameplate is worn off. Can the pump still be identified?',
        'Often yes. The mounting flange, shaft, port layout and overall shape usually narrow it to a series, and the machine model narrows it further. Send photos of those four things and the machine details.'
      ],
      [
        'Is a photo of the model number enough?',
        'It identifies the series, not the variant. Rotation, shaft and control type decide whether the replacement fits, and those are usually elsewhere on the plate or visible only in a wider photo.'
      ],
      [
        'Do you need the original brand to quote?',
        'No. The series code and the application are enough to review a matching route. Brand names are used to describe the component being sourced.'
      ]
    ],
    related: [
      { label: 'Hydraulic pumps in the catalog', href: '/products?family=Pumps' },
      { label: 'Send the model for a quotation', href: '/quote' }
    ]
  },
  {
    slug: 'hydraulic-pump-replacement-five-details-that-decide-fit',
    date: '2026-12-18',
    title: 'Hydraulic pump replacement: the five details that decide whether it fits',
    description:
      'Displacement, pressure, mounting, rotation and control type. If any one of them is wrong, a pump that looks identical will not work in the machine.',
    kicker: 'REPLACEMENT SOURCING',
    intro:
      'A replacement pump can look identical on the bench and still be unusable. These five details are what separate a drop-in replacement from a part that has to go back.',
    sections: [
      {
        heading: '1. Displacement',
        paragraphs: [
          'Displacement, in cm\u00b3/rev, sets the flow at a given speed. A smaller pump slows every function on the machine; a larger one changes cycle times and can overload the circuit. Match it exactly where the original value is known, and treat a near value as a question, not a substitute.'
        ]
      },
      {
        heading: '2. Pressure rating',
        paragraphs: [
          'Continuous and peak ratings are different numbers, and a pump rated for the wrong one will pass a bench test and fail in service. Ask for both when you compare offers, and check them against the system relief setting rather than the machine\u2019s nominal pressure.'
        ]
      },
      {
        heading: '3. Mounting and shaft',
        paragraphs: [
          'Flange size and bolt pattern decide whether the pump bolts up; shaft type decides whether the coupling engages. Splined, keyed and tapered shafts are not interchangeable, and an adapter is rarely an acceptable answer on a machine that runs every day.'
        ]
      },
      {
        heading: '4. Rotation',
        paragraphs: [
          'Clockwise or counter-clockwise, seen from the shaft end. A pump built for the opposite rotation will run, but it will not build pressure correctly, and on some designs it damages itself quickly. Confirm it from the plate, not from the direction the machine happens to turn.'
        ]
      },
      {
        heading: '5. Control type',
        paragraphs: [
          'A pressure-compensated pump, a load-sensing pump and a plain pump of the same size behave differently in the circuit. Fitting a plain pump where the machine expects load sensing usually shows up as heat, slow functions or a stalled engine under load.'
        ]
      },
      {
        heading: 'How to check an offer before you accept it',
        paragraphs: ['Put the five values side by side on one line and compare them with the plate. If a supplier cannot state one of them, ask for it in writing before the order.'],
        list: [
          'Displacement, pressure rating, flange and shaft, rotation, control',
          'Photo of the actual unit offered, not only a catalog image',
          'Lead time and what happens if the fit is wrong'
        ]
      }
    ],
    faqs: [
      [
        'Can a different brand replace the original pump?',
        'Often yes, when the five fit details match. Brand substitution is a sourcing decision; the hydraulic interface is what decides whether the machine runs.'
      ],
      [
        'Is a higher pressure rating always safer?',
        'Not automatically. The rating has to suit the circuit and the relief setting, and the mounting and control still have to match.'
      ],
      [
        'What if only the machine model is known?',
        'Send the machine model, year and a photo of the installed pump. That is usually enough to narrow the series and confirm the remaining details with you.'
      ]
    ],
    related: [
      { label: 'Browse hydraulic pumps', href: '/products?family=Pumps' },
      { label: 'How to read a pump nameplate', href: '/blog/how-to-identify-a-hydraulic-pump-from-its-nameplate' }
    ]
  },
  {
    slug: 'electromagnetic-flowmeter-selection-checklist',
    date: '2026-12-18',
    title: 'Electromagnetic flowmeter selection: a checklist before you ask for a price',
    description:
      'Liner, electrode, grounding, straight pipe runs and output signal decide whether an electromagnetic flowmeter works on your line. Here is the order to settle them in.',
    kicker: 'INSTRUMENTATION',
    intro:
      'Electromagnetic flowmeters are easy to buy and hard to buy correctly. The price depends on four choices that are not visible in a model number, and getting one wrong is expensive to fix after installation.',
    sections: [
      {
        heading: 'First: is the liquid conductive?',
        paragraphs: [
          'An electromagnetic flowmeter measures flow from the voltage a conductive liquid generates as it moves through a magnetic field. Pure water, distilled water, most oils and many solvents are outside that range. Before comparing models, confirm the liquid is conductive and check its conductivity value against the meter\u2019s minimum requirement.'
        ]
      },
      {
        heading: 'Liner and electrode are the two materials that matter',
        paragraphs: ['The wetted parts decide service life more than the electronics do.'],
        list: [
          'Liner: rubber types for water and slurries, PTFE or PFA for aggressive chemicals and higher temperatures',
          'Electrode: stainless steel for benign water, Hastelloy or tantalum for acids, titanium for chlorides',
          'Process connection: wafer, flanged or sanitary, matching the pipe standard on site'
        ]
      },
      {
        heading: 'Installation conditions that change the model',
        paragraphs: [
          'The meter needs a full pipe and a developed flow profile. Plan for straight runs upstream and downstream, and confirm the pipe is always full at that point \u2014 a vertical run with upward flow is the easiest way to guarantee it.',
          'Grounding is not optional. The sensor has to be at the same potential as the liquid, usually through grounding rings or a grounded flange, and plastic or lined pipe makes that harder.'
        ]
      },
      {
        heading: 'Signal and output',
        paragraphs: [
          'Decide what the control system expects before you choose the transmitter: 4\u201320 mA, pulse, HART, Modbus or a combination. Also settle the power supply, the enclosure rating and whether the display has to be readable outdoors.'
        ]
      },
      {
        heading: 'The eight fields to send',
        paragraphs: ['With these, a supplier can quote a specific configuration instead of a generic one.'],
        list: [
          'Liquid and its conductivity, temperature and pressure',
          'Pipe size, standard and material',
          'Minimum and maximum flow rate',
          'Liner and electrode preference, if known',
          'Process connection type',
          'Output signal and power supply',
          'Installation position and grounding arrangement',
          'Quantity and destination'
        ]
      }
    ],
    faqs: [
      [
        'Can one flowmeter cover a wide flow range?',
        'Within limits. Each size has a usable velocity range, and a meter sized for the maximum flow may read poorly at the minimum. Send both ends of the range so the size can be checked.'
      ],
      [
        'Do I need a grounding ring?',
        'Usually with lined or plastic pipe, and often with metal pipe where the flange is not a reliable ground. It is cheaper to decide at quotation than after installation.'
      ],
      [
        'Is the flowmeter supplied with a calibration certificate?',
        'Ask for the documents you need in the inquiry. Documentation is confirmed per order, so it should be stated before the quotation is accepted.'
      ]
    ],
    related: [
      { label: 'Industrial instruments in the catalog', href: '/products?family=Industrial%20Instruments' },
      { label: 'Request a quotation', href: '/quote' }
    ]
  }
];

export const postBySlug = (slug) => POSTS.find((post) => post.slug === slug) || null;

export const postHref = (post) => `/blog/${post.slug}`;