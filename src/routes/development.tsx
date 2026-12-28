import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { money, sellPrice } from "@/lib/catalog";
import { LABOUR_NOTE } from "@/lib/labour";
import { timberPerPanel } from "@/lib/supplies";
import { SOLID_COST } from "@/lib/works";

export const Route = createFileRoute("/development")({ component: Page });

const ASKS = [
  ["Gore Developments", "Explore a repeatable wall schedule with an estimating team. Ask for the installed cost, crew hours and defects on one comparable wall."],
  ["Housing Agency of Jamaica", "Identify the route for technical evaluation and the evidence required before supplier consideration."],
  ["National Housing Trust", "Monitor procurement notices for a scope match. Record eligibility and deadlines before committing bid resources."],
] as const;

const TIMBER = Math.round(timberPerPanel());
const OTHER = Math.round((SOLID_COST - TIMBER) * 100) / 100;

function covers(cost: number, margin = 15, floor = 0) {
  if (![cost, margin, floor].every(Number.isSafeInteger) || cost < 0 || floor < 0 || margin < 0 || margin > 80) return null;
  let price = Math.max(floor, Math.ceil((10_000 * cost) / (9750 - 100 * margin)));
  for (; (price - cost - Math.ceil(price / 40)) * 100 < price * margin; ) price += 1;
  return price;
}

function Page() {
  const [fields, setFields] = useState({
    parts: String(OTHER),
    timber: String(TIMBER),
    fixed: "0",
    delivery: "12000",
    reserve: "0",
    extra: "0",
    funds: "0",
  });
  const rows = useMemo(() => {
    const num = (key: keyof typeof fields) => {
      const value = Number(fields[key]);
      return Number.isSafeInteger(value) && value >= 0 ? value : null;
    };
    const parts = num("parts");
    const timber = num("timber");
    const fixed = num("fixed");
    const delivery = num("delivery");
    const reserve = num("reserve");
    const extra = num("extra");
    const funds = num("funds");
    if ([parts, timber, fixed, delivery, reserve, extra, funds].some((item) => item === null)) return null;
    const site = sellPrice("SO");
    return [10, 50, 100].map((count) => {
      const cost = count * ((parts ?? 0) + (timber ?? 0) + (fixed ?? 0)) + (delivery ?? 0) + (reserve ?? 0) + (extra ?? 0);
      const lot = site * count;
      const minLot = covers(cost, 15);
      const min = minLot === null ? null : Math.ceil(minLot / count);
      return {
        count,
        cost,
        margin: (100 * (lot - cost - Math.ceil(lot / 40))) / lot,
        min,
        gap: min === null ? null : Math.max(0, cost + Math.ceil((count * min) / 40) - (funds ?? 0)),
        short: min !== null && min > site,
      };
    });
  }, [fields]);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">BUSINESS DEVELOPMENT　 /　 PRIVATE</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Screen the economics. Send nothing.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Solid lower Neueklasse cassettes only. Other materials plus the timber pack is the counted solid, {money(SOLID_COST)}. The timber is two Graham’s 2×4×16 sticks at {money(timberPerPanel())}. It is not added a second time. The old J$17,731 is not used. Overhead per piece starts at zero. The old J$9,656 is not a counted cost. The reserve starts at zero. The old J$1,161 is not in the bill. Carry is J$12,000 a lot, an allowance, not a carrier quote. {LABOUR_NOTE} The page did not say if 15% GCT is already inside the stick price, so it is not added again here. GCT is the tax switch. 16.5% and 25% are not timber rates. SCT on this wood is zero.
        </p>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {(
            [
              ["parts", "Other materials per cassette"],
              ["timber", "Timber per cassette, two Graham’s 2×4×16"],
              ["fixed", "Overhead per cassette"],
              ["delivery", "Carry per lot"],
              ["reserve", "Reserve per lot"],
              ["extra", "Other lot cost"],
              ["funds", "Cash on hand"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="text-sm text-sage">
              {label}
              <input
                value={fields[key]}
                onChange={(event) => setFields((current) => ({ ...current, [key]: event.target.value }))}
                inputMode="numeric"
                className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink"
              />
            </label>
          ))}
        </div>
        {rows ? (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-sage">
                <tr>
                  {["Cassettes", "Lot cost", "At the site price", "Price check", "Min. per cassette", "Cash gap"].map((head) => (
                    <th key={head} className="py-2 font-normal">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.count}>
                    <td className="border-t border-line py-2">{row.count}</td>
                    <td className="border-t border-line py-2">{money(row.cost)}</td>
                    <td className="border-t border-line py-2">{row.margin.toFixed(2)}%</td>
                    <td className="border-t border-line py-2">{row.short ? `Hold · add ${money((row.min ?? 0) - sellPrice("SO"))}` : "Meets the site price"}</td>
                    <td className="border-t border-line py-2">{row.min === null ? "—" : money(row.min)}</td>
                    <td className="border-t border-line py-2">{row.gap === null ? "—" : money(row.gap)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-6 text-sm text-sage">Check whole-dollar inputs.</p>
        )}
        <p className="mt-8 text-sm text-sage">Builder introduction, unsent. Could we compare one recurring wall with a trial of ten Neueklasse cassettes? We would measure crew time, delivered cost, fit and rework against the same scope. No message is sent from this page.</p>
        <ul className="mt-6 grid gap-3">
          {ASKS.map(([name, note]) => (
            <li key={name} className="border border-line bg-paper p-4">
              <h2 className="text-2xl text-pine">{name}</h2>
              <p className="mt-2 text-sm text-sage">{note} Public research only. No buyer interest is assumed.</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-sage">The printable book is the one on the library page. Older briefs are not an offer.</p>
      </div>
    </Shell>
  );
}
