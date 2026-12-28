import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Shell } from "@/components/shell";
import { exposureBW } from "@/lib/nk/engine.mjs";
import { CohortBook } from "@/components/cohort-book";
import { money } from "@/lib/catalog";

export const Route = createFileRoute("/capital")({ component: CapitalPage });

type Case = {
  scenario: string;
  extra: number;
  openingRequired: number;
  waiting: number;
  uncollected: number;
  change: number;
};

function CapitalPage() {
  const cases = useMemo(
    () => exposureBW(["Standard", 5_000_000, 300, 350_000] as [string, number, number, number]) as Case[],
    [],
  );
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PURCHASING AND MARGIN</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Eight ways the same thirteen weeks can ask for cash.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Opening cash J$5,000,000. 300 hours. Weekly overhead J$350,000. These are the source planning shocks, not supplier quotations. Zero of the thirty-eight purchasing lines has a current price.
        </p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-sage">
              <tr>
                <th className="py-2 font-normal">Case</th>
                <th className="py-2 font-normal">Extra cash</th>
                <th className="py-2 font-normal">Opening needed</th>
                <th className="py-2 font-normal">Waiting</th>
                <th className="py-2 font-normal">Uncollected</th>
                <th className="py-2 font-normal">Cash change</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((row) => (
                <tr key={row.scenario}>
                  <td className="border-t border-line py-2 text-pine">{row.scenario}</td>
                  <td className="border-t border-line py-2">{money(row.extra)}</td>
                  <td className="border-t border-line py-2">{money(row.openingRequired)}</td>
                  <td className="border-t border-line py-2">{row.waiting}</td>
                  <td className="border-t border-line py-2">{money(row.uncollected)}</td>
                  <td className="border-t border-line py-2">{money(row.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/operations21" className="bg-pine px-4 py-3 text-sm text-cream">Open the 65-day factory</Link>
          <Link to="/desk/accounts" className="border border-line px-4 py-3 text-sm text-pine">Open accounts</Link>
        </div>
        <CohortBook />
      </div>
    </Shell>
  );
}
