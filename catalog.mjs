import { assetUrl } from './config.mjs';

// Verified Jamaican Supplier Rates (Graham's Hardware JMD live listings, Dec 2026)
export const SUPPLIER_RATES_JMD = {
  lumber_2x4x10_pt: 1644.99,
  lumber_2x4x12_pt: 1695.99,
  lumber_2x4x14_pt: 2066.99,
  lumber_2x4x16_pt: 2250.00,
  lumber_2x4x18_pt: 2750.00,
  lumber_2x4x20_pt: 3316.99,
  ply_3_8_dress: 3750.00,      // Graham's Hardware 3/8-9mm Dress Ply (interior/dry only)
  ply_5_8_form: 3900.00,       // Graham's Hardware 5/8 (15mm) Form Ply
  ply_t1_11_ext: 7600.00,      // Graham's Hardware T1-11 Exterior Plywood
  door_pine_6panel: 12500.00,  // Graham's Hardware Pine Door 6 Panel 32x80
  door_flush_ply: 6500.00,     // Graham's Hardware Flush Ply Door 32x80
  hardware_allowance: 2850.00, // Fasteners, bolts, washers, sealant per cassette
  labour_per_hour: 1850.00     // Workshop crew rate JMD/hr
};

// Active Cassette Catalog: Verified Material + Labour Cost vs. Handbook Retail Price (JMD)
export const CASSETTES = [
  {
    code: 'SO',
    name: 'Solid Wall Cassette (50x98 in)',
    photo: 'media/sandbox-captures/input_file_115.png',
    loadBearing: true,
    widthIn: 50,
    heightIn: 98,
    // 2x 16ft PT 2x4 (4,500) + 1x T1-11 Exterior Ply (7,600) + hardware (2,850) + 2.7h labour (4,995)
    materialCostJMD: 14950,
    labourHours: 2.7,
    unitCostJMD: 19945,
    retailPriceJMD: 42100
  },
  {
    code: 'GL',
    name: 'Louvre & Glass Cassette (50x98 in)',
    photo: 'media/sandbox-captures/input_file_116.png',
    loadBearing: true,
    widthIn: 50,
    heightIn: 98,
    // Framing + exterior trim (7,350) + cedar/glass louvre insert allowance (26,500) + hardware (3,400) + 3.4h labour (6,290)
    materialCostJMD: 37250,
    labourHours: 3.4,
    unitCostJMD: 43540,
    retailPriceJMD: 75400
  },
  {
    code: 'DR',
    name: 'Exterior Door Cassette (50x98 in)',
    photo: 'media/sandbox-captures/input_file_117.png',
    loadBearing: true,
    widthIn: 50,
    heightIn: 98,
    // Framing + header (8,200) + Pine 6-Panel Door (12,500) + hinges/lockset/jamb (14,800) + 3.8h labour (7,030)
    materialCostJMD: 35500,
    labourHours: 3.8,
    unitCostJMD: 42530,
    retailPriceJMD: 85800
  },
  {
    code: 'SV',
    name: 'Service / Utility Cassette (50x98 in)',
    photo: 'media/sandbox-captures/input_file_118.png',
    loadBearing: true,
    widthIn: 50,
    heightIn: 98,
    // Framing + T1-11 + access hatch & conduit chase (21,400) + 3.1h labour (5,735)
    materialCostJMD: 21400,
    labourHours: 3.1,
    unitCostJMD: 27135,
    retailPriceJMD: 53500
  },
  {
    code: 'UP',
    name: 'Upper / Clerestory Cassette (50x26 in)',
    photo: 'media/sandbox-captures/input_file_119.png',
    loadBearing: true,
    widthIn: 50,
    heightIn: 26,
    // 1x 16ft PT 2x4 (2,250) + 0.34 sheet T1-11 (2,584) + hardware (1,650) + 1.5h labour (2,775)
    materialCostJMD: 6484,
    labourHours: 1.5,
    unitCostJMD: 9259,
    retailPriceJMD: 21500
  },
  {
    code: 'FL',
    name: 'Floor Deck Cassette (48x96 in)',
    photo: 'media/sandbox-captures/input_file_120.png',
    loadBearing: true,
    widthIn: 48,
    heightIn: 96,
    // 3x 16ft PT 2x4 joists (6,750) + 1x 5/8 Form/Structural Ply (3,900) + hardware (2,850) + 2.2h labour (4,070)
    materialCostJMD: 13500,
    labourHours: 2.2,
    unitCostJMD: 17570,
    retailPriceJMD: 36500
  },
  {
    code: 'RF',
    name: 'Roof Cassette (48x96 in)',
    photo: 'media/sandbox-captures/input_file_121.png',
    loadBearing: true,
    widthIn: 48,
    heightIn: 96,
    // 3x 16ft PT 2x4 rafters (6,750) + 3/8 Ply sheathing (3,750) + zinc roofing & fasteners (6,200) + 2.5h labour (4,625)
    materialCostJMD: 16700,
    labourHours: 2.5,
    unitCostJMD: 21325,
    retailPriceJMD: 44000
  }
];

