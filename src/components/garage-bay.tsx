import { useEffect, useState } from "react";
import { HouseBuild } from "@/components/house-build";
import { CASSETTE_PHOTO } from "@/lib/catalog";
import { CASSETTES, FRAME, SIDES, pricedHouse } from "@/lib/neueklasse";
import { useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

const CODES = ["SO", "GL", "DR", "SV"] as const;

function houseId(model: number) {
  return model === 1 ? "base" : model === 4 ? "front" : "mini";
}

export function GarageBay() {
  const [model, setModel] = useState(0);
  const [walls, setWalls] = useState<number[][]>(() => pricedHouse("mini").walls.map((row) => [...row]));
  const [side, setSide] = useState(0);
  const [bay, setBay] = useState(0);
  const [part, setPart] = useState(0);
  const [lift, setLift] = useState(42);
  const [checked, setChecked] = useState<string[]>([]);
  const [note, setNote] = useState("Select a bay, then a part, then fit it.");
  const plan = pricedHouse(houseId(model));
  const row = walls[side] ?? [];
  const seated = row[bay] ?? 0;
  const total = walls.reduce((sum, item) => sum + item.length, 0);
  const done = checked.length;
  const spec = CASSETTES[part] ?? CASSETTES[0];
  const addQuote = useDesk((state) => state.addQuote);
  const intake = useDesk((state) => ruleOn(state.switches, "intake"));

  useEffect(() => {
    setWalls(pricedHouse(houseId(model)).walls.map((item) => [...item]));
    setSide(0);
    setBay(0);
    setChecked([]);
    setNote("Catalogue wall loaded. Nothing has been ordered.");
  }, [model]);

  function send() {
    if (!intake) {
      setNote("Intake is off. This wall stays on the lift.");
      return;
    }
    const layoutId = houseId(model);
    const id = addQuote({
      name: "Garage fit",
      parish: "St Andrew",
      layoutId,
      copies: 1,
      note: `${done} of ${total} bays checked.`,
      slope: "mild",
      facing: "North, to the hill",
      access: "track",
    });
    setNote(id ? `Request ${id} is open. It is not accepted and it is not paid.` : "Sign in before this wall can become a request.");
  }

  function fit() {
    setWalls((current) => current.map((item, index) => (index === side ? item.map((value, i) => (i === bay ? part : value)) : item)));
    setNote(`${CODES[part]} seated on ${SIDES[side]}, bay ${bay + 1}. Check it before you leave the bay.`);
  }

  function check() {
    const key = `${side}-${bay}`;
    setChecked((current) => (current.includes(key) ? current : [...current, key]));
    setNote(`${CODES[seated]} on ${SIDES[side]} bay ${bay + 1} is marked checked. That is a workshop mark, not an inspection certificate.`);
  }

  return (
    <div className="overflow-hidden bg-[#121816] text-[#f4efe4]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-sm">
        <p className="tracking-[0.16em] text-[#e6c27a]">BAY 01　 /　 LIFT</p>
        <p>{done} of {total} bays checked</p>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr_240px]">
        <aside className="border-b border-white/10 p-4 lg:border-r lg:border-b-0">
          <p className="text-xs tracking-[0.14em] text-[#e6c27a]">PARTS BIN</p>
          <ul className="mt-3 grid gap-2">
            {CASSETTES.slice(0, 4).map((item, index) => (
              <li key={item.code}>
                <button
                  type="button"
                  onClick={() => setPart(index)}
                  className={`flex w-full items-center gap-3 px-2 py-2 text-left text-sm ${part === index ? "bg-[#e6c27a] text-[#1a140c]" : "bg-white/5"}`}
                >
                  <img src={CASSETTE_PHOTO[item.code]} alt="" className="h-14 w-9 bg-[#e7e4dc] object-contain" />
                  <span>{item.code}　 {item.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-white/70">{FRAME.width} × {FRAME.lower} × {FRAME.depth} in. Joint {FRAME.joint} in. Upper row {FRAME.upper} in, not on this lift.</p>
        </aside>
        <div className="relative min-h-[560px] bg-[#121816]">
          <HouseBuild
            plan={{ ...plan, walls }}
            selected={{ side, bay }}
            lift={lift}
            onPick={(nextSide, nextBay) => {
              setSide(nextSide);
              setBay(nextBay);
            }}
          />
        </div>
        <aside className="border-t border-white/10 p-4 lg:border-t-0 lg:border-l">
          <p className="text-xs tracking-[0.14em] text-[#e6c27a]">WORK ORDER</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[0, 1, 4].map((index) => (
              <button key={index} type="button" onClick={() => setModel(index)} className={`px-2 py-1 text-xs ${model === index ? "bg-white text-[#121816]" : "border border-white/20"}`}>
                {pricedHouse(houseId(index)).title}
              </button>
            ))}
          </div>
          <dl className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-white/60">Wall</dt><dd>{plan.title}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-white/60">Bay</dt><dd>{SIDES[side]} {bay + 1}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-white/60">Seated</dt><dd>{CODES[seated]}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-white/60">In hand</dt><dd>{spec.code}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-white/60">Rate</dt><dd>J${spec.rate.toLocaleString("en-US")}</dd></div>
          </dl>
          <label className="mt-4 block text-xs text-white/60">
            Lift height
            <input type="range" min={0} max={100} value={lift} onChange={(event) => setLift(Number(event.target.value))} className="mt-2 w-full accent-[#e6c27a]" />
          </label>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={fit} className="bg-[#e6c27a] px-3 py-3 text-sm text-[#1a140c]">Fit</button>
            <button type="button" onClick={check} className="border border-white/30 px-3 py-3 text-sm">Check</button>
            <button type="button" onClick={send} className="border border-white/30 px-3 py-3 text-sm">Send as a request</button>
          </div>
          <p className="mt-4 text-sm leading-6 text-white/80">{note}</p>
        </aside>
      </div>
    </div>
  );
}
