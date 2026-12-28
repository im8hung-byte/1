import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/line")({ component: Page });

const PILOT = { minutes: "480", down: "10", change: "10", every: "5", redo: "30", lag: "5", rate: "10000" };
const STATIONS = [
  ["Cut", 20],
  ["Frame", 35],
  ["Fit", 30],
  ["Check", 15],
] as const;
const HOURS = 472.3;

function whole(value: string, min: number, max: number) {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}

function Page() {
  const [form, setForm] = useState(PILOT);
  const result = useMemo(() => {
    const minutes = whole(form.minutes, 180, 600);
    const down = whole(form.down, 0, 40);
    const change = whole(form.change, 0, 60);
    const every = whole(form.every, 0, 145);
    const redo = whole(form.redo, 0, 120);
    const lag = whole(form.lag, 0, 60);
    const rate = whole(form.rate, 0, 1_000_000);
    if ([minutes, down, change, every, redo, lag, rate].some((value) => value === null)) return null;
    const productive = HOURS * 60;
    const checks = every ? Math.floor(145 / every) : 0;
    const factor = 100 / (100 - (down ?? 0));
    return {
      lag,
      rate,
      change,
      stations: STATIONS.map(([name, share]) => {
        const base = productive * (share / 100);
        const extra = name === "Check" ? checks * (redo ?? 0) : 0;
        const loaded = Math.ceil((base + extra) * factor);
        return { name, share, days: Math.ceil(loaded / (minutes ?? 1)) };
      }),
    };
  }, [form]);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PRODUCTION PLANNING　 /　 10 PILOT ORDERS　 /　 145 CASSETTES</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Can we ship on time?</h1>
        <p className="mt-4 max-w-2xl text-sage">One staffed lane at each station. The verified pilot is 472.3 productive hours, split cut 20, frame 35, fit 30, check 15. Days count in shift minutes. No purchase, price change or dispatch is authorized here. Confirm the workforce, jigs, stock, cycle times and inspection release before committing capacity.</p>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {(
            [
              ["minutes", "Shift minutes", 180, 600],
              ["down", "Downtime %", 0, 40],
              ["change", "Changeover minutes", 0, 60],
              ["every", "Extra check every N cassettes", 0, 145],
              ["redo", "Minutes per extra check", 0, 120],
              ["lag", "Collection lag in workdays", 0, 60],
              ["rate", "Extra lane per shift, JMD", 0, 1000000],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-sm text-sage">
              {label}
              <input value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink" />
            </label>
          ))}
        </div>
        <button type="button" className="mt-4 border border-line px-4 py-2 text-sm" onClick={() => setForm(PILOT)}>Restore pilot inputs</button>
        {result ? (
          <>
            <ul className="mt-8 grid gap-3 sm:grid-cols-4">
              {result.stations.map((station) => (
                <li key={station.name} className="border border-line bg-paper p-4">
                  <p className="text-sm text-sage">{station.name} · {station.share}%</p>
                  <p className="text-3xl text-pine">{station.days} days</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-sage">Collection follows {result.lag} workdays after dispatch. An extra lane is an incremental J${result.rate?.toLocaleString("en-US")}, not a hired crew. Changeover is {result.change} minutes when the cassette kind changes.</p>
            <h2 className="mt-10 text-2xl text-pine">Serials BW-001 to BW-145, in that order.</h2>
            <p className="mt-2 max-w-2xl text-sm text-sage">
              Cut releases the first {Math.max(1, Math.ceil(145 / result.stations[0].days))} serials on day one, then the next block, until BW-145. Frame, fit, and check take the same serial after cut. Nothing is rearranged.
            </p>
            <ol className="mt-4 grid grid-cols-5 gap-1 text-xs text-pine sm:grid-cols-10">
              {Array.from({ length: 145 }, (_, index) => {
                const day = Math.floor(index / Math.max(1, Math.ceil(145 / result.stations[0].days))) + 1;
                return <li key={index} className="border border-line px-1 py-1">BW-{String(index + 1).padStart(3, "0")} · d{day}</li>;
              })}
            </ol>
          </>
        ) : <p className="mt-6 text-sm text-brass">Check the whole-number settings.</p>}
        <Link to="/desk/planning" className="mt-8 inline-block bg-pine px-4 py-3 text-sm text-cream">Open the 145 Neueklasse cassettes</Link>
      </div>
    </Shell>
  );
}