export const HERO_SCENES = [
  { id: 'hero-day', time: 'day', weather: 'clear', title: 'Midday Sun', path: 'media/sandbox-captures/input_file_0.png', fallback: 'media/sandbox-captures/input_file_1.png' },
  { id: 'hero-golden', time: 'golden', weather: 'clear', title: 'Golden Hour', path: 'media/sandbox-captures/input_file_10.png', fallback: 'media/sandbox-captures/input_file_100.png' },
  { id: 'hero-dusk', time: 'dusk', weather: 'clear', title: 'Twilight Glow', path: 'media/sandbox-captures/input_file_101.png', fallback: 'media/sandbox-captures/input_file_100.png' },
  { id: 'hero-night', time: 'night', weather: 'clear', title: 'Starry Night', path: 'media/sandbox-captures/input_file_102.png', fallback: 'media/sandbox-captures/input_file_103.png' },
  { id: 'hero-rain', time: 'day', weather: 'rain', title: 'Tropical Rain', path: 'media/sandbox-captures/input_file_104.png', fallback: 'media/sandbox-captures/input_file_108.png' },
  { id: 'hero-dawn', time: 'dawn', weather: 'partly_cloudy', title: 'Highland Dawn', path: 'media/sandbox-captures/input_file_109.png', fallback: 'media/sandbox-captures/input_file_110.png' },
  { id: 'hero-overcast', time: 'day', weather: 'overcast', title: 'Misty Overcast', path: 'media/sandbox-captures/input_file_111.png', fallback: 'media/sandbox-captures/input_file_112.png' },
  { id: 'hero-detail', time: 'day', weather: 'clear', title: 'Cassette Joinery', path: 'media/sandbox-captures/input_file_113.png', fallback: 'media/sandbox-captures/input_file_114.png' }
];

export const DOC_LIBRARY = [
  { id: 'handbook', title: 'Bucht Werke Handbook', path: 'docs/Bucht_Werke_Handbook.pdf', category: 'Core' },
  { id: 'journal', title: 'Bucht Werke Journal', path: 'docs/Bucht_Werke_Journal.pdf', category: 'Core' },
  { id: 'buyer', title: 'Bucht Werke Buyer Guide', path: 'docs/Bucht_Werke_Buyer.pdf', category: 'Commercial' },
  { id: 'records', title: 'Bucht Werke Records', path: 'docs/Bucht_Werke_Records.pdf', category: 'Operations' },
  { id: 'requests', title: 'Bucht Werke Requests', path: 'docs/Bucht_Werke_Requests.pdf', category: 'Operations' },
  { id: 'pilot-brief', title: 'Pilot Brief', path: 'docs/Pilot_Brief.pdf', category: 'Pilot' },
  { id: 'neueklasse-adult', title: 'Neueklasse Adult', path: 'docs/Neueklasse_Adult.pdf', category: 'Catalog' },
  { id: 'neueklasse-junior', title: 'Neueklasse Junior', path: 'docs/Neueklasse_Junior.pdf', category: 'Catalog' },
  { id: 'homes', title: 'Bucht Werke Homes', path: 'docs/homes/Bucht_Werke_Homes.pdf', category: 'Homes' },
  { id: 'design', title: 'Workshop Design', path: 'docs/workshop/Bucht_Werke_Design.pdf', category: 'Workshop' },
  { id: 'pilot', title: 'Workshop Pilot', path: 'docs/workshop/Bucht_Werke_Pilot.pdf', category: 'Workshop' }
];

export function pickHeroScene(time = 'day', weather = 'clear') {
  if (weather === 'rain') return HERO_SCENES.find((s) => s.weather === 'rain') || HERO_SCENES[0];
  return HERO_SCENES.find((s) => s.time === time && s.weather === weather)
    || HERO_SCENES.find((s) => s.time === time)
    || HERO_SCENES[0];
}

export function getPublicCatalog() {
  return {
    supplierRatesJMD: SUPPLIER_RATES_JMD,
    brandMarks: { mark: assetUrl('media/mark.svg'), ridge: assetUrl('media/ridge.svg') },
    cassettes: CASSETTES.map((c) => {
      const grossProfitJMD = c.retailPriceJMD - c.unitCostJMD;
      const grossMarginPct = Number(((grossProfitJMD / c.retailPriceJMD) * 100).toFixed(1));
      return { ...c, grossProfitJMD, grossMarginPct, photoUrl: assetUrl(c.photo) };
    }),
    heroes: HERO_SCENES.map((h) => ({ ...h, url: assetUrl(h.path), fallbackUrl: assetUrl(h.fallback) })),
    docs: DOC_LIBRARY.map((d) => ({ ...d, url: assetUrl(d.path) }))
  };
}
