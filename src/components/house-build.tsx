import { useEffect, useState, type ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { money, LAYOUTS, askedPrice } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { FRAME, costOf, coverCount, pricedHouse, spanInches, upperOn, type Plan } from "@/lib/neueklasse";
import { takeoff } from "@/lib/assembly";
import { TIMBER } from "@/lib/supplies";

const STORE_NOTE = "A stick count from the frame length, not a cutting list. The sell price is the piece, not this list.";

type SceneProps = {
  plan: Plan;
  reveal?: number;
  selected?: { side: number; bay: number };
  onPick?: (side: number, bay: number) => void;
  lift?: number;
  showFigure?: boolean;
  inside?: boolean;
};

export function FrontElevation({ plan }: { plan: Plan }) {
  const kinds = plan.walls[0]?.length ? plan.walls[0] : [0];
  const bays = kinds.length;
  const bayW = 40;
  const lowerH = 78;
  const upperH = plan.upper ? 22 : 0;
  const roofH = plan.roof ? 12 : 0;
  const floorH = plan.floor === "ply" ? 10 : 7;
  const pad = 28;
  const width = bays * bayW + pad * 2;
  const yRoof = 16;
  const yWall = yRoof + roofH + 2;
  const yLower = yWall + upperH;
  const yFloor = yLower + lowerH;
  const height = yFloor + floorH + 22;
  const face = (kind: number) => (kind === 1 ? "#d7e6ee" : kind === 2 ? "#b48968" : kind === 3 ? "#8ea394" : "#f3e0bc");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full bg-[#f7f4ef]" role="img" aria-label="Front of this house. Floor, then the lower cassettes, then the short upper row, then the roof set on top. The corners are a 3 inch square tube. There are no bolts on the face.">
      {plan.roof ? (
        <g>
          <rect x={pad - 6} y={yRoof + 4} width={6} height={roofH + 6} fill="#aeb6bc" stroke="#3e4650" />
          <rect x={pad + bays * bayW} y={yRoof + 4} width={6} height={roofH + 6} fill="#aeb6bc" stroke="#3e4650" />
          <rect x={pad - 2} y={yRoof} width={bays * bayW + 4} height={roofH} fill="#c5ccd1" stroke="#3e4650" />
          <rect x={pad + 4} y={yRoof} width={3} height={roofH} fill="#4e575d" />
          <rect x={pad + bays * bayW - 7} y={yRoof} width={3} height={roofH} fill="#4e575d" />
        </g>
      ) : null}
      {plan.walls.length >= 4 ? (
        <g>
          <rect x={pad - 7} y={yWall} width={7} height={upperH + lowerH} fill="#6e767c" />
          <rect x={pad + bays * bayW} y={yWall} width={7} height={upperH + lowerH} fill="#6e767c" />
        </g>
      ) : null}
      {kinds.map((_, index) =>
        upperOn(plan, 0, index) ? (
          <g key={`up-${index}`}>
            <rect x={pad + index * bayW} y={yWall} width={bayW - 1.5} height={upperH} fill="#c4a574" stroke="#5c3b24" />
            <rect x={pad + index * bayW + 4} y={yWall + 3} width={bayW - 10} height={upperH - 6} fill="#f3e0bc" />
          </g>
        ) : null,
      )}
      {kinds.map((kind, index) => (
        <g key={`lo-${index}`}>
          <rect x={pad + index * bayW} y={yLower} width={bayW - 1.5} height={lowerH} fill="#c4a574" stroke="#5c3b24" />
          <rect x={pad + index * bayW + 4} y={yLower + 4} width={bayW - 10} height={lowerH - 8} fill={face(kind)} />
        </g>
      ))}
      <rect x={pad - 8} y={yFloor} width={bays * bayW + 16} height={floorH} fill={plan.floor === "ply" ? "#e4c89a" : "#d4cfc6"} stroke="#5c3b24" />
      {plan.floor === "ply" ? <rect x={pad - 8} y={yFloor} width={bays * bayW + 16} height={2.5} fill="#f3e0bc" /> : null}
    </svg>
  );
}

export function SideElevation({ plan }: { plan: Plan }) {
  const kinds = plan.walls[1]?.length ? plan.walls[1] : [0];
  const bays = kinds.length;
  const bayW = 40;
  const lowerH = 78;
  const upperH = plan.upper ? 22 : 0;
  const roofH = plan.roof ? 12 : 0;
  const floorH = plan.floor === "ply" ? 10 : 7;
  const pad = 28;
  const width = bays * bayW + pad * 2;
  const yRoof = 16;
  const yWall = yRoof + roofH + 2;
  const yLower = yWall + upperH;
  const yFloor = yLower + lowerH;
  const height = yFloor + floorH + 22;
  const face = (kind: number) => (kind === 1 ? "#d7e6ee" : kind === 2 ? "#b48968" : kind === 3 ? "#8ea394" : "#f3e0bc");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full bg-[#f7f4ef]" role="img" aria-label="Side of this house. The roof sits on the wall with its own side. It does not cut a cassette. The corners are a 3 inch square tube.">
      {plan.roof ? (
        <g>
          <rect x={pad - 6} y={yRoof + 4} width={6} height={roofH + 6} fill="#aeb6bc" stroke="#3e4650" />
          <rect x={pad + bays * bayW} y={yRoof + 4} width={6} height={roofH + 6} fill="#aeb6bc" stroke="#3e4650" />
          <rect x={pad - 2} y={yRoof} width={bays * bayW + 4} height={roofH} fill="#c5ccd1" stroke="#3e4650" />
          <rect x={pad + 4} y={yRoof} width={3} height={roofH} fill="#4e575d" />
          <rect x={pad + bays * bayW - 7} y={yRoof} width={3} height={roofH} fill="#4e575d" />
        </g>
      ) : null}
      {plan.walls.length >= 4 ? (
        <g>
          <rect x={pad - 7} y={yWall} width={7} height={upperH + lowerH} fill="#6e767c" />
          <rect x={pad + bays * bayW} y={yWall} width={7} height={upperH + lowerH} fill="#6e767c" />
        </g>
      ) : null}
      {kinds.map((_, index) =>
        upperOn(plan, 1, index) ? (
          <g key={`up-${index}`}>
            <rect x={pad + index * bayW} y={yWall} width={bayW - 1.5} height={upperH} fill="#c4a574" stroke="#5c3b24" />
            <rect x={pad + index * bayW + 4} y={yWall + 3} width={bayW - 10} height={upperH - 6} fill="#f3e0bc" />
          </g>
        ) : null,
      )}
      {kinds.map((kind, index) => (
        <g key={`lo-${index}`}>
          <rect x={pad + index * bayW} y={yLower} width={bayW - 1.5} height={lowerH} fill="#c4a574" stroke="#5c3b24" />
          <rect x={pad + index * bayW + 4} y={yLower + 4} width={bayW - 10} height={lowerH - 8} fill={face(kind)} />
        </g>
      ))}
      <rect x={pad - 8} y={yFloor} width={bays * bayW + 16} height={floorH} fill={plan.floor === "ply" ? "#e4c89a" : "#d4cfc6"} stroke="#5c3b24" />
      {plan.floor === "ply" ? <rect x={pad - 8} y={yFloor} width={bays * bayW + 16} height={2.5} fill="#f3e0bc" /> : null}
    </svg>
  );
}

export function HouseVolume({ plan }: { plan: Plan }) {
  const front = plan.walls[0]?.length ? plan.walls[0] : [0];
  const side = plan.walls[1]?.length ? plan.walls[1] : [0];
  const bay = 34;
  const lower = 64;
  const upper = plan.upper ? 18 : 0;
  const roofT = plan.roof ? 8 : 0;
  const floorT = plan.floor === "ply" ? 8 : 5;
  const fw = front.length * bay;
  const sd = side.length * bay;
  const wall = floorT + lower + upper;
  const ox = 36 + sd * 0.5;
  const oy = 28 + roofT;
  const iso = (x: number, y: number, z: number): [number, number] => [ox + (x - z) * 0.86, oy + (x + z) * 0.5 - y];
  const poly = (pts: Array<[number, number]>) => pts.map((point) => point.join(",")).join(" ");
  const fill = (kind: number) => (kind === 1 ? "#d7e6ee" : kind === 2 ? "#b48968" : kind === 3 ? "#8ea394" : "#f3e0bc");
  const width = ox + (fw + 16) * 0.86 + 36;
  const height = oy + (fw + sd) * 0.5 + 36;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full bg-[#f7f4ef]" role="img" aria-label="The house in the round. A front wall and a side wall, the short upper row, and the roof set on top of both. The roof does not cut a cassette.">
      <polygon points={poly([iso(0, 0, 0), iso(fw, 0, 0), iso(fw, 0, sd), iso(0, 0, sd)])} fill={plan.floor === "ply" ? "#e4c89a" : "#d4cfc6"} stroke="#5c3b24" />
      {plan.floor === "ply" ? <polygon points={poly([iso(0, floorT, 0), iso(fw, floorT, 0), iso(fw, floorT, sd), iso(0, floorT, sd)])} fill="#f3e0bc" stroke="#5c3b24" /> : null}
      {side.map((kind, index) => {
        const z0 = index * bay;
        const z1 = z0 + bay - 3;
        const y0 = floorT;
        const y1 = floorT + lower;
        return (
          <g key={`side-${index}`}>
            <polygon points={poly([iso(fw, y0, z0), iso(fw, y0, z1), iso(fw, y1, z1), iso(fw, y1, z0)])} fill="#c4a574" stroke="#5c3b24" />
            <polygon points={poly([iso(fw, y0 + 4, z0 + 4), iso(fw, y0 + 4, z1 - 4), iso(fw, y1 - 4, z1 - 4), iso(fw, y1 - 4, z0 + 4)])} fill={fill(kind)} />
          </g>
        );
      })}
      {side.map((_, index) => {
        if (!upperOn(plan, 1, index)) return null;
        const z0 = index * bay;
        const z1 = z0 + bay - 3;
        const y0 = floorT + lower;
        const y1 = y0 + upper;
        return (
          <g key={`side-up-${index}`}>
            <polygon points={poly([iso(fw, y0, z0), iso(fw, y0, z1), iso(fw, y1, z1), iso(fw, y1, z0)])} fill="#c4a574" stroke="#5c3b24" />
            <polygon points={poly([iso(fw, y0 + 3, z0 + 4), iso(fw, y0 + 3, z1 - 4), iso(fw, y1 - 3, z1 - 4), iso(fw, y1 - 3, z0 + 4)])} fill="#f3e0bc" />
          </g>
        );
      })}
      {front.map((kind, index) => {
        const x0 = index * bay;
        const x1 = x0 + bay - 3;
        const y0 = floorT;
        const y1 = floorT + lower;
        return (
          <g key={`front-${index}`}>
            <polygon points={poly([iso(x0, y0, sd), iso(x1, y0, sd), iso(x1, y1, sd), iso(x0, y1, sd)])} fill="#d7b48a" stroke="#5c3b24" />
            <polygon points={poly([iso(x0 + 4, y0 + 4, sd), iso(x1 - 4, y0 + 4, sd), iso(x1 - 4, y1 - 4, sd), iso(x0 + 4, y1 - 4, sd)])} fill={fill(kind)} />
          </g>
        );
      })}
      {front.map((_, index) => {
        if (!upperOn(plan, 0, index)) return null;
        const x0 = index * bay;
        const x1 = x0 + bay - 3;
        const y0 = floorT + lower;
        const y1 = y0 + upper;
        return (
          <g key={`front-up-${index}`}>
            <polygon points={poly([iso(x0, y0, sd), iso(x1, y0, sd), iso(x1, y1, sd), iso(x0, y1, sd)])} fill="#d7b48a" stroke="#5c3b24" />
            <polygon points={poly([iso(x0 + 4, y0 + 3, sd), iso(x1 - 4, y0 + 3, sd), iso(x1 - 4, y1 - 3, sd), iso(x0 + 4, y1 - 3, sd)])} fill="#f3e0bc" />
          </g>
        );
      })}
      {[
        [0, 0],
        [fw, 0],
        [fw, sd],
        [0, sd],
      ].map(([x, z], index) => (
        <polygon key={`post-${index}`} points={poly([iso(x - 1.25, floorT, z), iso(x + 1.25, floorT, z), iso(x + 1.25, wall, z), iso(x - 1.25, wall, z)])} fill="#6e767c" />
      ))}
      {plan.roof ? (
        <>
          <polygon points={poly([iso(-6, wall + roofT, 0), iso(fw + 6, wall + roofT, 0), iso(fw + 6, wall + roofT, sd), iso(-6, wall + roofT, sd)])} fill="#c5ccd1" stroke="#3e4650" />
          <polygon points={poly([iso(-6, wall + roofT + 0.35, 0), iso(-1, wall + roofT + 0.35, 0), iso(-1, wall + roofT + 0.35, sd), iso(-6, wall + roofT + 0.35, sd)])} fill="#4e575d" />
          <polygon points={poly([iso(fw + 1, wall + roofT + 0.35, 0), iso(fw + 6, wall + roofT + 0.35, 0), iso(fw + 6, wall + roofT + 0.35, sd), iso(fw + 1, wall + roofT + 0.35, sd)])} fill="#4e575d" />
          <polygon points={poly([iso(-6, wall, 0), iso(-6, wall + roofT, 0), iso(-6, wall + roofT, sd), iso(-6, wall, sd)])} fill="#8e979e" stroke="#3e4650" />
          <polygon points={poly([iso(fw + 6, wall, 0), iso(fw + 6, wall + roofT, 0), iso(fw + 6, wall + roofT, sd), iso(fw + 6, wall, sd)])} fill="#8e979e" stroke="#3e4650" />
        </>
      ) : null}
    </svg>
  );
}

export function displayHouse(id: string, floor: "slab" | "ply" = "slab"): Plan {
  return pricedHouse(id, floor);
}

export function onePiece(): Plan {
  return {
    model: -1,
    title: "One piece",
    walls: [[0]],
    upper: false,
    roof: false,
    floor: "slab",
    corner: "post",
    runs: [0],
    size: "50 × 98 × 3½ in",
  };
}

export function HouseBuild({
  plan,
  onPick,
  selected,
  lift = 100,
  showFigure = false,
  reveal,
  quiet = false,
}: {
  plan: Plan;
  onPick?: (side: number, bay: number) => void;
  selected?: { side: number; bay: number };
  lift?: number;
  showFigure?: boolean;
  reveal?: number;
  quiet?: boolean;
}) {
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const [inside, setInside] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const bill = takeoff(plan);
  const shown = takeoff(plan, step ?? reveal);
  const closed = (plan.walls[1]?.length ?? 0) > 0;

  useEffect(() => {
    let live = true;
    void import("./house-scene").then((mod) => {
      if (live) setScene(() => mod.HouseScene);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    setStep(null);
    setInside(false);
  }, [plan.title, plan.floor, plan.upper, plan.roof, plan.walls.length]);

  function play() {
    const total = bill.total;
    let cursor = 0;
    setStep(0);
    window.setTimeout(() => {
      const timer = window.setInterval(() => {
        cursor += 1;
        setStep(cursor);
        if (cursor >= total) window.clearInterval(timer);
      }, 160);
    }, 0);
  }

  return (
    <div className="bg-[#f5f5f7] text-[#1d1d1f]">
      <HouseVolume plan={plan} />
      <div className="grid bg-[#f7f4ef] md:grid-cols-2">
        <FrontElevation plan={plan} />
        <SideElevation plan={plan} />
      </div>
      {Scene ? (
        <Scene plan={plan} reveal={step ?? reveal} selected={selected} onPick={onPick} lift={lift} showFigure={showFigure || plan.title === "One piece"} inside={inside && closed} />
      ) : (
        <div className="grid h-[78svh] min-h-[560px] place-items-center bg-[#f5f5f7] text-sm text-[#6e6e73]">The house is loading.</div>
      )}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm">
        <button type="button" onClick={play} className="bg-[#1d1d1f] px-3 py-2 text-white">Watch it go up</button>
        {step != null ? <button type="button" onClick={() => setStep(null)} className="bg-white px-3 py-2">Show it finished</button> : null}
        <button type="button" onClick={() => setInside((value) => !value)} className="bg-white px-3 py-2" disabled={!closed}>
          {inside && closed ? "Step outside" : "Step inside"}
        </button>
        <p className="text-[#5c564e]">Drag to walk around it. Click a bay to change that piece.</p>
      </div>
      {quiet ? null : (
        <>
          <dl className="grid gap-1 px-4 pb-4 text-sm text-[#3a3a3c] sm:grid-cols-2">
            <div>{shown.shown} of {shown.total} steps standing</div>
            <div>{shown.ply} plywood sheets</div>
            <div>{shown.sticks} sticks of {TIMBER.stick}</div>
            <div>{shown.bolts} edge bolts · {shown.zinc} zinc sheets</div>
            <div>{shown.blades ? `${shown.blades} glazed ${shown.blades === 1 ? "opening" : "openings"}` : "No glass yet"}{shown.hinges ? ` · ${shown.hinges} hinges` : ""}</div>
            <div>{shown.posts ? `${shown.posts} corner posts` : "No posts on a single wall"}</div>
          </dl>
          <p className="px-4 pb-4 text-xs text-[#6e6e73]">{STORE_NOTE} Graham’s {TIMBER.stick} is J${TIMBER.each.toLocaleString("en-US")} and is not signed past six months.</p>
        </>
      )}
    </div>
  );
}

export function Construct() {
  usePlant();
  const [plan, setPlan] = useState<Plan>(() => pricedHouse("mini"));
  const [pick, setPick] = useState<{ side: number; bay: number }>({ side: 0, bay: 0 });
  const bill = costOf(plan);
  const parts = takeoff(plan);
  const feet = (plan.walls[0]?.length ? spanInches(plan.walls[0].length) / 12 : 0).toFixed(1);

  useEffect(() => {
    const house = new URLSearchParams(window.location.search).get("house");
    const next = house === "base" ? pricedHouse("base") : house === "wall" || house === "front" ? pricedHouse("front") : house === "one" ? onePiece() : house === "hall" ? pricedHouse("hall") : house === "mill" ? pricedHouse("mill") : house === "mini" ? pricedHouse("mini") : null;
    if (next) load(next);
  }, []);

  function load(next: Plan) {
    setPlan(next);
    setPick({ side: 0, bay: Math.floor((next.walls[0]?.length ?? 1) / 2) });
  }

  function cycle(side: number, bay: number) {
    setPick({ side, bay });
    setPlan((current) => {
      const walls = current.walls.map((row) => row.slice());
      const row = walls[side];
      if (!row) return current;
      const now = row[bay] ?? 0;
      row[bay] = now === 0 ? 1 : now === 1 ? 2 : 0;
      return { ...current, walls };
    });
  }

  const presets = [
    { name: "One piece", plan: onePiece() },
    { name: "Mini", plan: pricedHouse("mini") },
    { name: "Base", plan: pricedHouse("base") },
    { name: "Front", plan: pricedHouse("front") },
    { name: "Hall", plan: pricedHouse("hall") },
    { name: "Mill", plan: pricedHouse("mill") },
  ];
  const listed = LAYOUTS.find((item) => item.name === plan.title);

  return (
    <section className="bg-[#f5f5f7] text-[#1d1d1f]">
      <div className="grid lg:grid-cols-[1fr_340px]">
        <div>
          <div className="px-6 pt-8 pb-2">
            <p className="text-sm text-[#6e6e73]">Neueklasse · {FRAME.width} × {FRAME.lower} × {FRAME.depth} in</p>
            <h1 className="mt-1 font-sans text-[clamp(40px,5vw,64px)] leading-none font-semibold tracking-[-0.045em]">{plan.title}</h1>
          </div>
          <HouseBuild quiet plan={plan} selected={pick} onPick={cycle} showFigure={plan.title === "One piece"} />
        </div>
        <aside className="border-t border-[#e4e4e6] bg-white px-6 py-8 lg:sticky lg:top-0 lg:h-screen lg:border-t-0 lg:border-l lg:overflow-y-auto">
          <p className="text-sm text-[#6e6e73]">{plan.walls.length > 1 ? `Front about ${feet} ft` : plan.size}</p>
          <p className="mt-2 font-sans text-4xl font-semibold tracking-tight">{money(bill.total)}</p>
          <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{bill.cassettes} pieces in this model. The site and the tax are not in this. A request, not a card.</p>
          {listed && askedPrice(listed) !== bill.total ? (
            <p className="mt-2 text-sm leading-6 text-[#6e6e73]">
              The catalogue {plan.title} is {money(askedPrice(listed))}. This model has been changed, so this figure is the pieces now standing.
            </p>
          ) : null}
          <div className="mt-8 grid gap-2">
            {presets.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => load(item.plan)}
                className={`px-3 py-3 text-left text-sm ${plan.title === item.plan.title ? "bg-[#1d1d1f] text-white" : "bg-[#f5f5f7]"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-2 text-sm">
            <button type="button" onClick={() => setPlan({ ...plan, floor: plan.floor === "ply" ? "slab" : "ply" })} className="bg-[#f5f5f7] px-3 py-3 text-left">
              {plan.floor === "ply" ? "Floor · ply cassettes" : "Floor · concrete slab"}
            </button>
            <button type="button" onClick={() => setPlan({ ...plan, upper: !plan.upper })} className="bg-[#f5f5f7] px-3 py-3 text-left">
              {plan.upper ? "Upper row · on" : "Upper row · off"}
            </button>
            <button type="button" onClick={() => setPlan({ ...plan, roof: !plan.roof })} className="bg-[#f5f5f7] px-3 py-3 text-left">
              {plan.roof ? "Roof · on, above the wall" : "Roof · off"}
            </button>
          </div>
          <p className="mt-6 text-sm leading-6 text-[#3a3a3c]">
            {parts.ply} plywood sheets · {parts.sticks} sticks of 2×4×16 · {parts.bolts} edge bolts · {parts.zinc} zinc sheets
            {parts.blades ? ` · ${parts.blades} glazed ${parts.blades === 1 ? "opening" : "openings"}` : ""}
            {parts.hinges ? ` · ${parts.hinges} hinges` : ""}.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#6e6e73]">Click a bay to swap solid, glass, or a door. Drag to walk around it. The roof does not cut a wall.</p>
          <img src="/photos/product/solid.jpg" alt="A plywood cassette in a timber frame. The face has no bolts." className="mt-6 w-full" />
          <img src="/photos/product/face-edge.jpg" alt="A drawing of the edge. The bolt is in the timber. The plywood face has none." className="mt-3 w-full" />
          <img src="/photos/product/floor.jpg" alt="The floor cassette. One ply sheet, flush to the next." className="mt-3 w-full" />
          <img src="/photos/product/roof.jpg" alt="A drawing of one roof cassette. Zinc across it, one lap at each long edge, no fasteners on the face." className="mt-3 w-full" />
          <Link
            to="/request"
            search={{ from: "design", floor: plan.floor === "ply" ? "ply" : "slab", roof: plan.roof ? "1" : undefined }}
            onClick={() => {
              const pieces = { SO: 0, GL: 0, DR: 0, SV: 0, UP: 0, FL: 0, RF: 0 };
              const codes = ["SO", "GL", "DR", "SV"] as const;
              for (const row of plan.walls) for (const kind of row) pieces[codes[kind] ?? "SO"] += 1;
              if (plan.upper) pieces.UP += plan.walls.flat().length;
              if (plan.floor === "ply") pieces.FL += coverCount(plan);
              if (plan.roof) pieces.RF += coverCount(plan);
              sessionStorage.setItem("jh.design.order", JSON.stringify(pieces));
            }}
            className="mt-8 block bg-[#1d1d1f] px-4 py-3 text-center text-sm text-white"
          >
            Ask for this
          </Link>
        </aside>
      </div>
    </section>
  );
}
