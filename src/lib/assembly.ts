import { FRAME, coverCount, upperOn, type Plan } from "@/lib/neueklasse";

const LOWER = ["SO", "GL", "DR", "SV"] as const;

export type Slot = {
  id: string;
  role: "floor" | "lower" | "upper" | "post" | "roof";
  side: number;
  bay: number;
};

/** The order a house goes up. Floor, then lower pieces, then the short row, then the posts, then the roof. */
export function slots(plan: Plan): Slot[] {
  const out: Slot[] = [];
  if (plan.floor === "ply") {
    const count = coverCount(plan);
    for (let bay = 0; bay < count; bay += 1) out.push({ id: `fl-${bay}`, role: "floor", side: -1, bay });
  }
  plan.walls.forEach((row, side) => {
    row.forEach((_, bay) => out.push({ id: `lo-${side}-${bay}`, role: "lower", side, bay }));
  });
  plan.walls.forEach((row, side) => {
    row.forEach((_, bay) => {
      if (upperOn(plan, side, bay)) out.push({ id: `up-${side}-${bay}`, role: "upper", side, bay });
    });
  });
  if (plan.walls.length >= 4 && (plan.walls[1]?.length ?? 0) > 0) {
    for (let bay = 0; bay < 4; bay += 1) out.push({ id: `post-${bay}`, role: "post", side: -2, bay });
  }
  if (plan.roof) {
    const count = Math.max(1, coverCount(plan));
    for (let bay = 0; bay < count; bay += 1) out.push({ id: `rf-${bay}`, role: "roof", side: -3, bay });
  }
  return out;
}

export function lowerCode(plan: Plan, side: number, bay: number) {
  const kind = plan.walls[side]?.[bay] ?? 0;
  return LOWER[kind] ?? "SO";
}

/** What the shown steps consume. A stick count, not a cutting list. */
export function takeoff(plan: Plan, reveal?: number) {
  const all = slots(plan);
  const shown = reveal == null ? all : all.slice(0, Math.max(0, reveal));
  let ply = 0;
  let frameIn = 0;
  let bolts = 0;
  let blades = 0;
  let hinges = 0;
  let zinc = 0;
  let posts = 0;
  for (const slot of shown) {
    if (slot.role === "floor") ply += 1;
    else if (slot.role === "roof") zinc += 1;
    else if (slot.role === "post") posts += 1;
    else if (slot.role === "upper") {
      ply += 1;
      frameIn += 2 * (FRAME.width + FRAME.upper);
      bolts += 4;
    } else {
      const code = lowerCode(plan, slot.side, slot.bay);
      frameIn += 2 * (FRAME.width + FRAME.lower);
      bolts += 4;
      if (code === "GL") blades += 1;
      else {
        ply += 1;
        if (code === "DR") hinges += 3;
      }
    }
  }
  return {
    ply,
    sticks: frameIn ? Math.ceil(frameIn / (16 * 12)) : 0,
    bolts,
    blades,
    hinges,
    zinc,
    posts,
    shown: shown.length,
    total: all.length,
  };
}
