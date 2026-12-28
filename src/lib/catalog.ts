import { dayOf, readPlant, sellOf } from "@/lib/plant";

export type PanelCode = "SO" | "GL" | "DR" | "SV" | "UP" | "FL" | "RF";

export const PANEL_NAMES: Record<PanelCode, string> = {
  SO: "Solid wall",
  GL: "Glazed wall",
  DR: "Door",
  SV: "Service",
  UP: "Upper",
  FL: "Floor, ply",
  RF: "Roof, zinc",
};

/** Direct cost from the planning register, in Jamaican dollars. Floor matches a solid cassette. The roof is the closed frame, joint, and one zinc sheet. */
export const DIRECT: Record<PanelCode, { material: number; labour: number }> = {
  SO: { material: 17731.02, labour: 5900 },
  GL: { material: 41800, labour: 9100 },
  DR: { material: 48500, labour: 11800 },
  SV: { material: 25000, labour: 7600 },
  UP: { material: 9800, labour: 3700 },
  FL: { material: 17731.02, labour: 5900 },
  RF: { material: 9146.96, labour: 5900 },
};

export const MATERIAL_OF: Record<PanelCode, number> = {
  SO: DIRECT.SO.material,
  GL: DIRECT.GL.material,
  DR: DIRECT.DR.material,
  SV: DIRECT.SV.material,
  UP: DIRECT.UP.material,
  FL: DIRECT.FL.material,
  RF: DIRECT.RF.material,
};

export const LABOUR_OF: Record<PanelCode, number> = {
  SO: DIRECT.SO.labour,
  GL: DIRECT.GL.labour,
  DR: DIRECT.DR.labour,
  SV: DIRECT.SV.labour,
  UP: DIRECT.UP.labour,
  FL: DIRECT.FL.labour,
  RF: DIRECT.RF.labour,
};

/** Kept for the buy line. Same figures as the material bill. */
export const PANEL_RATES = MATERIAL_OF;

/** Exactly twice material plus labour. Not a third price. */
export const PIECE_RATES: Record<PanelCode, number> = {
  SO: Math.round((DIRECT.SO.material + DIRECT.SO.labour) * 2),
  GL: Math.round((DIRECT.GL.material + DIRECT.GL.labour) * 2),
  DR: Math.round((DIRECT.DR.material + DIRECT.DR.labour) * 2),
  SV: Math.round((DIRECT.SV.material + DIRECT.SV.labour) * 2),
  UP: Math.round((DIRECT.UP.material + DIRECT.UP.labour) * 2),
  FL: Math.round((DIRECT.FL.material + DIRECT.FL.labour) * 2),
  RF: Math.round((DIRECT.RF.material + DIRECT.RF.labour) * 2),
};

export const PIECE_USES: Record<PanelCode, string> = {
  SO: "A wall, a fence, a deck wall",
  GL: "Light, or the open side of a shower",
  DR: "A way through",
  SV: "A wet wall or a service face",
  UP: "A short bay above a line",
  FL: "A deck, when there is no slab",
  RF: "A cover",
};

/** Product photographs. Each file carries the cassette mark. */
export const CASSETTE_PHOTO: Record<PanelCode, string> = {
  SO: "/photos/product/face-so.jpg",
  GL: "/photos/product/face-gl.jpg",
  DR: "/photos/product/face-dr.jpg",
  SV: "/photos/product/face-so.jpg",
  UP: "/photos/product/face-up.jpg",
  FL: "/photos/product/face-fl.jpg",
  RF: "/photos/product/face-rf.jpg",
};

export const CASSETTE_SIZE: Record<PanelCode, string> = {
  SO: "50 × 98 × 3½ in",
  GL: "50 × 98 × 3½ in",
  DR: "50 × 98 × 3½ in",
  SV: "50 × 98 × 3½ in",
  UP: "50 × 26 × 3½ in",
  FL: "50 × 98, ply flush across the whole cassette",
  RF: "50 × 98, zinc, two-groove lap both sides",
};

