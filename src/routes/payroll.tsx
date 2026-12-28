import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { EDITION } from "@/lib/edition";
import { annualPay, STATUTE } from "@/lib/payroll";
import { money } from "@/lib/supplies";

export const Route = createFileRoute("/payroll")({ component: Page });

function Page() {
  const [gross, setGross] = useState("2400000");
  const row = useMemo(() => annualPay(Number(gross) || 0), [gross]);
  const lines = [
    ["NIS, employee 3% up to the ceiling", row.nisEmployee],
    ["NIS, employer 3%", row.nisEmployer],
    ["NHT, employee 2%", row.nhtEmployee],
    ["NHT, employer 3%", row.nhtEmployer],
    ["Education tax, employee 2.25% after NIS", row.eduEmployee],
    ["Education tax, employer 3.5% after NIS", row.eduEmployer],
    ["HEART, employer 3% if the monthly bill clears the threshold", row.heart],
    ["PAYE", row.paye],
  ] as const;
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">STATUTORY TABLE · NOT A PAY RUN</p>
        <h1 className="display mt-3 text-pine">What a wage costs before anyone is hired.</h1>
        <p className="mt-4 text-sage">
          NIS ceiling {money(STATUTE.nisCeiling)} a year. PAYE allowance {money(STATUTE.payeAllowance)} from {STATUTE.allowanceFrom} to {STATUTE.allowanceUntil}, then 25% to {money(STATUTE.payeTop)} and 30% above that. HEART applies when the employer’s monthly wage bill exceeds {money(STATUTE.heartMonthlyBill)}. No pension is assumed. This does not pay anyone.
        </p>
        <label className="mt-8 block text-sm text-sage">
          Annual gross, JMD
          <input value={gross} onChange={(event) => setGross(event.target.value)} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-3 text-ink" />
        </label>
        <ul className="mt-6 divide-y divide-line text-sm">
          {lines.map(([label, value]) => (
            <li key={label} className="flex justify-between gap-4 py-3"><span>{label}</span><span>{money(Math.round(value))}</span></li>
          ))}
          <li className="flex justify-between gap-4 py-3 text-pine"><span>Take-home</span><span>{money(Math.round(row.takeHome))}</span></li>
          <li className="flex justify-between gap-4 py-3 text-pine"><span>Cost to the shop</span><span>{money(Math.round(row.cost))}</span></li>
        </ul>
        <p className="mt-6 text-sm text-sage">Checked on {EDITION.label} against the published 2026 table. On J$2,400,000 the lines are NIS J$72,000, NHT J$48,000, education tax J$52,380, PAYE J$106,410, take-home J$2,121,210.</p>
      </div>
    </Shell>
  );
}
