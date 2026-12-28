/** The low edge of the single slope. One published stick. Length is printed. */
export const EAVE_GUTTER = {
  sku: "PVC gutter 6 in × 13 ft",
  seller: "Greenwood Plaza",
  price: 3195,
  lengthIn: 156,
} as const;

/** A joint is where two sticks meet. An end closes the run. An outlet lets the water leave. A support holds the run. */
export const EAVE_JOINT = { sku: "PVC gutter joint bracket 6 in", price: 695 } as const;
export const EAVE_END = { sku: "PVC gutter short stop end 6 in", price: 395 } as const;
export const EAVE_OUTLET = { sku: "PVC gutter running outlet 6 in", price: 1095 } as const;
/** Greenwood does not print a spacing. FloPlast’s guide for standard PVC gutter sets a maximum of 1 metre. */
export const EAVE_SUPPORT = { sku: "PVC gutter support bracket 6 in", price: 195, spacingIn: 39.3701 } as const;

/** The printed downpipe is 13 inches. The wall is 98 inches, plus 26 when an upper row is on, plus 6 inches of roof clearance. */
export const EAVE_PIPE = { sku: "PVC gutter downpipe 3 in × 13 in", price: 2995, lengthIn: 13 } as const;
export const EAVE_CONNECTOR = { sku: "PVC gutter connector 3 in", price: 495 } as const;
export const EAVE_BEND = { sku: "PVC gutter pipe bend 92°", price: 795 } as const;
export const EAVE_SHOE = { sku: "PVC gutter shoe 3 in", price: 395 } as const;
/** Greenwood does not print a clip spacing. FloPlast’s guide sets a maximum of 1.8 metres on a downpipe. */
export const EAVE_CLIP = { sku: "PVC gutter pipe clip 3 in", price: 295, spacingIn: 70.8661 } as const;

export function dropInches(upper: boolean) {
  return 98 + (upper ? 26 : 0) + 6;
}

export function dropSet(upper: boolean) {
  const inches = dropInches(upper);
  const pipes = Math.ceil(inches / EAVE_PIPE.lengthIn);
  const connectors = Math.max(0, pipes - 1);
  const clips = Math.ceil(inches / EAVE_CLIP.spacingIn) + 1;
  const bends = 1;
  const shoes = 1;
  const pipeAmount = Math.round(pipes * EAVE_PIPE.price * 100) / 100;
  const connectorAmount = Math.round(connectors * EAVE_CONNECTOR.price * 100) / 100;
  const clipAmount = Math.round(clips * EAVE_CLIP.price * 100) / 100;
  const bendAmount = EAVE_BEND.price;
  const shoeAmount = EAVE_SHOE.price;
  return { inches, pipes, connectors, clips, bends, shoes, pipeAmount, connectorAmount, clipAmount, bendAmount, shoeAmount, amount: pipeAmount + connectorAmount + clipAmount + bendAmount + shoeAmount };
}

/** Same bay the cassette uses: 50 inches, with a 1/8 inch joint. */
export function eaveInches(bays: number) {
  if (bays <= 0) return 0;
  return bays * 50 + Math.max(0, bays - 1) * 0.125;
}

export function gutterSticks(bays: number) {
  const edge = eaveInches(bays);
  if (!edge) return 0;
  return Math.ceil(edge / EAVE_GUTTER.lengthIn);
}

export function supportBrackets(inches: number) {
  if (inches <= 0) return 0;
  return Math.ceil(inches / EAVE_SUPPORT.spacingIn) + 1;
}

