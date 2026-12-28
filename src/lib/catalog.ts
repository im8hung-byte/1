import { dayOf, readPlant, sellOf } from "@/lib/plant";
import { BENCH_MINUTES, labourOf } from "@/lib/labour";
import { EAVE_BEND, EAVE_CLIP, EAVE_CONNECTOR, EAVE_END, EAVE_GUTTER, EAVE_JOINT, EAVE_OUTLET, EAVE_PIPE, EAVE_SHOE, EAVE_SUPPORT, dropSet, eaveSet } from "@/lib/supplies";
import { DOOR_COST, GLAZED_COST, SOLID_COST, UPPER_COST } from "@/lib/works";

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
  SO: { material: SOLID_COST, labour: labourOf("SO") },
  GL: { material: GLAZED_COST, labour: labourOf("GL") },
  DR: { material: DOOR_COST, labour: labourOf("DR") },
  SV: { material: SOLID_COST, labour: labourOf("SV") },
  UP: { material: UPPER_COST, labour: labourOf("UP") },
  FL: { material: SOLID_COST, labour: labourOf("FL") },
  RF: { material: 9146.96, labour: labourOf("RF") },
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
  SO: "/photos/product/solid.jpg",
  GL: "/photos/product/glass.jpg",
  DR: "/photos/product/door.jpg",
  SV: "/photos/product/solid.jpg",
  UP: "/photos/product/upper.jpg",
  FL: "/photos/product/floor.jpg",
  RF: "/photos/product/roof.jpg",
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

export const MAKE_MINUTES = BENCH_MINUTES;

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
  /** Bays on the back. The front is high. Water leaves along the back. */
  back: number;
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
    image: "/photos/product/solid.jpg",
    span: "20 × 20 ft",
    cover: 12,
    back: 4,
  },
  {
    id: "base",
    name: "Base",
    kind: "Dwelling",
    summary: "The forty-foot span fits nine bays by seven. Four solids from the earlier list do not fit, so they are not in this price. Six short uppers sit on the front.",
    panels: 38,
    mix: { SO: 14, GL: 10, DR: 4, SV: 4, UP: 6, ...NONE },
    price: 0,
    image: "/photos/product/solid.jpg",
    span: "Nine by seven bays",
    cover: 63,
    back: 9,
  },
  {
    id: "front",
    name: "Front",
    kind: "Street elevation",
    summary: "A 22 ft run in five bays. The price is those five bays, and a short cassette on each.",
    panels: 10,
    mix: { SO: 2, GL: 2, DR: 1, SV: 0, UP: 5, ...NONE },
    price: 0,
    image: "/photos/product/solid.jpg",
    span: "22 ft · five bays",
    cover: 5,
    back: 5,
  },
  {
    id: "hall",
    name: "Hall",
    kind: "Gathering",
    summary: "The long side is seven bays. The depth is four bays, because the page had a length and no depth. One long side is glass.",
    panels: 29,
    mix: { SO: 13, GL: 7, DR: 1, SV: 1, UP: 7, ...NONE },
    price: 0,
    image: "/photos/product/solid.jpg",
    span: "Seven by four bays",
    cover: 28,
    back: 7,
  },
  {
    id: "mill",
    name: "Mill",
    kind: "Works",
    summary: "The long side is nine bays. The depth is four bays, because the page had a length and no depth. One door is a full cassette wide.",
    panels: 35,
    mix: { SO: 19, GL: 3, DR: 1, SV: 3, UP: 9, ...NONE },
    price: 0,
    image: "/photos/product/solid.jpg",
    span: "Nine by four bays",
    cover: 36,
    back: 9,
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
  tubes: number;
  tubeAmount: number;
  gutters: number;
  gutterAmount: number;
  joints: number;
  jointAmount: number;
  ends: number;
  endAmount: number;
  outlets: number;
  outletAmount: number;
  supports: number;
  supportAmount: number;
  pipes: number;
  pipeAmount: number;
  connectors: number;
  connectorAmount: number;
  clips: number;
  clipAmount: number;
  bends: number;
  bendAmount: number;
  shoes: number;
  shoeAmount: number;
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
  return { layout, copies, panels, lines, material, labour, price, contribution: price - material - labour, byCode, tubes: 0, tubeAmount: 0, gutters: 0, gutterAmount: 0, joints: 0, jointAmount: 0, ends: 0, endAmount: 0, outlets: 0, outletAmount: 0, supports: 0, supportAmount: 0, pipes: 0, pipeAmount: 0, connectors: 0, connectorAmount: 0, clips: 0, clipAmount: 0, bends: 0, bendAmount: 0, shoes: 0, shoeAmount: 0 };
}

