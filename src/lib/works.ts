/** In-house piece costs from released prices. Not a supplier signature. Cite through 26 June 2027. */

export const WORKS_UNTIL = "2027-06-26";

export type WorksLine = {
  code: string;
  cost: number;
  vendor: string;
  basis: string;
};

const STICKS = 2317.5 * 2;
const SO1 = Math.round((98 / 290) * STICKS * 100) / 100;
const SO2 = Math.round(((STICKS - SO1 * 2) / 2) * 100) / 100;
const UPPER = 2129;
const UP1 = Math.round((26 / 146) * UPPER * 100) / 100;
const UP2 = Math.round(((UPPER - UP1 * 2) / 2) * 100) / 100;

export const WORKS: WorksLine[] = [
  { code: "SO1", cost: SO1, vendor: "Bucht Werke works · Graham’s 2×4×16", basis: "One solid frame takes two sticks, J$4,635. This side rail is 98 of the 290 inches." },
  { code: "SO2", cost: SO2, vendor: "Bucht Werke works · Graham’s 2×4×16", basis: "The same two sticks. This cross rail is 47 of the 290 inches. The offcut is already in the side rails." },
  { code: "SO3", cost: 4326, vendor: "Bucht Werke works · Graham’s form ply 15 mm", basis: "One 4×8 sheet stands in for the specified 3/8 exterior core until that sheet has its own price." },
  { code: "UP1", cost: UP1, vendor: "Bucht Werke works · Graham’s 2×4×14", basis: "One upper frame takes one 2×4×14, J$2,129. This side is 26 of the 146 inches used. The leftover 22 inches stay in the rack." },
  { code: "UP2", cost: UP2, vendor: "Bucht Werke works · Graham’s 2×4×14", basis: "The same stick. This cross rail is 47 of the 146 inches." },
  { code: "UP3", cost: 1081.5, vendor: "Bucht Werke works · Graham’s form ply 15 mm", basis: "A 48×24 core is one quarter of the 4×8 sheet." },
  { code: "K01", cost: 438, vendor: "Hardware & Lumber · H541702441", basis: "5/16 × 4 in stainless carriage bolt, one piece. Washer and nut are not on this line." },
  { code: "K06", cost: 6595, vendor: "Greenwood Plaza · 4×4×16", basis: "A 4×4. It is not the corner. The corner is a 6×6, or a 5×5 if that is the stick the yard has. Neither of those has a published price, so this line is not added as the corner." },
  { code: "K22", cost: 4326, vendor: "Bucht Werke works · Graham’s form ply 15 mm", basis: "One deck sheet. Trim stock is a separate line and is not in this price." },
  { code: "K23", cost: 257.5, vendor: "Graham’s Hardware · 10 ft zinc", basis: "J$2,575 for a 10 ft galvanized sheet, taken per foot. Four sheets sit in the bin. Signing is still pending." },
];

export const CASSETTES = [
  { name: "Solid lower", parts: [["SO1", 2], ["SO2", 2], ["SO3", 1], ["K01", 4]] as const },
  { name: "Upper", parts: [["UP1", 2], ["UP2", 2], ["UP3", 1]] as const },
];

export function worksByCode() {
  return Object.fromEntries(WORKS.map((line) => [line.code, line]));
}

const WASHER = 25.65;
const NUT = 20.59;
const ZINC_SHEET = 2575;

export function cassetteCost(parts: readonly (readonly [string, number])[]) {
  const book = worksByCode();
  return parts.reduce((sum, [code, qty]) => sum + (book[code]?.cost ?? 0) * qty, 0);
}

const SOLID_PARTS = CASSETTES[0].parts;
const UPPER_PARTS = CASSETTES[1].parts;

export const MATERIAL_BILLS = [
  {
    name: "Solid",
    cost: Math.round((cassetteCost(SOLID_PARTS) + 4 * WASHER + 4 * NUT) * 100) / 100,
    note: "Two side rails, two cross rails, one ply sheet, four bolts, four washers, four grade 8 nuts.",
  },
  {
    name: "Upper",
    cost: cassetteCost(UPPER_PARTS),
    note: "One short frame and a quarter sheet of ply. The works bill has no bolt on this cassette.",
  },
  {
    name: "Floor, ply",
    cost: Math.round((cassetteCost(SOLID_PARTS) + 4 * WASHER + 4 * NUT) * 100) / 100,
    note: "The cassette. The ply is flush across the whole of it, so the next one meets it level. No bolt on the face.",
  },
  {
    name: "Roof, zinc",
    cost: Math.round((cassetteCost([["SO1", 2], ["SO2", 2], ["K01", 4]]) + 4 * WASHER + 4 * NUT + ZINC_SHEET) * 100) / 100,
    note: "The cassette. Zinc across the whole of it, two grooves of overlap on both sides, so the next one connects and the sheets interlock. No bolt on the face.",
  },
];
