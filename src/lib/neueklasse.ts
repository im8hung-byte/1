import { PIECE_RATES } from "@/lib/catalog";
import { readPlant, sellOf } from "@/lib/plant";
import { EAVE_BEND, EAVE_CLIP, EAVE_CONNECTOR, EAVE_END, EAVE_GUTTER, EAVE_JOINT, EAVE_OUTLET, EAVE_PIPE, EAVE_SHOE, EAVE_SUPPORT, dropSet, eaveInches, eaveSet } from "@/lib/supplies";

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
    name: "Square tube",
    sku: "3 in × 3 in hollow section, 10 gauge, 20 ft",
    seller: "Greenwood Plaza SEC-HOL-3X3-10G",
    price: 16495,
    unit: "one 20 ft length, one corner",
    weight: "10 gauge wall",
    note: "Greenwood Plaza lists Hollow Section 3 in × 3 in, 10 gauge, at J$16,495 for a 20 ft length. The page does not print whether GCT is inside that figure, so tax is not added again. A corner of lower plus upper is 124 inches. Two corners are 248 inches. A 20 ft stick is 240 inches, so it does not make two corners. One stick is one corner. The offcut is not a second corner. The 3 inch tube sits inside the 3.5 inch edge. K-Ban 2.5 in × 2.5 in remains J$12,852 and is not the corner, because that page still prints no length.",
    swot: "A printed Jamaican price and a printed length, on a square tube that fits the cassette edge. One 20 ft length is one corner. It is not a 4×4, a 5×5, or a 6×6.",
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

export function upperOn(plan: Pick<Plan, "upper" | "upperLimit" | "walls">, side: number, bay: number) {
  if (!plan.upper) return false;
  const before = plan.walls.slice(0, side).reduce((sum, row) => sum + row.length, 0);
  const limit = plan.upperLimit ?? plan.walls.flat().length;
  return before + bay < limit;
}

/** The house the catalogue prices. A cassette is 50 inches, so a written foot span only holds the bays that fit. */
export function pricedHouse(id: string, floor: "slab" | "ply" = "slab"): Plan {
  const ground = floor === "ply" ? "ply" : "slab";
  if (id === "base") {
    return {
      model: 1,
      title: "Base",
      walls: [
        [2, 1, 1, 0, 2, 1, 1, 0, 1],
        [3, 0, 1, 0, 3, 0, 1],
        [0, 1, 0, 2, 0, 1, 0, 2, 0],
        [0, 3, 0, 1, 0, 3, 0],
      ],
      upper: true,
      upperLimit: 6,
      roof: true,
      floor: ground,
      corner: "post",
      runs: [40, 30, 40, 30],
      size: "40 × 40 ft · nine by seven bays",
    };
  }
  if (id === "front") {
    return {
      model: 4,
      title: "Front",
      walls: [[1, 0, 2, 0, 1]],
      upper: true,
      upperLimit: 5,
      roof: true,
      floor: ground,
      corner: "post",
      runs: [22],
      size: "22 ft run · five bays",
    };
  }
  if (id === "hall") {
    return {
      model: 0,
      title: "Hall",
      walls: [Array(7).fill(1), [2, 0, 0, 0], [0, 0, 3, 0, 0, 0, 0], [0, 0, 0, 0]],
      upper: true,
      upperLimit: 7,
      roof: true,
      floor: ground,
      corner: "post",
      runs: [0, 0, 0, 0],
      size: "Seven by four bays",
    };
  }
  if (id === "mill") {
    return {
      model: 0,
      title: "Mill",
      walls: [[2, 0, 1, 0, 0, 1, 0, 0, 1], [0, 0, 0, 0], [0, 0, 3, 0, 0, 3, 0, 0, 0], [0, 3, 0, 0]],
      upper: true,
      upperLimit: 9,
      roof: true,
      floor: ground,
      corner: "post",
      runs: [0, 0, 0, 0],
      size: "Nine by four bays",
    };
  }
  return {
    model: 0,
    title: "Mini",
    walls: [[1, 2, 1, 0], [1, 0, 0], [0, 1, 0, 0], [0, 0, 0]],
    upper: false,
    upperLimit: 0,
    roof: true,
    floor: ground,
    corner: "post",
    runs: [20, 15, 20, 15],
    size: "20 × 20 ft · four by three bays",
  };
}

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
  /** How many short bays to draw. When omitted, every bay has one. */
  upperLimit?: number;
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

