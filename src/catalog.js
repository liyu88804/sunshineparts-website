// Curated rows ship with the app; the large imported catalogue is loaded by hydrateCatalog().

import { processControlProducts, processControlCategoryImage } from './catalog-process.js';
import { instrumentProducts, instrumentCategoryImage } from './catalog-instruments.js';
import { brandForModel } from './catalog-brands.js';

const curatedProducts = [{"family":"Pumps","model":"K5V80","name":"Hydraulic Piston Pump for construction equipment","fit":"Construction equipment and mobile machinery","sourceTitle":"Wholesale Supply Durable Construction Fast Response K5V80 Mobile Hydraulic Piston Pump for Construction Equipment","image":"/assets/images/K5V80-main.jpg","key":"curated-k5v80"},{"family":"Pumps","model":"K3V63DT","name":"Axial Piston Pump for crawler excavator main hydraulic systems","fit":"Excavators and mobile hydraulic systems","sourceTitle":"Direct Factory High Pressure Compact K3V63DT Axial Piston Pump for Crawler Excavator Main Hydraulic Systems","image":"/assets/images/K3V63-K3V112-K5V80-main.jpg","key":"curated-k3v63dt"},{"family":"Pumps","model":"K3V112DT","name":"Axial Piston Pump for excavator main hydraulic systems","fit":"Excavator main and auxiliary hydraulic systems","sourceTitle":"Wholesale Supply High Pressure Compact Reliable K3V112DT Axial Piston Pump for Excavator Main Hydraulic Systems","image":"/assets/images/K3V63-K3V112-K5V80-main.jpg","key":"curated-k3v112dt"},{"family":"Pumps","model":"A11VO130","name":"Mobile Axial Piston Pump for construction machinery, excavators and industrial hydraulics","fit":"Construction machinery, excavators and industrial hydraulics","sourceTitle":"OEM Heavy Duty Low Pulsation A11vo130 Mobile Hydraulic Pump for Construction Machinery and Excavator and Industrial Hydraulics and Lifting Equipment","image":"/assets/images/A11VO130-main.jpg","key":"curated-a11vo130"},{"family":"Pumps","model":"PGH4-2X / R900086356","name":"Internal Gear Hydro Rotary Pump for industrial hydraulic systems","fit":"Industrial hydraulic systems","sourceTitle":"OEM Compact Durable XLF R900086356 PGH4-2X-020RR11VU2 / R900932140 PGH4-2X-025RE11VU2 Internal Gear Hydro Rotary Pump for Industry","image":null,"key":"curated-pgh42xr900086356"},{"family":"Pumps","model":"LA4SG500HD","name":"Hydraulic Piston Pump for excavators, forestry machinery and industrial hydraulics","fit":"Excavators, forestry machinery and industrial hydraulics","sourceTitle":"ODM Stable Flow Low Pulsation La4sg500HD High Volume Variable Hydraulic Piston Pump for Excavator and Forestry Machinery and Industrial Hydraulics","image":null,"key":"curated-la4sg500hd"},{"family":"Pumps","model":"XLF VARIABLE VANE","name":"Vane Pump for agricultural machinery and power units","fit":"Agricultural machinery and power units","sourceTitle":"Wholesale Supply Stable Flow Low Noise XLF Variable Displacement Double Single Hydraulic Vane Pump for Agricultural Machinery Together with Power Units","image":null,"key":"curated-xlfvariablevane"},{"family":"Pumps","model":"XLF HIGH PRESSURE PISTON","name":"Hydraulic Pump for excavators and marine equipment","fit":"Excavators and marine equipment","sourceTitle":"Bulk Supply High Pressure Compact Design Durable Construction XLF High Pressure Piston Hydraulic Pump for Excavator and Marine Equipment","image":null,"key":"curated-xlfhighpressurepiston"},{"family":"Pumps","model":"SAUER VARIABLE AXIAL","name":"Axial Piston Pump for agricultural machinery and power units","fit":"Agricultural machinery and power units","sourceTitle":"Wholesale Supply Stable Flow Low Noise Sauer Variable Adjustable Double Axial Piston Pump for Agricultural Machinery Together with Power Units","image":null,"key":"curated-sauervariableaxial"},{"family":"Pumps","model":"XLF RADIAL PISTON","name":"Radial Piston Pump for mobile machinery and mining equipment","fit":"Mobile machinery and mining equipment","sourceTitle":"Bulk Supply Low Noise Fast Response Wear Resistant XLF High Pressure Variable Industrial Hydraulic Radial Piston Pump for Mobile Machinery and Mining Equipment","image":null,"key":"curated-xlfradialpiston"},{"family":"Pumps","model":"XLF DOUBLE TANDEM","name":"Hydraulic Pump for marine equipment and construction equipment","fit":"Marine equipment and construction equipment","sourceTitle":"Bulk Supply Reliable Output High Pressure XLF Double Tandem Hydraulic Pump for Marine Equipment and Construction Equipment","image":null,"key":"curated-xlfdoubletandem"},{"family":"Pumps","model":"SAUER MOBILE","name":"Mobile Hydraulic Pump for machinery, excavators and mining equipment","fit":"Machinery, excavators and mining equipment","sourceTitle":"Wholesale Supply High Pressure Compact Design Durable Construction Sauer Mobile Hydraulic Pump for Machinery and Excavator and Mining Equipment","image":null,"key":"curated-sauermobile"},{"family":"Valves","model":"MSV98321PPL","name":"Hydraulic Control Valve for excavator and machine tools","fit":"Excavators and machine tools","sourceTitle":"Factory Direct Sensitive Response Adjustable Setting Msv98321ppl Hydraulic Control Valve Block for Excavator and Machine Tools","image":null,"key":"curated-msv98321ppl"},{"family":"Valves","model":"YUCIYUKEN PROPORTIONAL","name":"Proportional Valve for mobile machinery and material handling","fit":"Mobile machinery and material handling","sourceTitle":"ODM Continuous Duty Direct Acting Yuciyuken Electric Servo Directional Control Hydraulic Proportional Valve for Mobile Machinery and Material Handling","image":null,"key":"curated-yuciyukenproportional"},{"family":"Valves","model":"VHS","name":"Hydraulic Valve for material handling","fit":"Hydraulic presses","sourceTitle":"Bulk Supply Easy Installation Smooth Operation Hvhs2000-02-X1 Quick Exhaust Shutoff Pneumatic Safety Valve for Material Handling","image":null,"key":"curated-vhs"},{"family":"Valves","model":"VICKERS LOAD SENSING","name":"Control Valve for process machinery","fit":"Process machinery","sourceTitle":"Wholesale Supply Compact Design High Flow Tokimec Vickers Load Sensing Hydraulic Directional Control Valve for Process Machinery","image":null,"key":"curated-vickersloadsensing"},{"family":"Valves","model":"SUN HYDRAULICS","name":"Flow Control Valve for test equipment","fit":"Test equipment","sourceTitle":"Project Supply Adjustable Setting Sensitive Response Sun Hydraulics Variable Hydraulic Flow Control Valve for Test Equipment","image":null,"key":"curated-sunhydraulics"},{"family":"Valves","model":"DSG-01-3C2-D24-N1-50","name":"Control Valve for excavator systems","fit":"Excavator systems","sourceTitle":"OEM Fast Response Precise Control Yuken DSG-01-3C2-D24-N1-50 Differential Regulating Adjustable Hydraulic Pressure Control Valve for Excavator Systems","image":null,"key":"curated-dsg013c2d24n150"},{"family":"Valves","model":"MPW-01-2-40","name":"Check Valve for marine equipment","fit":"Marine equipment","sourceTitle":"OEM Direct Acting Continuous Duty Durable Construction Yuken MPW-01-2-40 Inline One Way Hydraulic Check Valve for Marine Equipment","image":null,"key":"curated-mpw01240"},{"family":"Valves","model":"ICLX SERVO","name":"Servo Valve for test equipment and industrial automation","fit":"Test equipment and industrial automation","sourceTitle":"Project Supply High Flow Adjustable Setting ICLX Electro Hydraulic Servo Valve for Test Equipment and Industrial Automation","image":null,"key":"curated-iclxservo"},{"family":"Pneumatic Valves","model":"XHNOTION MANUAL SOLENOID","name":"Pneumatic Control Valve for packaging machinery and process control","fit":"Packaging machinery and process control","sourceTitle":"Bulk Supply Low Leakage Compact Design Xhnotion Solenoid Manual Industrial Pneumatic Control Valve for Packaging Machinery and Process Control","image":null,"key":"curated-xhnotionmanualsolenoid"},{"family":"Pneumatic Valves","model":"5/2 AIR CONTROL","name":"Pneumatic Directional Valve for material handling and textile machinery","fit":"Material handling and textile machinery","sourceTitle":"ODM Pilot Operated Manual Override Xhnotion Electro Air Control 5 2 Pneumatic Directional Valve for Material Handling and Textile Machinery","image":null,"key":"curated-52aircontrol"},{"family":"Pneumatic Valves","model":"AIR PILOT","name":"Pneumatic Valve for packaging machinery and process control","fit":"Packaging machinery and process control","sourceTitle":"Bulk Supply Low Noise Pilot Operated Xhnotion Electro Pneumatic Air Pilot Valve for Packaging Machinery Together with Process Control","image":null,"key":"curated-airpilot"},{"family":"Pneumatic Valves","model":"NAMUR SOLENOID","name":"Pneumatic Valve for air circuits and robotic systems","fit":"Air circuits and robotic systems","sourceTitle":"Factory Direct Fast Response Low Noise Xhnotion Control Pneumatic Namur Solenoid Valve for Air Circuits Together with Robotic Systems","image":null,"key":"curated-namursolenoid"},{"family":"Pneumatic Valves","model":"MANUAL MECHANICAL","name":"Pneumatic Valve for machine tools and industrial machinery","fit":"Machine tools and industrial machinery","sourceTitle":"ODM Durable Construction Manual Override Xhnotion Manual Hand Operated Control Mechanical Pneumatic Valve for Machine Tools and Industrial Machinery","image":null,"key":"curated-manualmechanical"},{"family":"Valves","model":"RG-20","name":"Hydraulic Valve for material handling","fit":"Material handling","sourceTitle":"Direct Factory Precise Control Reliable Sealing Low Power Xingyu RG-20 Lockout Manual Pneumatic Safety Valve for Material Handling","image":null,"key":"curated-rg20"},{"family":"Valves","model":"SOFT START SAFETY","name":"Soft Start Valve for robotic systems and food equipment","fit":"Robotic systems and food equipment","sourceTitle":"Wholesale Supply Low Power Direct Acting Xhnotion Air Preparation Safety Exhaust Electro Pneumatic Soft Start Valve for Robotic Systems and Food Equipment","image":null,"key":"curated-softstartsafety"},{"family":"Pneumatic Valves","model":"AIRTAC SOFT START","name":"Pneumatic Soft Start Valve for packaging machinery","fit":"Packaging machinery","sourceTitle":"Factory Direct Continuous Duty Low Leakage Compact Design Airtac Pneumatic Soft Start Valve for Packaging Machinery","image":null,"key":"curated-airtacsoftstart"},{"family":"Cylinders","model":"XINGYU DOUBLE ACTING","name":"Air Cylinder for packaging machinery and clamping systems","fit":"Packaging machinery and clamping systems","sourceTitle":"ODM Strong Load Capacity Low Maintenance Xingyu Double Acting Single Industrial Pneumatic Air Cylinder for Packaging Machinery and Clamping Systems","image":null,"key":"curated-xingyudoubleacting"},{"family":"Cylinders","model":"GSE-80","name":"Pneumatic Air Cylinder for lifting equipment","fit":"Lifting equipment","sourceTitle":"Project Supply Strong Load Capacity Durable Construction Xingyu GSE-80 Large Standard Compressed Pneumatic Air Cylinder for Lifting Equipment","image":null,"key":"curated-gse80"},{"family":"Cylinders","model":"COMPACT SHORT STROKE","name":"Air Cylinder for positioning systems","fit":"Positioning systems","sourceTitle":"Factory Direct Low Friction Continuous Duty Fast Response Xingyu Compact Air Short Stroke Space Saving Pneumatic Cylinder for Positioning Systems","image":null,"key":"curated-compactshortstroke"},{"family":"Cylinders","model":"MINI ROUNDLINE","name":"Pneumatic Cylinder for clamping systems","fit":"Clamping systems","sourceTitle":"ODM Continuous Duty Accurate Positioning Xhnotion Push to Connect Round Body Air Mini Roundline Pneumatic Cylinder for Clamping Systems","image":null,"key":"curated-miniroundline"},{"family":"Cylinders","model":"MUB","name":"Rodless Pneumatic Cylinder for printing equipment","fit":"Printing equipment","sourceTitle":"Wholesale Supply High Precision Accurate Positioning Xhnotion MUB Linear Air Rodless Pneumatic Cylinder for Printing Equipment","image":null,"key":"curated-mub"},{"family":"Cylinders","model":"GHz2-6D","name":"Pneumatic Actuator for machine tools and industrial machinery","fit":"Machine tools and industrial machinery","sourceTitle":"ODM Durable Construction Double Acting GHz2-6D Single Air Powered Pneumatic Actuator for Machine Tools and Industrial Machinery","image":null,"key":"curated-ghz26d"},{"family":"Cylinders","model":"ROTARY ACTUATOR","name":"Rotary Actuator for production lines and machine tools","fit":"Production lines and machine tools","sourceTitle":"OEM Double Acting Low Maintenance Xingyu Compact High Torque Hydraulic Pneumatic Rotary Actuator for Production Lines Together with Machine Tools","image":null,"key":"curated-rotaryactuator"},{"family":"Valves","model":"AIR SPRING","name":"Bellow Rubber for automation equipment and vehicle suspension","fit":"Automation equipment and vehicle suspension","sourceTitle":"ODM Reliable Sealing Continuous Duty Xhnotion Industrial Bellow Rubber Air Spring for Automation Equipment and Vehicle Suspension","image":null,"key":"curated-airspring"}];

