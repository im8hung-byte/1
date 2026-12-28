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
  { code: "K06", cost: 6595, vendor: "Greenwood Plaza · 4×4×16", basis: "A wood 4×4. It is not the corner. The corner is Greenwood SEC-HOL-3X3-10G, 3 in × 3 in, 10 gauge, 20 ft, J$16,495. The page does not print whether GCT is inside that figure." },
  { code: "K22", cost: 4326, vendor: "Bucht Werke works · Graham’s form ply 15 mm", basis: "One deck sheet. Trim stock is a separate line and is not in this price." },
  { code: "K23", cost: 257.5, vendor: "Graham’s Hardware · 10 ft zinc", basis: "J$2,575 for a 10 ft galvanized sheet, taken per foot. Four sheets sit in the bin. Signing is still pending." },
];

export const CASSETTES = [
  { name: "Solid lower", parts: [["SO1", 2], ["SO2", 2], ["SO3", 1], ["K01", 4]] as const },
  { name: "Upper", parts: [["UP1", 2], ["UP2", 2], ["UP3", 1], ["K01", 4]] as const },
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

const WINDOW = 17000;
const DOOR = 12875;
const HINGE = 600;
const LOCK = 2369;
const SOLID_PARTS = CASSETTES[0].parts;
const UPPER_PARTS = CASSETTES[1].parts;
export const SOLID_COST = Math.round((cassetteCost(SOLID_PARTS) + 4 * WASHER + 4 * NUT) * 100) / 100;
const OPENING = Math.round((SOLID_COST - 4326) * 100) / 100;

export const GLAZED_COST = Math.round((OPENING + WINDOW) * 100) / 100;
export const DOOR_COST = Math.round((OPENING + DOOR + 3 * HINGE + LOCK) * 100) / 100;

export const UPPER_COST = Math.round((cassetteCost(UPPER_PARTS) + 4 * WASHER + 4 * NUT) * 100) / 100;

export const MATERIAL_BILLS = [
  {
    name: "Solid",
    cost: SOLID_COST,
    note: "Two side rails, two cross rails, one ply sheet, four bolts, four washers, four grade 8 nuts.",
  },
  {
    name: "Glazed",
    cost: GLAZED_COST,
    note: "The same frame without the ply sheet, plus one uPVC window, 36 × 36, at J$17,000. The clear opening between the stiles is 47 × 95. Both sides of this window are under 47, so it fits either way. It does not fill the bay. A 48 inch side does not pass between the stiles.",
  },
  {
    name: "Door",
    cost: DOOR_COST,
    note: "The same frame without the ply sheet, a pine door 36 × 80 at J$12,875, three 4 in hinges at J$600, and a Yale 8980 at J$2,369. The deadbolt is not required.",
  },
  {
    name: "Service",
    cost: SOLID_COST,
    note: "The solid cassette. No extra bought part is on this face.",
  },
  {
    name: "Upper",
    cost: UPPER_COST,
    note: "One short frame, a quarter sheet of ply, four bolts, four washers, four grade 8 nuts. The bolts are in the side stiles, not on the face.",
  },
  {
    name: "Floor, ply",
    cost: SOLID_COST,
    note: "The cassette. The ply is flush across the whole of it, so the next one meets it level. No bolt on the face.",
  },
  {
    name: "Roof, zinc",
    cost: Math.round((cassetteCost([["SO1", 2], ["SO2", 2], ["K01", 4]]) + 4 * WASHER + 4 * NUT + ZINC_SHEET) * 100) / 100,
    note: "The cassette. Zinc across the whole of it, two grooves of overlap on both sides, so the next one connects and the sheets interlock. No bolt on the face.",
  },
];
