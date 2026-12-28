import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { HouseBuild } from "@/components/house-build";
import { CASSETTE_PHOTO, benchDays, money } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import {
  CASSETTES,
  CORNERS,
  PLANE,
  SHOWROOM_MODELS,
  SIDES,
  applySaved,
  costOf,
  fit,
  layoutOf,
  pack,
  spanInches,
  type Plan,
  type SavedDesign,
} from "@/lib/neueklasse";

const STORE = "BuchtWerke.Neueklasse.v1";

function readSaved(): SavedDesign[] {
  if (typeof window === "undefined") return [];
  try {
    const data = JSON.parse(window.localStorage.getItem(STORE) || "[]") as SavedDesign[];
    return Array.isArray(data) ? data.filter((item) => item?.format === "Neueklasse/1").slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function WallStudio({ model = 0 }: { model?: number }) {
  usePlant();
  const [plan, setPlan] = useState<Plan>(() => layoutOf(model));
  const [side, setSide] = useState(0);
  const [bay, setBay] = useState(0);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<SavedDesign[]>(() => readSaved());
  const bill = useMemo(() => costOf(plan), [plan]);
  const days = benchDays({
    SO: bill.counts[0] ?? 0,
    GL: bill.counts[1] ?? 0,
    DR: bill.counts[2] ?? 0,
    SV: bill.counts[3] ?? 0,
    UP: bill.counts[4] ?? 0,
    FL: bill.floorCount,
    RF: bill.roofCount,
  }).days;
  const navigate = useNavigate();
  const row = plan.walls[side] ?? [];
  const run = plan.runs[side] ?? 0;
  const unallocated = run ? fit(row.length, run * 12).left : 0;

  function choose(next: number) {
    setPlan(layoutOf(next));
    setSide(0);
    setBay(0);
    setNotice("");
  }

  function place(kind: number) {
    setPlan((current) => {
      const walls = current.walls.map((line) => line.slice());
      if (!walls[side]) return current;
      walls[side][bay] = kind;
      return { ...current, walls };
    });
    setNotice("");
  }

  function sendDesign() {
    const order = {
      SO: bill.counts[0] ?? 0,
      GL: bill.counts[1] ?? 0,
      DR: bill.counts[2] ?? 0,
      SV: bill.counts[3] ?? 0,
      UP: bill.counts[4] ?? 0,
      FL: bill.floorCount,
      RF: bill.roofCount,
    };
    sessionStorage.setItem("jh.design.order", JSON.stringify(order));
    void navigate({ to: "/request", search: { from: "design" } });
  }

  function save() {
    const record = pack(plan);
    const exists = saved.some((item) => JSON.stringify(item) === JSON.stringify(record));
    if (exists) {
      setNotice("Already saved on this device.");
      return;
    }
    if (saved.length >= 20) {
      setNotice("Remove a saved design to make space.");
      return;
    }
    const next = [record, ...saved];
    window.localStorage.setItem(STORE, JSON.stringify(next));
    setSaved(next);
    setNotice("Saved on this device. No order was created.");
  }

  function download() {
    const blob = new Blob([JSON.stringify(pack(plan))], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Neueklasse-0${plan.model + 1}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Design file prepared. No payment or order was created.");
  }

  function loadFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const record = JSON.parse(String(reader.result)) as SavedDesign;
        setPlan(applySaved(record));
        setSide(0);
        setBay(0);
        setNotice("Design loaded. Save it here if you want it kept on this device.");
      } catch {
        setNotice("Choose a valid Neueklasse design file.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap gap-2">
        {SHOWROOM_MODELS.map((index) => {
          const sample = layoutOf(index);
          const price = costOf(sample).total;
          return (
            <button
              key={sample.title}
              type="button"
              onClick={() => choose(index)}
              className={`border px-3 py-2 text-left text-sm ${plan.model === index && plan.title === sample.title ? "border-pine bg-paper text-pine" : "border-line text-sage"}`}
            >
              <span className="block text-pine">{sample.title}</span>
              {money(price)}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        {plan.walls.map((_, index) => (
          <button
            key={SIDES[index] ?? index}
            type="button"
            onClick={() => {
              setSide(index);
              setBay(0);
            }}
            className={`px-3 py-2 text-sm ${side === index ? "bg-pine text-cream" : "border border-line text-sage"}`}
          >
            {SIDES[index] ?? `Wall ${index + 1}`}
          </button>
        ))}
        <p className="ml-auto text-sm text-sage">Lower row and upper row. Both stay whole.</p>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          onClick={() => setPlan({ ...plan, floor: plan.floor === "ply" ? "slab" : "ply" })}
          className={`flex items-center gap-2 border px-2 py-1 ${plan.floor === "ply" ? "border-pine bg-pine text-cream" : "border-line text-pine"}`}
        >
          <img src={CASSETTE_PHOTO.FL} alt="" className="h-10 w-14 object-cover" />
          {plan.floor === "ply" ? "Floor placed" : "Floor: concrete slab"}
        </button>
        <button
          type="button"
          onClick={() => setPlan({ ...plan, roof: !plan.roof, upper: plan.roof ? plan.upper : true })}
          className={`flex items-center gap-2 border px-2 py-1 ${plan.roof ? "border-pine bg-pine text-cream" : "border-line text-pine"}`}
        >
          <img src={CASSETTE_PHOTO.RF} alt="" className="h-8 w-14 object-cover" />
          {plan.roof ? "Roof is on. It sits above the wall." : "Roof is off"}
        </button>
        <button
          type="button"
          onClick={() => setPlan({ ...plan, upper: !plan.upper })}
          className={`flex items-center gap-2 border px-2 py-1 ${plan.upper ? "border-pine bg-pine text-cream" : "border-line text-pine"}`}
        >
          <img src={CASSETTE_PHOTO.UP} alt="Upper cassette" className="h-10 w-16 object-cover" />
          {plan.upper ? "Upper row on" : "Upper row off"}
        </button>
      </div>
      <div className="grid gap-2">
        <p className="text-sm text-pine">The bolt goes through the square tube into the 3.5 inch edge. The head is not on a face. A straight run uses the same bolt, edge to edge.</p>
        <div className="flex flex-wrap gap-2">
          {CORNERS.filter((item) => item.id === "post").map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPlan({ ...plan, corner: item.id })}
              className={`border px-3 py-2 text-left text-sm ${plan.corner === item.id ? "border-pine bg-pine text-cream" : "border-line text-pine"}`}
            >
              <span className="block">{item.name}</span>
              <span className={plan.corner === item.id ? "text-cream/80" : "text-sage"}>{item.sku}</span>
            </button>
          ))}
        </div>
        <p className="text-sm text-sage">{CORNERS.find((item) => item.id === plan.corner)?.swot}</p>
      </div>
      <HouseBuild
        plan={plan}
        selected={{ side, bay }}
        onPick={(nextSide, nextBay) => {
          setSide(nextSide);
          setBay(nextBay);
        }}
      />
      <p className="text-sm text-sage">
        {SIDES[side] ?? "Wall"} · bay {bay + 1} · {CASSETTES[row[bay] ?? 0]?.name}. Click a bay on the house, then a cassette.
      </p>
      <div className="flex flex-wrap gap-2">
        {CASSETTES.slice(0, 4).map((item, index) => (
          <button
            key={item.code}
            type="button"
            onClick={() => place(index)}
            className={`flex items-center gap-2 border px-2 py-1 text-sm ${row[bay] === index ? "border-pine bg-pine text-cream" : "border-line text-pine"}`}
          >
            <img src={CASSETTE_PHOTO[item.code]} alt="" className="h-12 w-8 object-cover" />
            {item.name}
          </button>
        ))}
      </div>
      <p className="text-sm text-sage">
        {run ? `${run} ft run · ${unallocated.toFixed(3)} in unallocated after 8 in ends and ⅛ in joints.` : plan.size}{" "}
        {spanInches(row.length).toFixed(3)} in of frames. Lower cassettes, then the upper row. The roof is added on top and closes its own sides.
        {bill.counts[2] ? "" : " No entry door selected."}
      </p>
      <div className="sticky bottom-3 z-30 border border-line bg-paper p-5 shadow-[0_12px_40px_rgba(23,60,53,0.12)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.16em] text-sage">{plan.title.toUpperCase()}</p>
            <p className="display text-pine">{money(bill.total)}</p>
            <p className="mt-1 text-sm text-sage">
              {bill.cassettes} cassettes
              {days ? ` · about ${days} shop day${days === 1 ? "" : "s"} after the books are settled` : ""}
              . The site and the tax are not in this figure.
            </p>
          </div>
          <button type="button" onClick={sendDesign} className="bg-pine px-5 py-3 text-sm text-cream">
            Ask for this
          </button>
        </div>
        <ul className="mt-4 grid gap-1 text-sm">
          {CASSETTES.map((item, index) =>
            bill.counts[index] ? (
              <li key={item.code} className="flex justify-between gap-4">
                <span>
                  {bill.counts[index]} × {item.name}
                </span>
                <span>{money(bill.amounts[index] ?? 0)}</span>
              </li>
            ) : null,
          )}
          {bill.floorCount ? (
            <li className="flex justify-between gap-4">
              <span>
                {bill.floorCount} × {PLANE.floor.name}
              </span>
              <span>{money(bill.floorAmount)}</span>
            </li>
          ) : (
            <li className="text-sage">Floor: concrete slab. Not a cassette.</li>
          )}
          {bill.roofCount ? (
            <li className="flex justify-between gap-4">
              <span>
                {bill.roofCount} × {PLANE.roof.name}
              </span>
              <span>{money(bill.roofAmount)}</span>
            </li>
          ) : (
            <li className="text-sage">Roof: not selected.</li>
          )}
          {bill.cornerAmount ? (
            <li className="flex justify-between gap-4">
              <span>
                {bill.cornerPieces} × {bill.cornerName}
              </span>
              <span>{money(bill.cornerAmount)}</span>
            </li>
          ) : null}
          {bill.gutterAmount ? (
            <li className="flex justify-between gap-4">
              <span>
                {bill.gutterPieces} × gutter, 13 ft, on the back
              </span>
              <span>{money(bill.gutterAmount)}</span>
            </li>
          ) : null}
          {bill.jointAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.jointPieces} × gutter joint</span>
              <span>{money(bill.jointAmount)}</span>
            </li>
          ) : null}
          {bill.endAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.endPieces} × stop end</span>
              <span>{money(bill.endAmount)}</span>
            </li>
          ) : null}
          {bill.outletAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.outletPieces} × outlet, on the back</span>
              <span>{money(bill.outletAmount)}</span>
            </li>
          ) : null}
          {bill.supportAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.supportPieces} × support, at 1 m</span>
              <span>{money(bill.supportAmount)}</span>
            </li>
          ) : null}
          {bill.pipeAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.pipePieces} × downpipe, 13 in</span>
              <span>{money(bill.pipeAmount)}</span>
            </li>
          ) : null}
          {bill.connectorAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.connectorPieces} × connector</span>
              <span>{money(bill.connectorAmount)}</span>
            </li>
          ) : null}
          {bill.clipAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.clipPieces} × clip, at 1.8 m</span>
              <span>{money(bill.clipAmount)}</span>
            </li>
          ) : null}
          {bill.bendAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.bendPieces} × bend, 92°</span>
              <span>{money(bill.bendAmount)}</span>
            </li>
          ) : null}
          {bill.shoeAmount ? (
            <li className="flex justify-between gap-4">
              <span>{bill.shoePieces} × shoe</span>
              <span>{money(bill.shoeAmount)}</span>
            </li>
          ) : null}
        </ul>
        <p className="mt-3 text-sm text-sage">Twice the material and the labour. Nothing is added on top. Not a contract, and not a card payment.</p>
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-pine">Keep this drawing</summary>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={save} className="border border-line px-3 py-2 text-pine">
              Save on this device
            </button>
            <button type="button" onClick={download} className="border border-line px-3 py-2 text-pine">
              Download
            </button>
            <label className="border border-line px-3 py-2 text-pine">
              Open a file
              <input
                type="file"
                accept="application/json"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file && file.size <= 8192) loadFile(file);
                  else if (file) setNotice("Choose a Neueklasse design file under 8 KB.");
                  event.target.value = "";
                }}
              />
            </label>
          </div>
        </details>
        {notice ? <p className="mt-3 text-sm text-pine">{notice}</p> : null}
      </div>
      {saved.length ? (
        <ul className="grid gap-2">
          {saved.map((item, index) => (
            <li key={index} className="flex flex-wrap items-center justify-between gap-2 border border-line px-3 py-2 text-sm">
              <span>
                {layoutOf(item.model).title} · {money(costOf(applySaved(item)).total)}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  className="text-pine"
                  onClick={() => {
                    setPlan(applySaved(item));
                    setNotice("Opened from this device.");
                  }}
                >
                  Open
                </button>
                <button
                  type="button"
                  className="text-sage"
                  onClick={() => {
                    const next = saved.filter((_, itemIndex) => itemIndex !== index);
                    window.localStorage.setItem(STORE, JSON.stringify(next));
                    setSaved(next);
                  }}
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
