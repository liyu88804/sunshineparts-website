// Industrial instrumentation: pressure, temperature, level and flow measurement.
// Each model card carries the series brand so buyers can match it to a nameplate,
// and six view images (main, detail, connection, features, application, exploded).
// Images are WebP derivations of the customer product set (see scripts/build-instrument-images.mjs).

const gallery = (slug, count) => Array.from({ length: count }, (_, index) => `/assets/images/instruments/${slug}/${String(index + 1).padStart(2, '0')}.webp`);

const build = ({ family, model, name, fit, images, key, brand }) => ({
  family,
  model,
  name,
  brand,
  fit,
  sourceTitle: `SUNSHINE PARTS industrial instrument range — ${model} ${name}`,
  image: images[0],
  gallery: images.slice(1),
  imageType: 'verified',
  key
});

const FAMILY = 'Industrial Instruments';

export const instrumentProducts = [
  build({
    family: FAMILY,
    model: 'Rosemount 1208',
    brand: 'Rosemount',
    name: '80 GHz non-contacting radar level transmitter (1208A / 1208C) for liquid and open-channel measurement',
    fit: 'Tanks, sumps and open channels in water, wastewater and chemical service',
    images: gallery('1208', 6),
    key: 'instrument-rosemount-1208'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 2088G',
    brand: 'Rosemount',
    name: 'Gauge pressure transmitter with 4–20 mA HART output and optional local display',
    fit: 'Pressure, level and flow reference measurement on gas, steam and liquid lines',
    images: gallery('2088g', 6),
    key: 'instrument-rosemount-2088g'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 2120/2130',
    brand: 'Rosemount',
    name: 'Vibrating fork liquid level switch for high and low level alarm duty',
    fit: 'Overflow protection, pump dry-run protection and tank level switching',
    images: gallery('21202130', 6),
    key: 'instrument-rosemount-21202130'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 3051SF',
    brand: 'Rosemount',
    name: 'Differential pressure flowmeter with integral Annubar (3051SFA) or compact orifice (3051SFC) element',
    fit: 'Steam, gas and liquid flow measurement in process and utility lines',
    images: gallery('3051sf', 6),
    key: 'instrument-rosemount-3051sf'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 5300',
    brand: 'Rosemount',
    name: 'Guided wave radar level and interface transmitter with rod, cable or coaxial probe',
    fit: 'High-temperature and high-pressure tanks, oil/water interface and hydrocarbon service',
    images: gallery('5300', 6),
    key: 'instrument-rosemount-5300'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 5408',
    brand: 'Rosemount',
    name: '26 GHz non-contacting radar level transmitter for liquids, slurries and bulk solids',
    fit: 'Storage tanks, silos and process vessels with vapour, foam or dust present',
    images: gallery('5408', 6),
    key: 'instrument-rosemount-5408'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 644',
    brand: 'Rosemount',
    name: 'Temperature transmitter for RTD and thermocouple input with 4–20 mA HART output',
    fit: 'Head-mount, field-mount and DIN rail temperature measurement points',
    images: gallery('644', 6),
    key: 'instrument-rosemount-644'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 8600D',
    brand: 'Rosemount',
    name: 'Vortex shedding flowmeter for steam, gas and liquid service',
    fit: 'Utility and industrial flow measurement where no moving parts are preferred',
    images: gallery('8600d', 6),
    key: 'instrument-rosemount-8600d'
  }),
  build({
    family: FAMILY,
    model: 'Rosemount 8750W',
    brand: 'Rosemount',
    name: 'Electromagnetic flowmeter for conductive liquids with 4–20 mA HART output',
    fit: 'Water, wastewater and process water lines from DN15 upward',
    images: gallery('8750w', 6),
    key: 'instrument-rosemount-8750w'
  })
];

export const instrumentCategoryImage = '/assets/images/instruments/category/industrial-instruments-category.webp';