export function eaveSet(bays: number) {
  const sticks = gutterSticks(bays);
  const inches = eaveInches(bays);
  if (!sticks) {
    return { sticks: 0, joints: 0, ends: 0, outlets: 0, supports: 0, inches: 0, stickAmount: 0, jointAmount: 0, endAmount: 0, outletAmount: 0, supportAmount: 0, amount: 0 };
  }
  const joints = sticks - 1;
  const ends = 2;
  const outlets = 1;
  const supports = supportBrackets(inches);
  const stickAmount = Math.round(sticks * EAVE_GUTTER.price * 100) / 100;
  const jointAmount = Math.round(joints * EAVE_JOINT.price * 100) / 100;
  const endAmount = Math.round(ends * EAVE_END.price * 100) / 100;
  const outletAmount = Math.round(outlets * EAVE_OUTLET.price * 100) / 100;
  const supportAmount = Math.round(supports * EAVE_SUPPORT.price * 100) / 100;
  return {
    sticks,
    joints,
    ends,
    outlets,
    supports,
    inches,
    stickAmount,
    jointAmount,
    endAmount,
    outletAmount,
    supportAmount,
    amount: stickAmount + jointAmount + endAmount + outletAmount + supportAmount,
  };
}

export const TAX = {
  gct: 0.15,
  gctSince: "1 April 2020",
  gctBefore: 0.165,
  gctBeforeUntil: "31 March 2020",
  telephoneGct: 0.25,
  sctOnTimber: 0,
  registrationThreshold: 15_000_000,
  thresholdSince: "1 April 2025",
} as const;

/** Prices read on 26 December 2026. Released as real published prices. Not contractually fixed past six months. Signing is still pending. */
export const RELEASE = {
  asOf: "2026-12-26",
  until: "2027-06-26",
  status: "Released. Real published price. Not contractually fixed past six months. Signing pending.",
} as const;

export type Offer = {
  sku: string;
  seller: "Graham's Hardware" | "Greenwood Plaza";
  price: number;
  note: string;
};
export const OFFERS: Offer[] = [
  { sku: "2x4x16 pressure treated", seller: "Graham's Hardware", price: 2317.5, note: "St Ann parish stores" },
  { sku: "2x4x16 pressure treated", seller: "Greenwood Plaza", price: 2795, note: "Listed as 2x4x16 WPP" },
  { sku: "2x4x14 pressure treated", seller: "Graham's Hardware", price: 2129, note: "St Ann parish stores" },
  { sku: "2x4x14 pressure treated", seller: "Greenwood Plaza", price: 2595, note: "Listed as 2x4x14 WPP" },
  { sku: "2x4x12 pressure treated", seller: "Graham's Hardware", price: 1746.87, note: "St Ann parish stores" },
  { sku: "2x4x12 pressure treated", seller: "Greenwood Plaza", price: 1995, note: "Listed as 2x4x12 WPP" },
  { sku: "2x6x16 pressure treated", seller: "Greenwood Plaza", price: 3995, note: "No matching Graham's price kept" },
  { sku: "2x8x16 pressure treated", seller: "Greenwood Plaza", price: 4795, note: "No matching Graham's price kept" },
  { sku: "2x8x14 pressure treated", seller: "Graham's Hardware", price: 3553.5, note: "Product page" },
  { sku: "4x4x16 pressure treated", seller: "Greenwood Plaza", price: 6595, note: "Listed as 4x4x16 WPP" },
  { sku: "4x4x16 pressure treated", seller: "Graham's Hardware", price: 5665, note: "About 48–56 lb. A wood stick. It is not the corner." },
  { sku: "1x12x16 untreated yellow pine", seller: "Graham's Hardware", price: 4635, note: "Product page" },
  { sku: "1x12x16 pressure treated", seller: "Greenwood Plaza", price: 6595, note: "Listed as 1x12x16 WPP" },
  { sku: "1x8x16 shot-edge treated", seller: "Greenwood Plaza", price: 3495, note: "Shot edge" },
  { sku: "1x6x16 shot-edge treated", seller: "Greenwood Plaza", price: 3550, note: "Shot edge" },
  { sku: "1x3x16 untreated", seller: "Graham's Hardware", price: 1184.5, note: "Collection page" },
  { sku: "1x3x16 rough untreated", seller: "Greenwood Plaza", price: 1095, note: "Was listed at 1495" },
  { sku: "T1-11 plywood 4x8", seller: "Graham's Hardware", price: 7828, note: "Product page, exterior siding" },
  { sku: "Form ply 15mm 4x8", seller: "Graham's Hardware", price: 4326, note: "Product page. The same shop's front page also showed 4017." },
  { sku: "Construction ply 5/8 4x8", seller: "Greenwood Plaza", price: 5095, note: "H25035318. 4×8 construction ply, 5/8 in. Not a 3/4 sheet." },
  { sku: "Dress ply 3/4 4x8", seller: "Greenwood Plaza", price: 7895, note: "The card says 3/4 in and also 20 mm / 18 mm. Dress ply, not a structural sheet." },
];