export const MAKE_MINUTES: Record<PanelCode, number> = {
  SO: 162,
  GL: 240,
  DR: 276,
  SV: 204,
  UP: 90,
  FL: 162,
  RF: 162,
};

/** 480 minutes on the clock, 75 percent of them productive. */
export const PRODUCTIVE_MINUTES = 360;

export function sellPrice(code: PanelCode) {
  return sellOf(code);
}

export function dayCapacity(hands?: number) {
  const day = dayOf(hands);
  return { hands: day.hands, minutes: day.minutes };
}

/** Shop days for two hands, after the books are settled. Not a calendar promise. */
export function benchDays(byCode: Partial<Record<PanelCode, number>>, hands = 2) {
  const codes: PanelCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];
  const source = readPlant();
  const work = codes.reduce((sum, code) => sum + Math.max(0, byCode[code] ?? 0) * source.minutes[code], 0);
  const day = dayCapacity(hands).minutes;
  return { minutes: work, days: work ? Math.ceil(work / day) : 0 };
}

export type Layout = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  panels: number;
  mix: Record<PanelCode, number>;
  price: number;
  image: string;
  span: string;
  cover: number;
};

const NONE = { FL: 0, RF: 0 };

export const LAYOUTS: Layout[] = [
  {
    id: "mini",
    name: "Mini",
    kind: "Single bay",
    summary: "20 × 20 ft inside the veranda line. The price is the cassettes on this mix.",
    panels: 14,
    mix: { SO: 9, GL: 4, DR: 1, SV: 0, UP: 0, ...NONE },
    price: 0,
    image: "/photos/product/house.jpg",
    span: "20 × 20 ft",
    cover: 12,
  },
  {
    id: "base",
    name: "Base",
    kind: "Dwelling",
    summary: "40 × 40 ft inside the veranda line. The price is the cassettes on this mix.",
    panels: 42,
    mix: { SO: 18, GL: 10, DR: 4, SV: 4, UP: 6, ...NONE },
    price: 0,
    image: "/photos/product/house.jpg",
    span: "40 × 40 ft",
    cover: 63,
  },
  {
    id: "front",
    name: "Front",
    kind: "Street elevation",
    summary: "A 22 ft run in five bays. The price is the cassettes on this mix.",
    panels: 56,
    mix: { SO: 16, GL: 22, DR: 4, SV: 6, UP: 8, ...NONE },
    price: 0,
    image: "/photos/product/house.jpg",
    span: "22 ft · five bays",
    cover: 5,
  },
  {
    id: "hall",
    name: "Hall",
    kind: "Gathering",
    summary: "A tall timber room for a family table, a studio, or a small congregation. Glazed on one long side.",
    panels: 38,
    mix: { SO: 12, GL: 14, DR: 3, SV: 3, UP: 6, ...NONE },
    price: 0,
    image: "/photos/product/house.jpg",
    span: "9.6 m hall",
    cover: 7,
  },
  {
    id: "mill",
    name: "Mill",
    kind: "Works",
    summary: "A working room for making Neueklasse cassettes: racks, a bench, and a door wide enough for a wall.",
    panels: 64,
    mix: { SO: 28, GL: 12, DR: 6, SV: 10, UP: 8, ...NONE },
    price: 0,
    image: "/photos/product/house.jpg",
    span: "12 m shop",
    cover: 9,
  },
];

export const PILOT_PANELS = 145;
export const REGISTER_LINES = 38;

export const PARISHES = [
  "Kingston",
  "St Andrew",
  "St Thomas",
  "Portland",
  "St Mary",
  "St Ann",
  "Trelawny",
  "St James",
  "Hanover",
  "Westmoreland",
  "St Elizabeth",
  "Manchester",
  "Clarendon",
  "St Catherine",
] as const;

