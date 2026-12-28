import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { policyPrice } from "@/lib/policy";
import { money, timberPerPanel } from "@/lib/supplies";

export const Route = createFileRoute("/development")({ component: Page });

const TARGETS = [
  ["Gore Developments", "Explore a repeatable wall schedule with an estimating team. Ask for the installed cost, crew hours and defects on one comparable wall."],
  ["Housing Agency of Jamaica", "Identify the route for technical evaluation and the evidence required before supplier consideration."],
  ["National Housing Trust", "Monitor procurement notices for a scope match. Record eligibility and deadlines before committing bid resources."],
];

const FIELDS = [
  ["parts", "Other materials per unit", "17731"],
  ["lab", "Labour per unit", "5900"],
  ["fixed", "Overhead per unit", "9656"],
  ["delivery", "Dispatch per lot", "12000"],
  ["reserve", "Reserve per lot", "1161"],
  ["timber", "Timber pack per unit, two Graham's 2x4x16", String(timberPerPanel())],
  ["extra", "Other extra lot costs", "0"],
  ["funds", "Available cash", "0"],
] as const;

function Page() {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(([key, , value]) => [key, value])));
  const rows = useMemo(() => {
    const num = (key: string) => {
      const n = Number(values[key]);
      return Number.isSafeInteger(n) && n >= 0 ? n : null;
    };
    const parts = num("parts");
    const lab = num("lab");
    const fixed = num("fixed");
    const delivery = num("delivery");
    const reserve = num("reserve");
    const timber = num("timber");
    const extra = num("extra");
    const funds = num("funds");
    if ([parts, lab, fixed, delivery, reserve, extra, funds, timber].some((value) => value === null)) return null;
    return [10, 50, 100].map((n) => {
      const cost = n * ((parts ?? 0) + (lab ?? 0) + (fixed ?? 0) + (timber ?? 0)) + (delivery ?? 0) + (reserve ?? 0) + (extra ?? 0);
      const base = 42100 * n;
      const lotMin = policyPrice(cost, 15);
      const min = lotMin === null ? null : Math.ceil(lotMin / n);
      const margin = (100 * (base - cost - Math.ceil(base / 40))) / base;
      const gap = min === null ? null : Math.max(0, cost + Math.ceil((n * min) / 40) - (funds ?? 0));
      return { n, cost, margin, min, gap };
    });
  }, [values]);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">BUSINESS DEVELOPMENT　 /　 PRIVATE</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Screen the economics. Send nothing.</h1>
        <p className="mt-4 max-w-2xl text-sage">Solid lower Neueklasse cassettes only. The timber pack defaults to two Graham’s 2×4×16 sticks at the published price of {money(timberPerPanel())} a cassette. That page did not say if 15% GCT is already inside the stick price, so it is not added again here. 16.5% and 25% are not timber rates. SCT on this wood is zero.</p>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {FIELDS.map(([key, label]) => (
            <label key={key} className="text-sm text-sage">
              {label}
              <input value={values[key]} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink" />
            </label>
          ))}
        </div>
        {rows ? (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-sage">
                <tr>
                  {["Cassettes", "Lot cost", "Catalogue margin", "Price check", "Min. per cassette", "Cash gap"].map((head) => <th key={head} className="py-2 font-normal">{head}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.n}>
                    <td className="border-t border-line py-2">{row.n}</td>
                    <td className="border-t border-line py-2">J${row.cost.toLocaleString("en-US")}</td>
                    <td className="border-t border-line py-2">{row.margin.toFixed(2)}%</td>
                    <td className="border-t border-line py-2">{row.min !== null && row.min > 42100 ? `Hold · add J$${(row.min - 42100).toLocaleString("en-US")}` : "Meets model target"}</td>
                    <td className="border-t border-line py-2">{row.min === null ? "—" : `J$${row.min.toLocaleString("en-US")}`}</td>
                    <td className="border-t border-line py-2">{row.gap === null ? "—" : `J$${row.gap.toLocaleString("en-US")}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="mt-6 text-sm text-sage">Check whole-dollar inputs.</p>}
        <p className="mt-8 text-sm text-sage">Builder introduction, unsent. Could we compare one recurring wall with a trial of ten Neueklasse cassettes? We would measure crew time, delivered cost, fit and rework against the same scope. No message is sent from this page.</p>
        <ul className="mt-6 grid gap-3">
          {TARGETS.map(([name, body]) => (
            <li key={name} className="border border-line bg-paper p-4"><h2 className="text-2xl text-pine">{name}</h2><p className="mt-2 text-sm text-sage">{body} Public research only. No buyer interest is assumed.</p></li>
          ))}
        </ul>
        <a href="/docs/Pilot_Brief.pdf" className="mt-6 inline-block text-sm text-pine">Open the printable pilot brief</a>
      </div>
    </Shell>
  );
}
