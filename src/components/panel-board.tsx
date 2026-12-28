import { useState } from "react";
import { pricedHouse, serials } from "@/lib/neueklasse";

const ZONES = ["Planning", "Assembly", "Inspection", "Packed", "In transit", "Received", "Hold"] as const;

type Panel = { id: string; code: string; wall: string; bay: number; zone: number; rack: string };

function start(): Panel[] {
  return serials(pricedHouse("mini")).map((item) => ({ ...item, zone: 0, rack: "" }));
}

export function PanelBoard({ practice }: { practice?: boolean }) {
  const [panels, setPanels] = useState<Panel[]>(start);
  const [zone, setZone] = useState(0);
  const [pick, setPick] = useState<string>("");
  const [notice, setNotice] = useState(practice ? "Practice. No shipping authority." : "");
  const visible = panels.filter((item) => item.zone === zone);
  const chosen = panels.find((item) => item.id === pick) ?? visible[0];

  function move(id: string, next: number, rack = "") {
    setPanels((current) => current.map((item) => (item.id === id ? { ...item, zone: next, rack: rack || item.rack } : item)));
  }

  function release() {
    if (panels.some((item) => item.zone === 6 || item.zone < 3)) {
      setNotice("A load leaves only when every Neueklasse cassette is packed and none is on hold.");
      return;
    }
    setPanels((current) => current.map((item) => ({ ...item, zone: 4 })));
    setNotice("Practice load marked in transit. Nothing was shipped.");
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        {ZONES.map((name, index) => (
          <button
            key={name}
            type="button"
            onClick={() => setZone(index)}
            className={`px-3 py-2 text-sm ${zone === index ? "bg-pine text-cream" : "border border-line text-sage"}`}
          >
            {panels.filter((item) => item.zone === index).length} {name}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <ul className="grid gap-2">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setPick(item.id)}
                className={`flex w-full justify-between border px-3 py-2 text-left text-sm ${chosen?.id === item.id ? "border-pine" : "border-line"}`}
              >
                <span>
                  {item.id} · {item.code}
                </span>
                <span className="text-sage">
                  {item.wall} {item.bay}
                  {item.rack ? ` · ${item.rack}` : ""}
                </span>
              </button>
            </li>
          ))}
          {!visible.length ? <li className="text-sm text-sage">No Neueklasse cassettes in this zone.</li> : null}
        </ul>
        {chosen ? (
          <aside className="border border-line bg-paper p-4 text-sm">
            <h2 className="text-2xl text-pine">{chosen.id}</h2>
            <p className="mt-2 text-sage">
              {chosen.code} · {chosen.wall} bay {chosen.bay} · {ZONES[chosen.zone]}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" className="border border-line px-3 py-2" onClick={() => move(chosen.id, 2)}>
                Pass inspection
              </button>
              <button type="button" className="border border-line px-3 py-2" onClick={() => move(chosen.id, 3, "Rack A")}>
                Assign rack
              </button>
              <button type="button" className="border border-line px-3 py-2" onClick={() => move(chosen.id, 6)}>
                Quarantine
              </button>
              <button type="button" className="border border-line px-3 py-2" onClick={() => move(chosen.id, 1)}>
                Clear hold
              </button>
              <button type="button" className="bg-pine px-3 py-2 text-cream" onClick={release}>
                Sign practice load
              </button>
            </div>
          </aside>
        ) : null}
      </div>
      {notice ? <p className="text-sm text-sage">{notice}</p> : null}
    </div>
  );
}
