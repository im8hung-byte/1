import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/zone")({ component: Page });

const LINES = [
  "Rent, utilities and operations",
  "Freight and storage",
  "Net import charges on materials",
  "Domestic clearance and duties",
  "Compliance and administration",
  "Income tax payable",
  "Annualised setup costs",
];

function money(cents: number) {
  return `J$${(cents / 100).toLocaleString("en-JM", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function Page() {
  const [capital, setCapital] = useState(["", ""]);
  const [grid, setGrid] = useState<string[][]>(() => [LINES.map(() => ""), LINES.map(() => "")]);
  const result = useMemo(() => {
    const cents = (value: string) => {
      if (value.trim() === "") return null;
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) return null;
      const rounded = Math.round(n * 100);
      return Number.isSafeInteger(rounded) ? rounded : null;
    };
    const caps = capital.map(cents);
    const costs = grid.map((column) => column.map(cents));
    const screen = caps[0] === null || caps[1] === null
      ? "Enter both amounts to screen the capital requirements."
      : caps[0] >= 2_500_000 && caps[1] > 5_000_000
        ? "Both financial thresholds met. Eligibility still requires review."
        : "At least one standard threshold is unmet.";
    const total = (column: (number | null)[]) => {
      let sum = 0;
      for (const value of column) {
        if (value === null) return null;
        sum += value;
      }
      return sum;
    };
    const workshop = total(costs[0]);
    const zone = total(costs[1]);
    const compare = workshop === null || zone === null
      ? "Complete both columns to compare costs."
      : `Workshop ${money(workshop)} · Zone ${money(zone)} · ${workshop === zone ? "Equal annual costs." : `${zone < workshop ? "Zone" : "Workshop"} saves ${money(Math.abs(zone - workshop))} a year in this scenario.`}`;
    return { screen, compare };
  }, [capital, grid]);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">FACTORY STRATEGY　 /　 JAMAICA</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Where should we make the first Neueklasse cassette?</h1>
        <p className="mt-4 max-w-2xl text-sage">Price the same production run at an ordinary workshop and at an existing Special Economic Zone. Start with a domestic workshop as the baseline. No SEZ approval is on record. Amounts are Jamaican dollars.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {["Ordinary workshop", "Zone occupant"].map((label, column) => (
            <label key={label} className="border border-line bg-paper p-4 text-sm text-sage">
              {label} capital
              <input value={capital[column]} onChange={(event) => setCapital((current) => current.map((value, index) => index === column ? event.target.value : value))} inputMode="decimal" className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" />
            </label>
          ))}
        </div>
        <p className="mt-4 text-sm text-pine">{result.screen}</p>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {["Ordinary workshop", "Zone occupant"].map((label, column) => (
            <article key={label} className="border border-line bg-paper p-4">
              <h2 className="text-2xl text-pine">{label}</h2>
              <div className="mt-3 grid gap-3">
                {LINES.map((line, row) => (
                  <label key={line} className="text-sm text-sage">
                    {line}
                    <input value={grid[column][row]} onChange={(event) => setGrid((current) => current.map((col, index) => index === column ? col.map((value, i) => i === row ? event.target.value : value) : col))} inputMode="decimal" className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" />
                  </label>
                ))}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-pine">{result.compare}</p>
      </div>
    </Shell>
  );
}