export function money(value: number) {
  const body = value.toLocaleString("en-JM", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return `J$${body}`;
}

export type RegisterLine = {
  line: number;
  code: PanelCode;
  qty: number;
};

export type Plan = {
  layout: Layout;
  copies: number;
  panels: number;
  lines: RegisterLine[];
  material: number;
  labour: number;
  price: number;
  contribution: number;
  byCode: Record<PanelCode, number>;
};

const CODES: PanelCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];

function emptyCodes(): Record<PanelCode, number> {
  return { SO: 0, GL: 0, DR: 0, SV: 0, UP: 0, FL: 0, RF: 0 };
}

export function layoutPrice(layout: Layout) {
  return CODES.reduce((sum, code) => sum + layout.mix[code] * sellPrice(code), 0);
}

function finishPlan(layout: Layout, copies: number, byCode: Record<PanelCode, number>): Plan {
  const source = readPlant();
  const panels = CODES.reduce((sum, code) => sum + byCode[code], 0);
  const material = CODES.reduce((sum, code) => sum + byCode[code] * source.direct[code].material, 0);
  const price = CODES.reduce((sum, code) => sum + byCode[code] * sellOf(code, source), 0);
  const labour = CODES.reduce((sum, code) => sum + byCode[code] * source.direct[code].labour, 0);
  const target = Math.min(REGISTER_LINES, Math.max(1, panels));
  const perLine = Math.max(1, Math.ceil(panels / target));
  const lines: RegisterLine[] = [];
  for (const code of CODES) {
    let left = byCode[code];
    while (left > 0) {
      const qty = Math.min(perLine, left);
      lines.push({ line: lines.length + 1, code, qty });
      left -= qty;
    }
  }
  return { layout, copies, panels, lines, material, labour, price, contribution: price - material - labour, byCode };
}

export function planLayout(layoutId: string, copies: number): Plan | null {
  const layout = LAYOUTS.find((item) => item.id === layoutId);
  if (!layout) return null;
  const count = Math.max(1, Math.min(12, Math.floor(copies)));
  const byCode = emptyCodes();
  for (const code of CODES) byCode[code] = layout.mix[code] * count;
  return finishPlan(layout, count, byCode);
}

export function planPieces(counts: Partial<Record<PanelCode, number>>): Plan | null {
  const byCode = emptyCodes();
  for (const code of CODES) byCode[code] = Math.max(0, Math.min(24, Math.floor(counts[code] ?? 0)));
  const panels = CODES.reduce((sum, code) => sum + byCode[code], 0);
  if (!panels) return null;
  const layout: Layout = {
    id: "pieces",
    name: "Cassettes",
    kind: "No house plan",
    summary: "A quantity of cassettes with no house behind them.",
    panels,
    mix: byCode,
    price: 0,
    image: "",
    span: "Loose",
    cover: 0,
  };
  return finishPlan(layout, 1, byCode);
}

export function quotePlan(quote: {
  layoutId: string;
  copies: number;
  pieces?: Partial<Record<PanelCode, number>>;
  shellFloor?: "slab" | "ply";
  shellRoof?: boolean;
}): Plan | null {
  if (quote.layoutId === "pieces") return planPieces(quote.pieces ?? {});
  const layout = LAYOUTS.find((item) => item.id === quote.layoutId);
  if (!layout) return null;
  const count = Math.max(1, Math.min(12, Math.floor(quote.copies)));
  const byCode = emptyCodes();
  for (const code of CODES) byCode[code] = layout.mix[code] * count;
  const cover = layout.cover * count;
  if (quote.shellFloor === "ply") byCode.FL += cover;
  if (quote.shellRoof) byCode.RF += cover;
  for (const code of CODES) byCode[code] += Math.max(0, Math.min(24, Math.floor(quote.pieces?.[code] ?? 0)));
  return finishPlan(layout, count, byCode);
}