function withCorners(plan: Plan): Plan {
  const closed = plan.layout.id !== "front" && plan.layout.id !== "pieces";
  const tubes = closed ? 4 * plan.copies : 0;
  const tubeAmount = tubes * readPlant().postPrice;
  return { ...plan, tubes, tubeAmount, material: plan.material + tubeAmount, price: plan.price + tubeAmount };
}

function withGutter(plan: Plan, roof: boolean): Plan {
  if (!roof) return plan;
  const set = eaveSet(plan.layout.back);
  const n = plan.copies;
  const gutters = set.sticks * n;
  const joints = set.joints * n;
  const ends = set.ends * n;
  const outlets = set.outlets * n;
  const supports = set.supports * n;
  const gutterAmount = Math.round(gutters * EAVE_GUTTER.price * 100) / 100;
  const jointAmount = Math.round(joints * EAVE_JOINT.price * 100) / 100;
  const endAmount = Math.round(ends * EAVE_END.price * 100) / 100;
  const outletAmount = Math.round(outlets * EAVE_OUTLET.price * 100) / 100;
  const supportAmount = Math.round(supports * EAVE_SUPPORT.price * 100) / 100;
  const added = gutterAmount + jointAmount + endAmount + outletAmount + supportAmount;
  return { ...plan, gutters, gutterAmount, joints, jointAmount, ends, endAmount, outlets, outletAmount, supports, supportAmount, material: plan.material + added, price: plan.price + added };
}

function withDrop(plan: Plan, roof: boolean): Plan {
  if (!roof) return plan;
  const set = dropSet(plan.layout.mix.UP > 0);
  const n = plan.copies;
  const pipes = set.pipes * n;
  const connectors = set.connectors * n;
  const clips = set.clips * n;
  const bends = set.bends * n;
  const shoes = set.shoes * n;
  const pipeAmount = Math.round(pipes * EAVE_PIPE.price * 100) / 100;
  const connectorAmount = Math.round(connectors * EAVE_CONNECTOR.price * 100) / 100;
  const clipAmount = Math.round(clips * EAVE_CLIP.price * 100) / 100;
  const bendAmount = Math.round(bends * EAVE_BEND.price * 100) / 100;
  const shoeAmount = Math.round(shoes * EAVE_SHOE.price * 100) / 100;
  const added = pipeAmount + connectorAmount + clipAmount + bendAmount + shoeAmount;
  return { ...plan, pipes, pipeAmount, connectors, connectorAmount, clips, clipAmount, bends, bendAmount, shoes, shoeAmount, material: plan.material + added, price: plan.price + added };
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
    back: 0,
  };
  return finishPlan(layout, 1, byCode);
}

export function quotePlan(quote: {
  layoutId: string;
  copies: number;
  pieces?: Partial<Record<PanelCode, number>>;
  shellFloor?: "slab" | "ply";
  shellRoof?: boolean;
  asked?: number;
}): Plan | null {
  const live = livePlan(quote);
  if (!live) return null;
  if (typeof quote.asked !== "number" || !Number.isFinite(quote.asked) || quote.asked < 0) return live;
  const price = Math.round(quote.asked);
  return { ...live, price, contribution: price - live.material - live.labour };
}

function livePlan(quote: {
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
  return withDrop(withGutter(withCorners(finishPlan(layout, count, byCode)), Boolean(quote.shellRoof)), Boolean(quote.shellRoof));
}

export function askedPrice(layout: Layout) {
  return quotePlan({ layoutId: layout.id, copies: 1, shellFloor: "slab", shellRoof: true })?.price ?? 0;
}
