import { PIECE_RATES } from "@/lib/catalog";
import { readPlant, sellOf } from "@/lib/plant";

export const FRAME = { width: 50, lower: 98, upper: 26, depth: 3.5, joint: 0.125, ends: 8 };

/** The cassette is the root. A wall, a floor, a roof, and a house are this cassette, used. */
export const ROOT = {
  width: FRAME.width,
  height: FRAME.lower,
  depth: FRAME.depth,
  joint: FRAME.joint,
  bolts: "edge",
} as const;

export const ROOT_LINE =
  "The cassette is the root. A wall, a floor, and a house are that cassette, used. The bolts pass through the edge, never through a face. At a corner the bolt runs through the post into the 3.5 inch edge. In a straight run the same bolt joins edge to edge, and the head sits in the joint. The floor is the cassette with one ply sheet, flush across the whole of it, or a concrete slab. The roof is added on top. It does not cut an upper cassette or a lower one. It brings its own side enclosures.";

export const CASSETTES = [
  { code: "SO", name: "Solid", rate: PIECE_RATES.SO },
  { code: "GL", name: "Louvre & glass", rate: PIECE_RATES.GL },
  { code: "DR", name: "Entry door", rate: PIECE_RATES.DR },
  { code: "SV", name: "Utility", rate: PIECE_RATES.SV },
  { code: "UP", name: "Solid upper", rate: PIECE_RATES.UP },
] as const;

/** Floor cassette: the solid cassette, with the ply as the top face. Roof cassette: the same cassette plus one Graham’s 10 ft zinc sheet, J$2,575, not signed. */
export const PLANE = {
  floor: { code: "FL", name: "Floor, ply", rate: PIECE_RATES.FL },
  roof: { code: "RF", name: "Roof, zinc", rate: PIECE_RATES.RF },
} as const;

const PLANS = [
  ["Mini", 20, 20, 5, 4],
  ["Base", 40, 40, 10, 8],
  ["MEGA", 40, 40, 10, 10],
  ["Loft study", 40, 40, 10, 8],
  ["Front wall", 0, 0, 0, 2],
] as const;

export type CornerKind = "post" | "angle";

/** A straight run bolts edge to edge. A corner does not. The corner member takes the wind. */
export const CORNERS: readonly {
  id: CornerKind;
  name: string;
  sku: string;
  seller: string;
  price: number;
  unit: string;
  weight: string;
  note: string;
  swot: string;
}[] = [
  {
    id: "post",
    name: "Wood post",
    sku: "6×6 pressure treated, or 5×5 if that is the stick in the yard",
    seller: "No published price",
    price: 0,
    unit: "one post, one corner",
    weight: "heavier than a 4×4",
    note: "Graham’s and Greenwood publish a 4×4. They do not publish a 6×6 or a 5×5. The 4×4 is not the corner. The post stays out of the figure until a yard prices the 6×6, or the 5×5 if that is what they have.",
    swot: "A 6×6 holds the wind better than a 4×4 and it is still timber you can carry. A 5×5 is the same corner if the 6×6 is not in the yard. Neither has a price on the page, so it is not added.",
  },
  {
    id: "angle",
    name: "Steel angle",
    sku: "2 in × ¼ in steel angle, 6 m",
    seller: "Hardware & Lumber H27015605",
    price: 10937.38,
    unit: "one bar, two corners",
    weight: "about 63 lb",
    note: "Published length 6 m. The page did not add GCT. Signing pending.",
    swot: "The light stiff corner. One bar does two corners, so a house takes two bars. It holds the wind better than the post and it still carries. It has to be cut, and bare steel needs a coat.",
  },
];

export function cornerCount(plan: Pick<Plan, "walls">) {
  return plan.walls.length >= 4 ? 4 : 0;
}

export function cornerBill(kind: CornerKind, corners: number) {
  const published = CORNERS.find((item) => item.id === kind) ?? CORNERS[1];
  const plant = readPlant();
  const price = kind === "post" ? plant.postPrice : plant.anglePrice;
  const spec = { ...published, price };
  if (corners === 0 || price <= 0) return { kind, pieces: 0, amount: 0, spec };
  if (kind === "angle") {
    const pieces = Math.ceil(corners / 2);
    return { kind, pieces, amount: Math.round(pieces * price * 100) / 100, spec };
  }
  return { kind, pieces: corners, amount: Math.round(corners * price * 100) / 100, spec };
}

export const SHOWROOM_MODELS = [0, 1, 4] as const;

export const SIDES = ["Front", "Right", "Rear", "Left"] as const;

export type Plan = {
  model: number;
  title: string;
  walls: number[][];
  upper: boolean;
  roof: boolean;
  floor: "slab" | "ply";
  corner: CornerKind;
  runs: number[];
  size: string;
};

export function spanInches(count: number) {
  return count * FRAME.width + Math.max(0, count - 1) * FRAME.joint;
}

export function fit(count: number, target: number) {
  const span = spanInches(count);
  const room = target - FRAME.ends;
  return {
    span,
    left: room - span,
    maximum: Math.max(0, Math.floor((room + FRAME.joint) / (FRAME.width + FRAME.joint))),
  };
}