export const products = [...curatedProducts, ...processControlProducts, ...instrumentProducts];

const normModel = (m) => String(m || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const productKey = (product) => normModel(product.model)
  ? `m:${normModel(product.model)}`
  : `n:${product.family}|${product.sourceTitle}`;

// The 600+ imported rows are only needed by the catalogue listing and the product pages, so they
// are pulled in on demand instead of riding along with every page (1.6 MB of the first load).
export const allProducts = [];
export const productsWithImages = [];
export const families = ['All', 'Pumps', 'Valves', 'Solenoid Valves', 'Pneumatic Valves', 'Cylinders', 'Process Control Valves', 'Industrial Instruments', 'Turbocharger', 'Motors'];

const categoryImages = {
  Pumps: '/assets/images/category-pump-representative.webp',
  Valves: '/assets/images/category-hydraulic-valve-representative.webp',
  'Pneumatic Valves': '/assets/images/category-pneumatic-valve-representative.webp',
  Cylinders: '/assets/images/category-cylinder-representative.webp',
  'Process Control Valves': processControlCategoryImage,
  'Industrial Instruments': instrumentCategoryImage
};

// Rebuilds both live arrays in place so modules that already hold a reference see the full catalogue
// once it arrives. The curated rows always come first, which keeps the home page cards stable.
// Most imported pump rows are titled "Hydraulic Pump ..." regardless of type. The series tells us the
// real one, so the label is corrected here instead of being left generic (or wrong) in <title>.
const PUMP_SERIES_TYPES = [
  [/A10V|A4VG|A4V|A11V|A20V|A8V|A2FO|A2F|K3V|K7V|AP2D|HPV|PISTON/i, 'Axial Piston'],
  [/PGH|PGH4|HG0|NBZ/i, 'Gear'],
  [/PV2R|VQ|25VQ|35VQ|\bVP\b/i, 'Vane']
];

function normalizePumpName(product) {
  if (product.family !== 'Pumps') return product;
  const name = String(product.name || '');
  if (!/^(Mobile )?Hydraulic Pump\b/.test(name)) return product;
  const model = String(product.model || '');
  const match = PUMP_SERIES_TYPES.find(([pattern]) => pattern.test(model));
  if (!match) return product;
  return { ...product, name: name.replace(/^(Mobile )?Hydraulic Pump/, (whole, mobile) => `${mobile || ''}${match[1]} Pump`) };
}

// Normalize before the category, detail, and JSON-LD renderers read the same row.
// Imported indicative ranges are not quotes for a particular coil or assembly.
function publicTerms(row, family = row.family, inherited = false) {
  const listingId = [row.image, ...(Array.isArray(row.gallery) ? row.gallery : [])]
    .map(url => String(url || '').split('/product-gallery/')[1]?.split('/')[0])
    .find(Boolean) || row.productId;
  // Corrections are keyed by listing ID. Model strings alone can identify multiple offers.
  if (String(listingId || '').toLowerCase() === 'xavrzadjzcpo') {
    family = 'Air Springs';
    row = { ...row, family, name: 'Air suspension bellows', brand: '', fit: 'Air suspension', sourceTitle: 'Air suspension bellows' };
  }
  const disputed = /4V310-10\b/i.test(row.model || '') || ['RGKYUBsEXjry','rABYpdsvlNUj'].includes(listingId);
  if (disputed) row = { ...row, brand: '', sourceTitle: '4V310-10 pneumatic valve', name: '4V310-10 pneumatic valve' };
  const requestOnly = inherited || disputed || family === 'Air Springs' ||
    /4V310-08|3051SF|EVR20|TB2568|CT12B|compact short stroke|^M8$/i.test(row.model || '') ||
    ['KTHRWlEDhNpj','CGPUcRZgHjpA','qaBYpcsVLNUw'].includes(listingId) ||
    (/valve/i.test(family) && (/\bASCO\b/i.test(row.brand || '') || /^ASCO\b/i.test(row.model || ''))) ||
    /^Rosemount\s+8750W$/i.test(String(row.model || '').trim());
  const genericRange = family === 'Solenoid Valves' &&
    /\$\s*2\.85\s*[-–]\s*4\.55(?!\d)/.test(row.price || '');
  if (!requestOnly && !genericRange && !row.variants?.length) return row;
  const result = { ...row };
  if (requestOnly || genericRange) result.price = '';
  if (requestOnly || genericRange) { result.moq = ''; result.quoteOnly = true; }
  if (row.variants?.length) {
    result.variants = row.variants.map(variant => publicTerms(variant, family, requestOnly || genericRange));
  }
  return result;
}

function applyCatalog(importedProducts) {
  const importedByKey = new Map(importedProducts.map((product) => [productKey(product), product]));
  const enrichedProducts = products.map((product) => {
    const imported = importedByKey.get(productKey(product));
    if (!imported) return product;
    return {
      ...imported,
      ...product,
      image: imported.image || product.image,
      gallery: imported.gallery || product.gallery,
      imageType: imported.imageType || product.imageType,
      imageStatus: imported.imageStatus || product.imageStatus,
      productId: imported.productId || product.productId,
      sourceUrl: imported.sourceUrl || product.sourceUrl,
      price: imported.price || product.price,
      moq: imported.moq || product.moq,
      variants: imported.variants || product.variants
    };
  });
  const importedKeys = new Set(products.map(productKey));
  const additionalProducts = importedProducts.filter((product) => !importedKeys.has(productKey(product)));
  const nextAllProducts = [...enrichedProducts, ...additionalProducts].map(normalizePumpName).map((product) => (
    product.brand ? product : { ...product, brand: brandForModel(product.family, product.model) }
  )).map(row => publicTerms(row));

  const verifiedImagesByFamily = new Map();
  nextAllProducts.forEach((product) => {
    if (!product.image || product.imageType === 'representative') return;
    const images = verifiedImagesByFamily.get(product.family) || [];
    if (!images.includes(product.image)) images.push(product.image);
    verifiedImagesByFamily.set(product.family, images);
  });
  const familyImageIndexes = new Map();

  const nextProductsWithImages = nextAllProducts.map((product) => {
    if (product.image) return { ...product, image: product.image, imageType: product.imageType || 'verified' };
    const pool = verifiedImagesByFamily.get(product.family) || [];
    const imageIndex = familyImageIndexes.get(product.family) || 0;
    familyImageIndexes.set(product.family, imageIndex + 1);
    const image = pool.length ? pool[imageIndex % pool.length] : categoryImages[product.family] || '/assets/images/placeholder.svg';
    return { ...product, image, imageType: pool.length ? 'catalog-local' : 'representative' };
  });

  allProducts.length = 0;
  allProducts.push(...nextAllProducts);
  productsWithImages.length = 0;
  productsWithImages.push(...nextProductsWithImages);
}

applyCatalog([]);

let complete = false;
let pending = null;

export const isCatalogComplete = () => complete;

export function hydrateCatalog() {
  if (complete) return Promise.resolve(productsWithImages);
  if (!pending) {
    pending = import('./catalog-import.js')
      .then((module) => {
        applyCatalog(module.importedProducts);
        complete = true;
        return productsWithImages;
      })
      .catch((error) => {
        pending = null;
        console.warn('catalog data unavailable', error);
        return productsWithImages;
      });
  }
  return pending;
}

// Brand coverage per family, shown on category pages and family headings.
// These are the makes buyers ask for by name; each part is supplied and shipped by SUNSHINE PARTS.
export const familyBrands = {
  Pumps: ['Rexroth', 'Kawasaki', 'Parker', 'Danfoss', 'Eaton', 'Yuken', 'Nachi', 'Linde', 'KYB'],
  Valves: ['Rexroth', 'Yuken', 'Atos', 'Vickers', 'HAWE', 'Wandfluh', 'Parker', 'Moog', 'Hydac', 'Sun Hydraulics', 'Daikin', 'Tokyo Keiki'],
  'Solenoid Valves': ['ASCO', 'Rexroth', 'Parker', 'Bürkert', 'Danfoss', 'ODE', 'SMC', 'Festo', 'CKD', 'Mindman', 'MAC', 'Norgren', 'AVENTICS', 'Atos'],
  'Pneumatic Valves': ['ASCO', 'AVENTICS', 'SMC', 'Festo', 'AirTAC', 'CKD', 'Mindman', 'MAC', 'Norgren', 'Parker'],
  Cylinders: ['Festo', 'SMC', 'AirTAC', 'Parker', 'CKD', 'AVENTICS', 'Rexroth', 'Eaton', 'HYVA', 'Hengli', 'Rotork', 'Bray'],
  Turbocharger: ['Holset', 'Garrett', 'BorgWarner', 'IHI', 'Mitsubishi', 'Komatsu', 'Cummins', 'Caterpillar'],
  Motors: ['Rexroth', 'Kawasaki', 'Danfoss', 'Parker', 'Eaton', 'Linde', 'Nabtesco', 'KYB', 'Doosan', 'Bonfiglioli', 'Comer', 'White', 'M+S Hydraulic', 'Hägglunds', 'Staffa', 'SAI', 'Poclain'],
  'Process Control Valves': ['ABB', 'Siemens', 'Fisher', 'GO Switch'],
  'Industrial Instruments': ['Rosemount', 'Emerson', 'Endress+Hauser', 'Yokogawa', 'Siemens', 'ABB', 'Krohne', 'Honeywell']
};


