import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

export const Route = createFileRoute("/partner")({ component: Page });

type Batch = { name: string; units: number; at: string };

function Page() {
  const on = ruleOn(useDesk((state) => state.switches), "partner");
  const [rows, setRows] = useState<Batch[]>([]);
  const [name, setName] = useState("");
  const [units, setUnits] = useState("1");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jh.partner.1") || "[]") as Batch[];
      if (Array.isArray(saved)) setRows(saved);
    } catch { localStorage.removeItem("jh.partner.1"); }
  }, []);
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PARTNER</p>
        <h1 className="mt-2 display text-pine">{on ? "A partner run is permitted." : "Partner run is switched off."}</h1>
        <p className="mt-4 text-sage">The switch permits the batch. A licence file stored on the rule is not the permission. Batches typed here stay in this browser.</p>
        {on ? (
          <form className="mt-6 grid gap-3 border border-line bg-paper p-4" onSubmit={(event) => {
            event.preventDefault();
            const next = [{ name: name.trim() || "Partner batch", units: Math.max(1, Math.floor(Number(units) || 1)), at: new Date().toISOString() }, ...rows].slice(0, 20);
            setRows(next);
            localStorage.setItem("jh.partner.1", JSON.stringify(next));
            setName("");
          }}>
            <label className="text-sm text-sage">Batch name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full border border-line bg-cream px-3 py-2" /></label>
            <label className="text-sm text-sage">Units<input value={units} onChange={(event) => setUnits(event.target.value)} inputMode="numeric" className="mt-1 w-full border border-line bg-cream px-3 py-2" /></label>
            <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">Log the batch</button>
          </form>
        ) : (
          <Link to="/desk/switches" className="mt-6 inline-block text-sm text-pine">Turn the partner rule on</Link>
        )}
        <ul className="mt-6 grid gap-2 text-sm">
          {rows.map((row) => <li key={row.at} className="border-b border-line py-2">{row.name} · {row.units} units</li>)}
        </ul>
      </div>
    </Shell>
  );
}
