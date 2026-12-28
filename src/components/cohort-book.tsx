import { useMemo, useState } from "react";
import { money } from "@/lib/catalog";
import { cohort } from "@/lib/nk/cohort.mjs";

type Row = {
  id: string;
  parish: string;
  units: number;
  quote: number;
  received: number;
  contribution: number;
  state: string;
};

const BOOK = cohort as { rows: Row[]; summary: Record<string, number> };

const TILES = [
  ["Customers", "customers"],
  ["Completed", "completed"],
  ["Declined", "declined"],
  ["Refunded", "refunded"],
  ["Payments", "payments"],
  ["Refunds", "refunds"],
  ["Fees", "fees"],
  ["Balance", "balance"],
] as const;

export function CohortBook() {
  const [state, setState] = useState("All");
  const states = useMemo(() => ["All", ...new Set(BOOK.rows.map((row) => row.state))], []);
  const rows = BOOK.rows.filter((row) => state === "All" || row.state === state);
  return (
    <section className="mt-12">
      <p className="text-xs tracking-[0.18em] text-sage">ONE HUNDRED PRACTICE ORDERS</p>
      <h2 className="mt-2 display text-pine">The recorded book.</h2>
      <p className="mt-3 max-w-2xl text-sage">
        These figures are the source cohort. They are a rehearsal, not receipts from a bank. The balance is what the file states after payments, refunds, fees and cost.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TILES.map(([label, key]) => (
          <div key={key} className="border border-line bg-paper p-4">
            <p className="text-sm text-sage">{label}</p>
            <p className="mt-1 font-serif text-2xl text-pine">{key === "customers" || key === "completed" || key === "declined" || key === "refunded" ? BOOK.summary[key].toLocaleString("en-US") : money(BOOK.summary[key])}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {states.map((name) => (
          <button key={name} type="button" onClick={() => setState(name)} className={`px-3 py-2 text-sm ${state === name ? "bg-pine text-cream" : "border border-line text-sage"}`}>{name}</button>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-sage">
            <tr>
              <th className="py-2 font-normal">Order</th>
              <th className="py-2 font-normal">Parish</th>
              <th className="py-2 font-normal">Units</th>
              <th className="py-2 font-normal">Quote</th>
              <th className="py-2 font-normal">Received</th>
              <th className="py-2 font-normal">Contribution</th>
              <th className="py-2 font-normal">State</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="border-t border-line py-2 text-pine">{row.id}</td>
                <td className="border-t border-line py-2">{row.parish}</td>
                <td className="border-t border-line py-2">{row.units}</td>
                <td className="border-t border-line py-2">{money(row.quote)}</td>
                <td className="border-t border-line py-2">{money(row.received)}</td>
                <td className="border-t border-line py-2">{money(row.contribution)}</td>
                <td className="border-t border-line py-2">{row.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
