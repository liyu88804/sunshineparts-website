// Process control valves and accessories: positioners, pressure regulators, control valves and
// limit switches. Models are listed with their brand designation so buyers can match nameplates.
// Images are WebP derivations of the customer product set (see scripts/build-valve-images.mjs).

const gallery = (slug, count) => Array.from({ length: count }, (_, index) => `/assets/images/process/${slug}/${String(index + 1).padStart(2, '0')}.webp`);

const build = ({ family, model, name, fit, images, key, brand }) => ({
  family,
  model,
  name,
  brand,
  fit,
  sourceTitle: `SUNSHINE PARTS process control range — ${model} ${name}`,
  image: images[0],
  gallery: images.slice(1),
  imageType: 'verified',
  key
});

const FAMILY = 'Process Control Valves';

export const processControlProducts = [
  build({
    family: FAMILY,
    model: 'ABB EDP300',
    brand: 'ABB',
    name: 'Electro-pneumatic valve positioner with local interface for linear and rotary actuators',
    fit: 'Pneumatic control valves, dampers and part-turn actuators in process loops',
    images: gallery('abb-edp300', 6),
    key: 'process-abb-edp300'
  }),
  build({
    family: FAMILY,
    model: 'ABB TZIDC V18345',
    brand: 'ABB',
    name: 'Electro-pneumatic valve positioner for linear and rotary actuators with position feedback',
    fit: 'Pneumatic actuators on control valves, with 4–20 mA control signal',
    images: gallery('abb-tzidc-v18345', 5),
    key: 'process-abb-tzidc-v18345'
  }),
  build({
    family: FAMILY,
    model: 'Siemens SIPART PS2',
    brand: 'Siemens',
    name: 'Electro-pneumatic positioner for linear and part-turn actuators with diagnostic options',
    fit: 'Control valves, butterfly and ball valve actuators in process plants',
    images: gallery('siemens-sipart-ps2', 3),
    key: 'process-siemens-sipart-ps2'
  }),
  build({
    family: FAMILY,
    model: 'Fisher 627',
    brand: 'Fisher',
    name: 'Direct-operated pressure reducing regulator for steam, air, water and process liquids',
    fit: 'Steam lines, compressed air, water and low-pressure process regulation',
    images: gallery('fisher-627', 6),
    key: 'process-fisher-627'
  }),
  build({
    family: FAMILY,
    model: 'Fisher MR95H',
    brand: 'Fisher',
    name: 'High-pressure direct-operated pressure reducing regulator for gas, steam and liquids',
    fit: 'High inlet pressure reduction on gas, steam and liquid service lines',
    images: gallery('fisher-mr95h', 6),
    key: 'process-fisher-mr95h'
  }),
  build({
    family: FAMILY,
    model: 'Fisher V150',
    brand: 'Fisher',
    name: 'Segmented ball control valve with pneumatic or manual actuation for throttling service',
    fit: 'Throttling control of gas, liquid and slurry lines in process plants',
    images: gallery('fisher-v150', 6),
    key: 'process-fisher-v150'
  }),
  build({
    family: FAMILY,
    model: 'GO Switch 73',
    brand: 'GO Switch',
    name: 'Valve position limit switch with lever or proximity actuation for open/closed feedback',
    fit: 'On/off valve position feedback to PLC, DCS and interlock circuits',
    images: gallery('go-switch-73', 6),
    key: 'process-go-switch-73'
  })
];

export const processControlCategoryImage = '/assets/images/process/category/process-valves-category.webp';


