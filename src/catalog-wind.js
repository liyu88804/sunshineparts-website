// Wind power line-up: small wind turbines (horizontal and vertical axis) plus the permanent magnet
// generators used in them. Images are derived from the poster set in scripts/build-wind-images.mjs.
// Commercial terms stay "on request" until a quotation is issued.
// Names deliberately avoid repeating the power rating: the model already carries "10kW HAWT", so the
// page title reads "10kW HAWT · Horizontal Axis Wind Turbine Generator..." instead of doubling it.

export const windProducts = [
  {
    family: 'Wind Power',
    model: '10kW HAWT',
    name: 'Horizontal Axis Wind Turbine Generator for distributed and remote power systems',
    fit: 'Distributed power, remote sites, telecom and off-grid hybrid systems',
    image: '/assets/images/wind/10kw-hawt/01.webp',
    gallery: [
      '/assets/images/wind/10kw-hawt/02.webp',
      '/assets/images/wind/10kw-hawt/03.webp',
      '/assets/images/wind/10kw-hawt/04.webp',
      '/assets/images/wind/10kw-hawt/05.webp',
      '/assets/images/wind/10kw-hawt/06.webp'
    ],
    imageType: 'catalog-local',
    key: 'wind-10kw-hawt'
  },
  {
    family: 'Wind Power',
    model: '5kW HAWT',
    name: 'Horizontal Axis Wind Turbine Generator for home and remote power supply',
    fit: 'Home, farm, cabin and remote site power supply',
    image: '/assets/images/wind/5kw-hawt/01.webp',
    gallery: ['/assets/images/wind/5kw-hawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-5kw-hawt'
  },
  {
    family: 'Wind Power',
    model: '20kW HAWT',
    name: 'Horizontal Axis Wind Turbine Generator for commercial and off-grid sites',
    fit: 'Commercial sites, farms, islands and microgrid projects',
    image: '/assets/images/wind/20kw-hawt/01.webp',
    gallery: ['/assets/images/wind/20kw-hawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-20kw-hawt'
  },
  {
    family: 'Wind Power',
    model: '50kW HAWT',
    name: 'Horizontal Axis Wind Turbine Generator for grid-tie and microgrid projects',
    fit: 'Microgrid, industrial campus and grid-tie projects',
    image: '/assets/images/wind/50kw-hawt/01.webp',
    gallery: ['/assets/images/wind/50kw-hawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-50kw-hawt'
  },
  {
    family: 'Wind Power',
    model: 'H-Type VAWT',
    name: 'Vertical Axis Wind Turbine Generator for urban rooftops and distributed sites',
    fit: 'Urban rooftops, roadside, telecom towers and distributed sites',
    image: '/assets/images/wind/h-type-vawt/01.webp',
    gallery: ['/assets/images/wind/h-type-vawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-h-type-vawt'
  },
  {
    family: 'Wind Power',
    model: 'Helical VAWT',
    name: 'Vertical Axis Wind Turbine Generator with helical blades for low-noise installations',
    fit: 'Residential, park, campus and low-noise installations',
    image: '/assets/images/wind/helical-vawt/01.webp',
    gallery: ['/assets/images/wind/helical-vawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-helical-vawt'
  },
  {
    family: 'Wind Power',
    model: '5kW VAWT MPPT',
    name: 'Vertical Axis Wind Turbine with MPPT Controller for home off-grid power',
    fit: 'Home off-grid power with solar hybrid, battery bank and inverter',
    image: '/assets/images/wind/5kw-vawt-mppt/01.webp',
    gallery: ['/assets/images/wind/5kw-vawt-mppt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-5kw-vawt-mppt'
  },
  {
    family: 'Wind Power',
    model: '1-10kW VAWT',
    name: 'Vertical Axis Wind Turbine Generator series for residential, farm and telecom systems',
    fit: 'Residential, farm, telecom and off-grid systems',
    image: '/assets/images/wind/1-10kw-vawt/01.webp',
    gallery: ['/assets/images/wind/1-10kw-vawt/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-1-10kw-vawt'
  },
  {
    family: 'Wind Power',
    model: '500W-5kW PMSG',
    name: 'Axial Flux Coreless Permanent Magnet Generator Alternator for wind turbines',
    fit: 'Small wind turbine building, retrofit and generator assembly',
    image: '/assets/images/wind/500w-5kw-pmsg/01.webp',
    gallery: ['/assets/images/wind/500w-5kw-pmsg/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-500w-5kw-pmsg'
  },
  {
    family: 'Wind Power',
    model: 'Disc PMDG',
    name: 'Disc-Type Permanent Magnet Generator for low-speed wind power systems',
    fit: 'Wind turbine integration and low-speed direct drive applications',
    image: '/assets/images/wind/disc-pmdg/01.webp',
    gallery: ['/assets/images/wind/disc-pmdg/02.webp'],
    imageType: 'catalog-local',
    key: 'wind-disc-pmdg'
  }
];