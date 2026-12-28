import { useEffect, useState, type ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { money } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { FRAME, costOf, layoutOf, spanInches, type Plan } from "@/lib/neueklasse";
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
            <div>{shown.blades ? `${shown.blades} glass blades` : "No glass yet"}{shown.hinges ? ` · ${shown.hinges} hinges` : ""}</div>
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
  const [plan, setPlan] = useState<Plan>(() => layoutOf(0));
  const [pick, setPick] = useState<{ side: number; bay: number }>({ side: 0, bay: 0 });
  const bill = costOf(plan);
  const parts = takeoff(plan);
  const feet = (plan.walls[0]?.length ? spanInches(plan.walls[0].length) / 12 : 0).toFixed(1);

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
    { name: "20 × 20", plan: layoutOf(0) },
    { name: "40 × 40", plan: layoutOf(1) },
    { name: "A wall", plan: layoutOf(4) },
  ];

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
          <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{bill.cassettes} pieces. The site and the tax are not in this. A request, not a card.</p>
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
            {parts.blades ? ` · ${parts.blades} glass blades` : ""}
            {parts.hinges ? ` · ${parts.hinges} hinges` : ""}.
          </p>
          <p className="mt-2 text-xs leading-5 text-[#6e6e73]">Click a bay to swap solid, glass, or a door. Drag to walk around it. The roof does not cut a wall.</p>
          <Link to="/request" className="mt-8 block bg-[#1d1d1f] px-4 py-3 text-center text-sm text-white">Ask for this</Link>
        </aside>
      </div>
    </section>
  );
}