export const TIMBER = {
  stick: "2x4x16 pressure treated",
  seller: "Graham's Hardware" as const,
  each: 2317.5,
  sticksPerPanel: 2,
  why: "Two sticks cover the two long sides and two rails of one solid Neueklasse cassette, with offcuts. This is a stick count, not a cutting list from the mill.",
};

export function timberPerPanel() {
  return TIMBER.each * TIMBER.sticksPerPanel;
}

export function gctOn(net: number, rate: number = TAX.gct) {
  return Math.round(net * rate);
}

export function money(value: number) {
  const body = value.toLocaleString("en-JM", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return `J$${body}`;
}

export type Pending = {
  sku: string;
  seller: string;
  price: number;
  ref: string;
};

/** K-Ban Hardware hollow-section category. Each price is the figure on the product page, plus tax. The page does not print the length. It prints “+ TAX” and not the rate. */
export const KBAN_TUBES: Pending[] = [
  { sku: "2525-144", seller: "K-Ban Hardware", price: 12852, ref: "2.5 in × 2.5 in hollow section, 10 gauge. Not the corner. The page does not print the length. The corner is Greenwood SEC-HOL-3X3-10G, 3 in × 3 in, 10 gauge, 20 ft, J$16,495. The Greenwood page does not print whether GCT is inside that figure, so tax is not added." },
  { sku: "2525-142", seller: "K-Ban Hardware", price: 7622.8, ref: "2 in × 2 in hollow section, 12 gauge." },
  { sku: "2525-140", seller: "K-Ban Hardware", price: 5799.04, ref: "1.5 in × 1.5 in hollow section, 12 gauge." },
  { sku: "2525-220", seller: "K-Ban Hardware", price: 4561.44, ref: "2 in × 1 in hollow section, 14 gauge." },
  { sku: "2525-138", seller: "K-Ban Hardware", price: 3468, ref: "1.25 in × 1.25 in hollow section, 14 gauge." },
  { sku: "2525-132", seller: "K-Ban Hardware", price: 2627.52, ref: "1 in × 1 in hollow section, 14 gauge." },
  { sku: "2525-150", seller: "K-Ban Hardware", price: 2570.4, ref: "1.5 in × 1 in hollow section, 16 gauge." },
];

/** Same release as Graham’s and Greenwood. Hardware & Lumber figures are real and published. Signing is pending. Not fixed past 26 June 2027. */
export const PENDING: Pending[] = [
  { sku: "2 in steel angle, 1/4 in thick, 6 m", seller: "Hardware & Lumber", price: 10937.38, ref: "Item H27015605. One bar covers two corners. GCT not stated on the page. The light stiff corner." },
  { sku: "2x4x18 treated SYP", seller: "Hardware & Lumber", price: 3116.5, ref: "Item H24115282. GCT not stated on the page." },
  { sku: "2x4x10 treated SYP", seller: "Hardware & Lumber", price: 1477.27, ref: "Item H24115274. GCT not stated on the page." },
  { sku: "1x3x16 rough untreated SYP", seller: "Hardware & Lumber", price: 1641.77, ref: "Item H24105158. GCT not stated on the page." },
  { sku: "Carib Cement Plus 42.5 kg", seller: "Hardware & Lumber", price: 1656.09, ref: "Item H22014727. One bag. GCT not stated on the page." },
  { sku: "Cement board 4x8, 1/2 in", seller: "Hardware & Lumber", price: 10408.64, ref: "Item H25075339. GCT not stated on the page." },
  { sku: "Plycem board 4x8, 1/2 in", seller: "Hardware & Lumber", price: 8780.3, ref: "Item H250730210. GCT not stated on the page." },
  { sku: "H&L Homes Bougainvillea, 1 bed", seller: "Hardware & Lumber", price: 4_100_000, ref: "Published home price. 15% GCT is added. Land, labour, foundation and delivery are not included." },
  { sku: "H&L Homes Hibiscus, 2 bed", seller: "Hardware & Lumber", price: 4_500_000, ref: "Published home price. 15% GCT is added. Land, labour, foundation and delivery are not included." },
  { sku: "H&L Homes Poinciana, 3 bed", seller: "Hardware & Lumber", price: 8_900_000, ref: "Published home price. 15% GCT is added. Land, labour, foundation and delivery are not included." },
];

export const CEMENT_RANGE = { low: 1450, high: 1600, bag: "50 kg", note: "Published retail range, not one Hardware & Lumber price. Contact pending." };

export type BinItem = {
  sku: string;
  seller: string;
  price: number;
  onHand: number;
  code?: string;
  ref: string;
};

/** Windows, glass, zinc and hinges. Not signed. Made to order, with a small bin filled when the line is quiet. Neueklasse cassettes are not these parts. */
export const BIN: BinItem[] = [
  { sku: "10 ft galvanized zinc sheet", seller: "Graham's Hardware", price: 2575, onHand: 4, code: "K23", ref: "The buy. The works price per foot is this sheet divided by ten." },
  { sku: "6 ft galvanized zinc sheet", seller: "Graham's Hardware", price: 1390.5, onHand: 2, ref: "A short sheet. Not used in the per-foot works price." },
  { sku: "Ridge cap 18 in × 10 ft", seller: "Graham's Hardware", price: 2472, onHand: 2, ref: "Ridge, not head flashing." },
  { sku: "6-blade glass louvre frame", seller: "Graham's Hardware", price: 2100, onHand: 2, code: "K20", ref: "Glass blades in a frame." },
  { sku: "5-blade glass louvre frame", seller: "Graham's Hardware", price: 2042.92, onHand: 1, ref: "Glass blades in a frame." },
  { sku: "Plastic louvre blade 24 × 4", seller: "Graham's Hardware", price: 368, onHand: 12, ref: "Plastic, not glass." },
  { sku: "Plastic louvre blade 30 × 4", seller: "Graham's Hardware", price: 460, onHand: 6, ref: "Plastic, not glass." },
  { sku: "Plastic louvre blade 36 × 4", seller: "Graham's Hardware", price: 552, onHand: 6, ref: "Plastic, not glass." },
  { sku: "uPVC sliding window 24 × 24, tempered tinted glass", seller: "Graham's Hardware", price: 14000, onHand: 1, ref: "Made to order past the one on hand." },
  { sku: "uPVC sliding window 36 × 24, tempered tinted glass", seller: "Graham's Hardware", price: 17000, onHand: 1, code: "K19", ref: "Fits the 47 inch clear opening. Smaller than the 36 × 36. Not the unit on the glazed bill." },
  { sku: "uPVC sliding window 36 × 36, tempered tinted glass", seller: "Graham's Hardware", price: 17000, onHand: 1, ref: "The unit on the glazed bill. Both sides are under the 47 inch clear opening, so it fits either way. It does not fill the bay. Not signed." },
  { sku: "uPVC sliding window 36 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 20500, onHand: 1, ref: "Not used. A 48 inch side does not pass the 47 inch clear opening unless that side is the height, and the page does not say which side is which." },
  { sku: "uPVC sliding window 48 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 22000, onHand: 1, ref: "Not used. 48 inches does not pass between the stiles. The bay is 50 inches outside, and the clear opening is 47." },
  { sku: "uPVC sliding window 60 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 25000, onHand: 1, ref: "Not used. 60 inches does not fit the bay, and 48 inches does not pass between the stiles." },
  { sku: "8-blade wood louvre frame", seller: "Graham's Hardware", price: 1673, onHand: 2, ref: "Wood, not the glass louvre." },
  { sku: "11-blade wood louvre frame", seller: "Graham's Hardware", price: 2300.99, onHand: 1, ref: "Wood, not the glass louvre." },
  { sku: "4 in iron butt hinge", seller: "Graham's Hardware", price: 600, onHand: 6, code: "K17", ref: "One hinge. A door takes three." },
  { sku: "3 in iron butt hinge", seller: "Graham's Hardware", price: 403.85, onHand: 6, ref: "The smaller hinge. Not the door line." },
  { sku: "5/16 in flat washer, USS zinc", seller: "Graham's Hardware", price: 25.65, onHand: 24, code: "K02", ref: "One washer for the 5/16 carriage bolt. Not signed." },
  { sku: "5/16-18 hex nut, grade 8", seller: "Graham's Hardware", price: 20.59, onHand: 24, code: "K03", ref: "Replaces the grade 2 zinc nut. Same 5/16-18 thread. Grade 8. Not stainless, and not signed. The grade 2 nut is J$13.42 if this one is not the nut they want." },
  { sku: "5/16 in lock washer", seller: "Graham's Hardware", price: 13.65, onHand: 24, ref: "The lock washer. The flat washer and the nut are the lines above." },
  { sku: "Flash band, 10 m", seller: "Graham's Hardware", price: 328.56, onHand: 2, code: "K08", ref: "A 10 m flashing band. It is not a formed head flashing with end returns." },
  { sku: "Pine door, 6 panel, 36 × 80", seller: "Graham's Hardware", price: 12875, onHand: 1, code: "K16", ref: "The house door. A flush ply leaf is J$6,695 if this one is not the door they want." },
  { sku: "Flush ply door, 32 × 80", seller: "Graham's Hardware", price: 6695, onHand: 1, ref: "The plain leaf. Not the pine door." },
  { sku: "Yale entry lock 8980", seller: "Graham's Hardware", price: 2369, onHand: 2, code: "K18", ref: "One lock for the house door." },
  { sku: "Yale deadbolt 8947", seller: "Graham's Hardware", price: 2575, onHand: 1, ref: "A second lock. Not required by the entry lock." },
  { sku: "Mortice lock 693SD", seller: "Graham's Hardware", price: 1392.05, onHand: 1, ref: "The smaller lock." },
  { sku: "Valley gutter", seller: "Graham's Hardware", price: 481, onHand: 4, code: "K25", ref: "The product page printed J$481. A search listing printed J$495.43. Neither printed a length, so this piece is not used. This roof is one slope. It has no valley. The low edge takes the 13 ft gutter below." },
  { sku: "Galvanized gutter bracket", seller: "Graham's Hardware", price: 515, onHand: 8, ref: "The bracket only. Not the gutter." },
  { sku: EAVE_GUTTER.sku, seller: "Greenwood Plaza", price: EAVE_GUTTER.price, onHand: 2, ref: "The low edge is the back. The front is high. 13 ft is printed. Not signed." },
  { sku: EAVE_SUPPORT.sku, seller: "Greenwood Plaza", price: EAVE_SUPPORT.price, onHand: 8, ref: "Greenwood does not print a spacing. The house figure uses FloPlast’s published maximum of 1 metre for standard PVC gutter, one at each end. Not a Greenwood instruction. Not signed." },
  { sku: EAVE_JOINT.sku, seller: "Greenwood Plaza", price: EAVE_JOINT.price, onHand: 2, ref: "One joint where two 13 ft sticks meet. The count is sticks minus one. Not signed." },
  { sku: EAVE_END.sku, seller: "Greenwood Plaza", price: EAVE_END.price, onHand: 4, ref: "A run has two ends. Both are in the house figure. Not signed." },
  { sku: EAVE_OUTLET.sku, seller: "Greenwood Plaza", price: EAVE_OUTLET.price, onHand: 1, ref: "One drop for the single slope. In the house figure. Not signed." },
  { sku: EAVE_PIPE.sku, seller: "Greenwood Plaza", price: EAVE_PIPE.price, onHand: 0, ref: "Printed length 13 inches. One piece does not reach the ground. The house figure stacks them until the drop is covered, and joins them with the connector. Not signed." },
  { sku: EAVE_CONNECTOR.sku, seller: "Greenwood Plaza", price: EAVE_CONNECTOR.price, onHand: 0, ref: "Joins two 13 inch downpipes. The count is one less than the pipes. Not signed." },
  { sku: EAVE_CLIP.sku, seller: "Greenwood Plaza", price: EAVE_CLIP.price, onHand: 0, ref: "Greenwood does not print a spacing. The count uses FloPlast’s published maximum of 1.8 metres. Not a Greenwood instruction. Not signed." },
  { sku: EAVE_BEND.sku, seller: "Greenwood Plaza", price: EAVE_BEND.price, onHand: 1, ref: "One bend, from the outlet into the vertical drop. The 112° bend is also J$795 and is not this piece. Not signed." },
  { sku: EAVE_SHOE.sku, seller: "Greenwood Plaza", price: EAVE_SHOE.price, onHand: 1, ref: "One shoe at the ground, turning the water off the wall. Not signed." },
  { sku: "Aluminum valley flashing 24 in × 10 ft", seller: "Home Depot", price: 15705.11, onHand: 0, ref: "US$32.99 for 10 ft, times three, at 158.6856. One foot is J$1,570.51. Model 961-10-24. Internet 317155810. Only if two slopes meet. This roof is one slope, so it is not used." },
];

export function takeFromBin(onHand: number, need: number) {
  const fromBin = Math.min(Math.max(0, onHand), Math.max(0, need));
  return { fromBin, toOrder: Math.max(0, need) - fromBin };
}

export function binFor(code: string) {
  return BIN.find((item) => item.code === code);
}

/** Home Depot shelf price, times three, at the Bank of Jamaica selling rate. Not a Jamaican quote and not signed. */
export const MARKET_FX = {
  usd: 158.6856,
  side: "selling",
  asOf: "2026-12-28",
  factor: 3,
} as const;

export type MarketItem = {
  code: string;
  sku: string;
  usd: number;
  price: number;
  unit: string;
  ref: string;
  seller?: string;
};

export const MARKET: MarketItem[] = [
  { code: "K04", sku: "GRK #8 × 3-1/8 cabinet screw", usd: 0.23, price: 109.49, unit: "screw", ref: "One screw. The 270-piece pack is US$61.60, which is J$29,325.10 at the same three times. A counted set was not on the page. Internet 203533455." },
  { code: "K05", sku: "Simpson RTC42 galvanized corner", usd: 8.98, price: 4274.99, unit: "each", ref: "A 4×4 post corner tie. It is not an adapter for the 2.5 in tube. Internet 100375007." },
  { code: "K07", sku: "Simpson ABA44RZ post base", usd: 12.15, price: 5784.09, unit: "each", ref: "A standoff base for a rough 4×4. It is not a base for the 2.5 in tube. Internet 205227038." },
  { code: "K10", sku: "SureSill 4-9/16 × 40 in sill pan", usd: 32.69, price: 15562.3, unit: "each", ref: "One pan, cut to fit up to 40 in. Model CP_464S_040. Internet 301239960." },
  { code: "K12", sku: "Frost King foam tape, per foot", usd: 0.8385, price: 399.17, unit: "ft", ref: "US$16.77 for 20 ft, then one foot. Model EF12. Internet 328983351." },
  { code: "K13", sku: "M-D felt weatherstrip, per foot", usd: 0.1465, price: 69.74, unit: "ft", ref: "US$2.49 for 17 ft. The foot is rounded to four decimals before the conversion, which moves the result by one cent. Model 03335. Internet 202630702." },
  { code: "K14", sku: "Tyvek HomeWrap, per square foot", usd: 0.1659, price: 78.98, unit: "sq ft", ref: "US$224 for a 9 ft × 150 ft roll, 1,350 sq ft. The square foot is rounded to four decimals before the conversion, which moves the result by one cent. Model D15540826." },
  { code: "K21", sku: "Ritescreen 48 in window screen kit", usd: 39.26, price: 18689.99, unit: "set", ref: "One kit with mesh. Model FG-WDKIT48M-C. Internet 324351629." },
  { code: "K28", sku: "Keeper ratchet strap, 15 ft", usd: 24.79, price: 11801.45, unit: "each", ref: "1,000 lb working load. Model 47216. Internet 302918708." },
  { code: "K31", sku: "Husky 10 ft × 100 ft plastic sheet", usd: 37.83, price: 18009.23, unit: "roll", ref: "One roll. It is not a fitted service liner. Model CF0310C. Internet 202184061." },
  { code: "K09", sku: "Aluminum roll flashing, per foot", usd: 2.344, price: 1115.88, unit: "ft", ref: "US$46.88 for 4 in × 20 ft, then one foot. A flat roll, not a formed jamb. Internet 335023859. The roll is J$22,317.54." },
  { code: "K11", sku: "Vinyl J-channel, per foot", usd: 0.673, price: 320.39, unit: "ft", ref: "US$8.48 for a 12.6 ft stick, then one foot. Siding trim, not a removable cassette seam. Model VJC58104H. Internet 202666289. The stick is J$4,036.96." },
  { code: "K15", sku: "Olympic WaterGuard clear wood sealer, per litre", usd: 5.8065, price: 2764.22, unit: "litre", ref: "US$21.98 a gallon, then one litre. A gallon is 3.785 litres. Exterior wood sealer, not a measured edge coat. Model 55260XI-01. Internet 305542042. The gallon is J$10,463.73." },
  { code: "K24", sku: "Everbilt #12 × 2 in roofing screw, neoprene washer", usd: 0.3315, price: 157.81, unit: "screw", ref: "One screw. The 53-piece box is US$17.57, which is J$8,364.32. A counted set was not on the page. Model 116043. Internet 205142716." },
  { code: "K26", sku: "ADS downspout adapter, 4 × 6 in", usd: 38.48, price: 18318.67, unit: "each", ref: "Connects a downspout to a 6 in drain. It is not the drop. The drop is the Greenwood 13 in pipe, the 92° bend, and the shoe. Model 0664AA. Internet 203299350." },
  { code: "K27", sku: "Steel panel cart, 1,500 lb", usd: 134.75, price: 64148.65, unit: "rack", ref: "A sheet cart, not a timber stillage. Model Tool-95. Internet 700005028." },
  { code: "K29", sku: "Keeper plastic corner protector", usd: 1.37, price: 652.2, unit: "each", ref: "One protector. The 4-pack is US$5.48, which is J$2,608.79. Model 29327. Internet 331257289." },
  { code: "K30", sku: "Uline numbered brass tag, 1-1/2 in", usd: 1.99, price: 947.35, unit: "label", seller: "Uline", ref: "One tag. The bag of 100, numbered 001–100, is US$199, which is J$94,735.30. Model S-11901. Blank 1 in tags are US$25 a hundred." },
  { code: "K32", sku: "Acudor 14 × 14 in plastic access panel", usd: 22.99, price: 10944.55, unit: "each", ref: "A wall or ceiling door. It is not a cassette service cover. Model PA1414. Internet 202925922." },
];

export function marketFor(code: string) {
  return MARKET.find((item) => item.code === code);
}

export function skus() {
  return [...new Set(OFFERS.map((offer) => offer.sku))];
}