export function layoutOf(index: number): Plan {
  const [title, width, depth, inset, glass] = PLANS[index] ?? PLANS[0];
  const runs = width ? [width, depth - inset, width, depth - inset] : [22];
  const lengths = runs.map((run) => fit(0, 12 * run).maximum);
  const walls: number[][] = lengths.map((count, side) =>
    Array.from({ length: count }, (_, bay) => (side === 0 && bay === Math.floor(count / 2) ? 2 : 0)),
  );
  let left = glass;
  for (let layer = 0; left && layer < 10; layer += 1) {
    for (const row of walls) {
      if (!left) break;
      const bay = index === 4 ? (layer ? 3 : 1) : layer % 2 ? row.length - 1 - Math.floor(layer / 2) : layer / 2;
      if (row[bay] === 0) {
        row[bay] = 1;
        left -= 1;
      }
    }
  }
  const size = width
    ? `${width} × ${depth} ft`
    : "22 ft run · five bays";
  return { model: index, title, walls, upper: true, roof: true, floor: "slab", corner: "post", runs, size };
}

export function coverCount(plan: Pick<Plan, "walls">) {
  const front = plan.walls[0]?.length ?? 0;
  const side = plan.walls[1]?.length ?? 0;
  if (plan.walls.length >= 4 && front && side) return front * side;
  return front;
}

export function costOf(plan: Pick<Plan, "walls" | "upper" | "roof" | "floor" | "corner">) {
  const lower = plan.walls.flat();
  const counts = CASSETTES.map((_, index) =>
    index === 4 ? (plan.upper ? lower.length : 0) : lower.filter((value) => value === index).length,
  );
  const amounts = counts.map((count, index) => count * sellOf(CASSETTES[index].code as "SO" | "GL" | "DR" | "SV" | "UP"));
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0);
  const adjustment = 0;
  const cover = coverCount(plan);
  const floorCount = plan.floor === "ply" ? cover : 0;
  const roofCount = plan.roof ? cover : 0;
  const floorAmount = floorCount * sellOf("FL");
  const roofAmount = roofCount * sellOf("RF");
  const corner = cornerBill(plan.corner, cornerCount(plan));
  return {
    counts,
    amounts,
    subtotal,
    adjustment,
    floorCount,
    roofCount,
    floorAmount,
    roofAmount,
    cornerPieces: corner.pieces,
    cornerAmount: corner.amount,
    cornerName: corner.spec.name,
    total: subtotal + adjustment + floorAmount + roofAmount + corner.amount,
    cassettes: counts.reduce((sum, count) => sum + count, 0) + floorCount + roofCount,
  };
}

export function squareHome(bays: number, title: string, size: string): Plan {
  const row = Array.from({ length: bays }, () => 0);
  const walls = [row.slice(), row.slice(), row.slice(), row.slice()];
  walls[0][Math.floor(bays / 2)] = 2;
  return { model: 1, title, walls, upper: true, roof: true, floor: "slab", corner: "post", runs: [0, 0, 0, 0], size };
}

export function cottage(): Plan {
  const walls = Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => 0));
  walls[0] = [1, 2, 1, 0, 0];
  const rest = [0, 1, 0, 1, 0];
  walls[1] = rest.slice();
  walls[2] = rest.slice();
  walls[3] = rest.slice();
  return { model: 1, title: "Cottage", walls, upper: true, roof: true, floor: "slab", corner: "post", runs: [0, 0, 0, 0], size: "5 bays · 21 ft 6.5 in" };
}

export type SavedDesign = {
  format: "Neueklasse/1";
  model: number;
  walls: number[][];
  upper: boolean;
  roof?: boolean;
  floor?: "slab" | "ply";
  corner?: CornerKind;
};

export function pack(plan: Plan): SavedDesign {
  return {
    format: "Neueklasse/1",
    model: plan.model,
    walls: plan.walls.map((row) => row.slice()),
    upper: plan.upper,
    roof: plan.roof,
    floor: plan.floor,
    corner: plan.corner,
  };
}

export function applySaved(record: SavedDesign): Plan {
  const plan = layoutOf(record.model);
  if (record.walls.length !== plan.walls.length) throw new Error("The bay schedule does not match the model.");
  record.walls.forEach((row, index) => {
    if (row.length !== plan.walls[index].length || row.some((value) => !Number.isInteger(value) || value < 0 || value > 3)) {
      throw new Error("The bay schedule does not match the model.");
    }
  });
  plan.walls = record.walls.map((row) => row.slice());
  plan.upper = true;
  plan.roof = true;
  plan.floor = record.floor === "ply" ? "ply" : "slab";
  plan.corner = record.corner === "angle" ? "angle" : "post";
  return plan;
}

export function serials(plan: Plan) {
  const rows: { id: string; code: string; wall: string; bay: number; row: string }[] = [];
  plan.walls.forEach((wall, side) => {
    wall.forEach((kind, bay) => {
      const letter = "FRBL"[side] ?? "F";
      rows.push({
        id: `NK-${letter}${String(bay + 1).padStart(2, "0")}`,
        code: CASSETTES[kind]?.code ?? "SO",
        wall: SIDES[side] ?? "Front",
        bay: bay + 1,
        row: "Lower",
      });
      if (plan.upper) {
        rows.push({
          id: `NK-${letter}${String(bay + 1).padStart(2, "0")}U`,
          code: "UP",
          wall: SIDES[side] ?? "Front",
          bay: bay + 1,
          row: "Upper",
        });
      }
    });
  });
  const cover = coverCount(plan);
  if (plan.floor === "ply") {
    for (let index = 0; index < cover; index += 1) {
      rows.push({ id: `NK-F${String(index + 1).padStart(2, "0")}`, code: "FL", wall: "Floor", bay: index + 1, row: "Ply" });
    }
  }
  if (plan.roof) {
    for (let index = 0; index < cover; index += 1) {
      rows.push({ id: `NK-R${String(index + 1).padStart(2, "0")}`, code: "RF", wall: "Roof", bay: index + 1, row: "Zinc" });
    }
  }
  return rows;
}
