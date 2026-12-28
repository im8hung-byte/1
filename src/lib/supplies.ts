/** Published prices and the tax that actually applies. Not a supplier quote. */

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
  { sku: "4x4x16 pressure treated", seller: "Graham's Hardware", price: 5665, note: "About 48–56 lb. Not the corner. The corner is a 6×6, or a 5×5 if that is what the yard has. Neither is on the published page." },
  { sku: "1x12x16 untreated yellow pine", seller: "Graham's Hardware", price: 4635, note: "Product page" },
  { sku: "1x12x16 pressure treated", seller: "Greenwood Plaza", price: 6595, note: "Listed as 1x12x16 WPP" },
  { sku: "1x8x16 shot-edge treated", seller: "Greenwood Plaza", price: 3495, note: "Shot edge" },
  { sku: "1x6x16 shot-edge treated", seller: "Greenwood Plaza", price: 3550, note: "Shot edge" },
  { sku: "1x3x16 untreated", seller: "Graham's Hardware", price: 1184.5, note: "Collection page" },
  { sku: "1x3x16 rough untreated", seller: "Greenwood Plaza", price: 1095, note: "Was listed at 1495" },
  { sku: "T1-11 plywood 4x8", seller: "Graham's Hardware", price: 7828, note: "Product page, exterior siding" },
  { sku: "Form ply 15mm 4x8", seller: "Graham's Hardware", price: 4326, note: "Product page. The same shop's front page also showed 4017." },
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
  { sku: "uPVC sliding window 36 × 24, tempered tinted glass", seller: "Graham's Hardware", price: 17000, onHand: 1, code: "K19", ref: "The glazed unit standing in for one opening." },
  { sku: "uPVC sliding window 36 × 36, tempered tinted glass", seller: "Graham's Hardware", price: 17000, onHand: 1, ref: "Made to order past the one on hand." },
  { sku: "uPVC sliding window 36 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 20500, onHand: 1, ref: "Made to order past the one on hand." },
  { sku: "uPVC sliding window 48 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 22000, onHand: 1, ref: "Made to order past the one on hand." },
  { sku: "uPVC sliding window 60 × 48, tempered tinted glass", seller: "Graham's Hardware", price: 25000, onHand: 1, ref: "Made to order past the one on hand." },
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
  { sku: "Valley gutter", seller: "Graham's Hardware", price: 495.43, onHand: 4, code: "K25", ref: "The page did not say the length. It is a valley piece, not a run of eaves gutter." },
  { sku: "Galvanized gutter bracket", seller: "Graham's Hardware", price: 515, onHand: 8, ref: "The bracket only. Not the gutter." },
];

export function takeFromBin(onHand: number, need: number) {
  const fromBin = Math.min(Math.max(0, onHand), Math.max(0, need));
  return { fromBin, toOrder: Math.max(0, need) - fromBin };
}

export function binFor(code: string) {
  return BIN.find((item) => item.code === code);
}

export function skus() {
  return [...new Set(OFFERS.map((offer) => offer.sku))];
}