export function lowEdgeBays(walls: number[][]) {
  const back = walls[2]?.length ?? 0;
  if (walls.length >= 3 && back > 0) return back;
  return walls[0]?.length ?? 0;
}

export function coverCount(plan: Pick<Plan, "walls">) {
  const front = plan.walls[0]?.length ?? 0;
  const side = plan.walls[1]?.length ?? 0;
  if (plan.walls.length >= 4 && front && side) return front * side;
  return front;
}

export function costOf(plan: Pick<Plan, "walls" | "upper" | "upperLimit" | "roof" | "floor" | "corner">) {
  const lower = plan.walls.flat();
  let uppers = 0;
  if (plan.upper) {
    plan.walls.forEach((row, side) => {
      row.forEach((_, bay) => {
        if (upperOn(plan, side, bay)) uppers += 1;
      });
    });
  }
  const counts = CASSETTES.map((_, index) => (index === 4 ? uppers : lower.filter((value) => value === index).length));
  const amounts = counts.map((count, index) => count * sellOf(CASSETTES[index].code as "SO" | "GL" | "DR" | "SV" | "UP"));
  const subtotal = amounts.reduce((sum, amount) => sum + amount, 0);
  const adjustment = 0;
  const cover = coverCount(plan);
  const floorCount = plan.floor === "ply" ? cover : 0;
  const roofCount = plan.roof ? cover : 0;
  const floorAmount = floorCount * sellOf("FL");
  const roofAmount = roofCount * sellOf("RF");
  const corner = cornerBill(plan.corner, cornerCount(plan));
  const bays = lowEdgeBays(plan.walls);
  const eave = plan.roof ? eaveSet(bays) : null;
  const gutterPieces = eave?.sticks ?? 0;
  const gutterAmount = eave ? Math.round(gutterPieces * EAVE_GUTTER.price * 100) / 100 : 0;
  const jointPieces = eave?.joints ?? 0;
  const jointAmount = Math.round(jointPieces * EAVE_JOINT.price * 100) / 100;
  const endPieces = eave?.ends ?? 0;
  const endAmount = Math.round(endPieces * EAVE_END.price * 100) / 100;
  const outletPieces = eave?.outlets ?? 0;
  const outletAmount = Math.round(outletPieces * EAVE_OUTLET.price * 100) / 100;
  const supportPieces = eave?.supports ?? 0;
  const supportAmount = Math.round(supportPieces * EAVE_SUPPORT.price * 100) / 100;
  const drop = plan.roof ? dropSet(plan.upper) : null;
  const pipePieces = drop?.pipes ?? 0;
  const pipeAmount = drop ? Math.round(pipePieces * EAVE_PIPE.price * 100) / 100 : 0;
  const connectorPieces = drop?.connectors ?? 0;
  const connectorAmount = Math.round(connectorPieces * EAVE_CONNECTOR.price * 100) / 100;
  const clipPieces = drop?.clips ?? 0;
  const clipAmount = Math.round(clipPieces * EAVE_CLIP.price * 100) / 100;
  const bendPieces = drop?.bends ?? 0;
  const bendAmount = Math.round(bendPieces * EAVE_BEND.price * 100) / 100;
  const shoePieces = drop?.shoes ?? 0;
  const shoeAmount = Math.round(shoePieces * EAVE_SHOE.price * 100) / 100;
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
    gutterPieces,
    gutterInches: plan.roof ? eaveInches(bays) : 0,
    gutterAmount,
    jointPieces,
    jointAmount,
    endPieces,
    endAmount,
    outletPieces,
    outletAmount,
    supportPieces,
    supportAmount,
    pipePieces,
    pipeAmount,
    connectorPieces,
    connectorAmount,
    clipPieces,
    clipAmount,
    bendPieces,
    bendAmount,
    shoePieces,
    shoeAmount,
    total: subtotal + adjustment + floorAmount + roofAmount + corner.amount + gutterAmount + jointAmount + endAmount + outletAmount + supportAmount + pipeAmount + connectorAmount + clipAmount + bendAmount + shoeAmount,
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
      if (upperOn(plan, side, bay)) {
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
