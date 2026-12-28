import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Field, controlClass } from "@/components/shell";
import { currentUser, useDesk } from "@/lib/desk";
import { previewPlan } from "@/lib/plan";
import { money } from "@/lib/catalog";

export const Route = createFileRoute("/desk/planning")({ component: PlanningPage });

type PartRow = { code: string; name: string; qty: number; basis: string; active: boolean; alternative: boolean; amount: number | null };
type PlanView = {
  units: number;
  counts: Record<string, number>;
  spares: number;
  lines: number;
  counted: number;
  held: number;
  outside: number;
  boards: number;
  hours: string;
  finish: number;
  minimumCrew: number | null;
  staffing: { workers: number; day: number; fits: boolean }[];
  sales: number;
  profit: number;
  opening: number;
  peakCredit: number;
  basis: string;
  parts: PartRow[];
  orders: { id: string; units: number; price: number; floor: number; action: string }[];
  losses: number;
  repriced: number;
  workers: number;
  margin: number;
  timber: string;
};

export function PlanningPage() {
  const token = useDesk((state) => state.sessionToken);
  const saved = useDesk((state) => state.planInput ?? {});
  const setPlanInput = useDesk((state) => state.setPlanInput);
  const user = currentUser(useDesk());
  const [config, setConfig] = useState<Record<string, unknown>>(saved);
  const [view, setView] = useState<PlanView | null>(null);
  const [error, setError] = useState("");
  const [quote, setQuote] = useState({ code: "SO3", unit: "", reference: "", expiry: "", lead: "0" });

  useEffect(() => {
    if (!token) return;
    const handle = window.setTimeout(() => {
      void previewPlan({ data: { token, configJson: JSON.stringify(config) } }).then((result) => {
        if (result.error) {
          setError(result.error);
          return;
        }
        setError("");
        setView(JSON.parse(result.json) as PlanView);
      });
    }, 250);
    return () => window.clearTimeout(handle);
  }, [token, config]);

  function applyQuote() {
    const unit = Math.round(Number(quote.unit) * 100);
    if (!Number.isSafeInteger(unit) || unit <= 0 || quote.reference.trim().length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(quote.expiry)) {
      setError("A supplier quote needs a price, a reference, and a valid-through date.");
      return;
    }
    const rates = { ...((config.rates as Record<string, unknown>) ?? {}) };
    rates[quote.code] = { unit, charges: 0, reference: quote.reference.trim(), basis: "supplier_quote", expiry: quote.expiry, lead: Number(quote.lead) || 0 };
    const next = { ...config, rates, materialMode: "itemised" };
    setConfig(next);
  }

  return (
    <div className="mt-8">
      <p className="max-w-3xl text-sm text-sage">
        The 145 Neueklasse cassettes: ten orders, the 38-line register, and the original timber trace. A saved plan does not change an accepted customer price. Rates stay labelled until a supplier quote is entered. This is not a building approval.
      </p>
      <form
        className="mt-6 grid gap-4 border border-line bg-paper p-5 sm:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          setError(setPlanInput(config));
        }}
      >
        <Field label="Hands">
          <input className={controlClass} type="number" min={1} max={12} value={Number(config.workers ?? view?.workers ?? 4)} onChange={(event) => setConfig({ ...config, workers: Number(event.target.value) })} />
        </Field>
        <Field label="Margin %">
          <input className={controlClass} type="number" min={0} max={50} value={Number(config.marginBps != null ? Number(config.marginBps) / 100 : (view?.margin ?? 15))} onChange={(event) => setConfig({ ...config, marginBps: Math.round(Number(event.target.value) * 100) })} />
        </Field>
        <Field label="Timber">
          <select
            className={controlClass}
            value={String(config.timberMode ?? view?.timber ?? "raw")}
            onChange={(event) => setConfig({ ...config, timberMode: event.target.value, ...(event.target.value === "finished" ? { materialMode: "itemised" } : {}) })}
          >
            <option value="raw">Uncut boards</option>
            <option value="finished">Finished rails</option>
          </select>
        </Field>
        <div className="flex items-end">
          <button className="w-full border border-pine bg-pine px-4 py-3 text-paper" type="submit" disabled={user?.role !== "founder"}>
            Save plan
          </button>
        </div>
      </form>
      <div className="mt-4 grid gap-3 border border-line bg-paper p-5 sm:grid-cols-5">
        <Field label="Line">
          <select className={controlClass} value={quote.code} onChange={(event) => setQuote({ ...quote, code: event.target.value })}>
            {(view?.parts ?? [{ code: "SO3", name: "Core" }]).map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} · {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Landed J$">
          <input className={controlClass} value={quote.unit} onChange={(event) => setQuote({ ...quote, unit: event.target.value })} />
        </Field>
        <Field label="Quote reference">
          <input className={controlClass} value={quote.reference} onChange={(event) => setQuote({ ...quote, reference: event.target.value })} />
        </Field>
        <Field label="Valid through">
          <input className={controlClass} type="date" value={quote.expiry} onChange={(event) => setQuote({ ...quote, expiry: event.target.value })} />
        </Field>
        <div className="flex items-end">
          <button className="w-full border border-line px-4 py-3" type="button" onClick={applyQuote}>
            Apply quote
          </button>
        </div>
      </div>
      {error ? <p className="mt-4 text-sm text-pine">{error}</p> : null}
      {view ? (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Figure label="Panels" value={`${view.units}`} />
            <Figure label="Hours" value={view.hours} />
            <Figure label="This crew" value={`Day ${view.finish}`} />
            <Figure label="Opening cash" value={money(view.opening)} />
          </div>
          <p className="mt-3 text-sm text-sage">
            {view.counts.SO} solid, {view.counts.GL} glazed, {view.counts.DR} door, {view.counts.SV} service, {view.counts.UP} upper. {view.spares} spare Neueklasse cassettes. {view.boards} boards. {view.counted} lines counted, {view.held} held as the other timber route, {view.outside} outside the wall plan. {view.lines} lines in all.
          </p>
          <p className="mt-1 text-sm text-sage">
            Sales {money(view.sales)}. Contribution {money(view.profit)}. Supplier credit peaks at {money(view.peakCredit)}. {view.basis}
          </p>
          <p className="mt-1 text-sm text-sage">
            Crew: {view.staffing.map((item) => `${item.workers} hands finish day ${item.day}`).join(" · ")}. The window needs {view.minimumCrew} hands. {view.repriced} of {view.losses} historical loss cases clear a prospective floor. None of those prices are written onto an order.
          </p>
          <div className="mt-6 overflow-x-auto border border-line bg-paper">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-sage">
                <tr className="border-b border-line">
                  <th className="px-3 py-3 font-normal">Code</th>
                  <th className="px-3 py-3 font-normal">Part</th>
                  <th className="px-3 py-3 font-normal">Qty</th>
                  <th className="px-3 py-3 font-normal">Basis</th>
                  <th className="px-3 py-3 font-normal">Amount</th>
                </tr>
              </thead>
              <tbody>
                {view.parts.map((item) => (
                  <tr key={item.code} className="border-b border-line">
                    <td className="px-3 py-2">{item.code}</td>
                    <td className="px-3 py-2">{item.name}</td>
                    <td className="px-3 py-2">{item.qty}</td>
                    <td className="px-3 py-2 text-sage">{item.alternative ? "Other timber route" : item.basis}</td>
                    <td className="px-3 py-2">{item.amount == null ? "—" : money(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 overflow-x-auto border border-line bg-paper">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-sage">
                <tr className="border-b border-line">
                  <th className="px-3 py-3 font-normal">Order</th>
                  <th className="px-3 py-3 font-normal">Panels</th>
                  <th className="px-3 py-3 font-normal">Accepted</th>
                  <th className="px-3 py-3 font-normal">Floor</th>
                  <th className="px-3 py-3 font-normal">Price</th>
                </tr>
              </thead>
              <tbody>
                {view.orders.map((item) => (
                  <tr key={item.id} className="border-b border-line">
                    <td className="px-3 py-2">{item.id}</td>
                    <td className="px-3 py-2">{item.units}</td>
                    <td className="px-3 py-2">{money(item.price)}</td>
                    <td className="px-3 py-2">{money(item.floor)}</td>
                    <td className="px-3 py-2">{item.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="mt-6 text-sm text-sage">Running the register.</p>
      )}
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-xs tracking-[0.18em] text-sage">{label}</p>
      <p className="mt-2 text-2xl text-pine">{value}</p>
    </div>
  );
}
