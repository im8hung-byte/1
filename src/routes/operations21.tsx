import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { money } from "@/lib/catalog";
import { NK21 } from "@/lib/nk/engine.mjs";

export const Route = createFileRoute("/operations21")({ component: FactoryPage });

const LABELS: Record<string, string> = {
  target: "Target margin %",
  fixed: "Weekly overhead JMD",
  over: "Extra weekly line cost JMD",
  uplift: "Material change %",
  stock: "Replacement stick JMD. Zero keeps the timber already in the cassette",
  lag: "Collection delay, days",
  lead: "Supply lead, days",
  down: "Downtime %",
  start: "Opening cash JMD",
  retention: "Keep repriced orders %",
  volume: "Planned deliveries",
  pallet: "Cassettes per pallet",
  load: "Enquiries",
};

type Summary = {
  rate: number;
  delivered: number;
  backlog: number;
  waitlist: number;
  lastDay: number;
  margin: number | null;
  extra: number;
  sales: number;
  profit: number;
  cashChange: number;
  accepted: number;
  units: number;
  repriced: number;
  priceDeclines: number;
  worst: number;
  ar: number;
};

type Run = { summary: Summary; queue: unknown[] };

function FactoryPage() {
  const defaults = NK21.defaults as Record<string, number>;
  const [form, setForm] = useState(defaults);
  const [rate, setRate] = useState(250);
  const [revise, setRevise] = useState(true);
  const [policy, setPolicy] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<null | {
    sims: Run[];
    chosen: Summary;
    minimum: number | null;
    rails: { separate: number; pooled: number; saving: number; unusedIn: number };
  }>(null);

  function runPlan() {
    setBusy(true);
    setError("");
    window.setTimeout(() => {
      try {
        const plan = NK21.settings(form) as Record<string, number>;
        const sims = (NK21.rates as number[]).map((speed) => NK21.run(plan, speed, revise, policy > 0, policy === 2) as Run);
        const chosen = sims.find((item) => item.summary.rate === rate) ?? sims[sims.length - 1];
        const rails = NK21.rails(chosen.queue) as { separate: number; pooled: number; saving: number; unusedIn: number };
        const minimum = NK21.required(plan, revise) as number | null;
        setResult({ sims, chosen: chosen.summary, minimum, rails });
      } catch (cause) {
        setResult(null);
        setError(cause instanceof Error ? cause.message : "The plan could not be run.");
      } finally {
        setBusy(false);
      }
    }, 30);
  }

  const summary = result?.chosen;

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">FACTORY AND PRICING</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Thirteen weeks of workload, margin and cash.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          The thirteen-week run starts with a board at J$2,318, the released Graham’s 2×4×16, rounded to the dollar. It may be cited through 26 June 2027. It is not contractually fixed past that date. Greenwood’s same stick is J$2,795. Hardware & Lumber’s treated 2×4×16 is J$2,359. Cement stays a published range, J$1,450 to J$1,600 a 50 kg bag, and is not a unit in this run.
        </p>
        <form
          className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            runPlan();
          }}
        >
          {Object.keys(defaults).map((key) => (
            <label key={key} className="text-sm text-sage">
              {LABELS[key] ?? key}
              <input
                type="number"
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: Number(event.target.value) })}
                className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
          ))}
          <label className="text-sm text-sage">
            Nominal cassettes a day
            <select value={rate} onChange={(event) => setRate(Number(event.target.value))} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink">
              {(NK21.rates as number[]).map((speed) => (
                <option key={speed} value={speed}>{speed}</option>
              ))}
            </select>
          </label>
          <label className="text-sm text-sage">
            Pricing
            <select value={revise ? "1" : "0"} onChange={(event) => setRevise(event.target.value === "1")} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink">
              <option value="1">Raise to the target if needed</option>
              <option value="0">Catalogue only</option>
            </select>
          </label>
          <label className="text-sm text-sage">
            Purchasing
            <select value={policy} onChange={(event) => setPolicy(Number(event.target.value))} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink">
              <option value={1}>Stage by the cut date</option>
              <option value={0}>Buy on acceptance</option>
              <option value={2}>Stage, and waitlist late jobs</option>
            </select>
          </label>
          <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="bg-pine px-4 py-3 text-sm text-cream">{busy ? "Running" : "Run the 65 days"}</button>
            <button type="button" className="border border-line px-4 py-3 text-sm" onClick={() => { setForm({ ...defaults, fixed: 64044 }); }}>20% lower overhead</button>
            <button type="button" className="border border-line px-4 py-3 text-sm" onClick={() => setForm({ ...form, stock: 2318 })}>Graham’s stick</button>
            <button type="button" className="border border-line px-4 py-3 text-sm" onClick={() => setForm({ ...form, stock: 2795 })}>Greenwood stick</button>
          </div>
        </form>
        {error ? <p className="mt-4 text-sm text-pine">{error}</p> : null}
        {summary ? (
          <>
            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Cell label="Delivered" value={String(summary.delivered)} />
              <Cell label="Still open" value={String(summary.backlog)} />
              <Cell label="Sales at handover" value={money(summary.sales)} />
              <Cell label="Operating result" value={money(summary.profit)} />
              <Cell label="Extra cash required" value={money(summary.extra)} />
              <Cell label="Cash change" value={money(summary.cashChange)} />
              <Cell label="Uncollected" value={money(summary.ar)} />
              <Cell label="Line for a clear book" value={result.minimum === null ? "Above 10,000 a day" : `${result.minimum} a day`} />
            </div>
            <p className="mt-6 max-w-3xl text-sm text-sage">
              {summary.accepted} accepted · {summary.units.toLocaleString("en-US")} cassettes · {summary.repriced} repriced · {summary.priceDeclines} lost after a higher price.
              {summary.extra ? ` Largest shortfall on day ${summary.worst}.` : " No shortfall under these inputs."} A positive result can still leave a funding gap.
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-sage">
                  <tr>
                    <th className="py-2 font-normal">A day</th>
                    <th className="py-2 font-normal">Handovers</th>
                    <th className="py-2 font-normal">Backlog</th>
                    <th className="py-2 font-normal">Waitlist</th>
                    <th className="py-2 font-normal">Last day</th>
                    <th className="py-2 font-normal">Margin</th>
                    <th className="py-2 font-normal">Extra cash</th>
                  </tr>
                </thead>
                <tbody>
                  {result.sims.map((item) => (
                    <tr key={item.summary.rate} className={item.summary.rate === summary.rate ? "text-pine" : "text-ink"}>
                      <td className="border-t border-line py-2">{item.summary.rate}</td>
                      <td className="border-t border-line py-2">{item.summary.delivered}</td>
                      <td className="border-t border-line py-2">{item.summary.backlog}</td>
                      <td className="border-t border-line py-2">{item.summary.waitlist}</td>
                      <td className="border-t border-line py-2">{item.summary.lastDay}</td>
                      <td className="border-t border-line py-2">{item.summary.margin ?? "—"}%</td>
                      <td className="border-t border-line py-2">{money(item.summary.extra)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-6 text-sm text-sage">
              Common rails, as a study only: separate lots {money(result.rails.separate)}, pooled {money(result.rails.pooled)}, potential saving {money(result.rails.saving)}. Unused pooled length {Math.round(result.rails.unusedIn).toLocaleString("en-US")} in. That saving is not posted to the cash.
            </p>
          </>
        ) : null}
        <Link to="/capital" className="mt-10 inline-block text-sm text-pine">Purchasing and the eight cash cases</Link>
      </div>
    </Shell>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-sm text-sage">{label}</p>
      <p className="mt-1 font-serif text-2xl text-pine">{value}</p>
    </div>
  );
}
