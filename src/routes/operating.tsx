import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/operating")({ component: Page });

const SHEETS = [
  { key: "supply", label: "Supply", task: "Enter quotation references only. The lowest landed total is chosen later, on the register, after a dated return. This sheet does not store a price." },
  { key: "bank", label: "Bank", task: "One JMD payout. Short letter-prefixed references. Fees and refunds as totals. No card number and no customer data. Enter the bank deposit independently of this note." },
  { key: "close", label: "Journal", task: "Debit and credit totals only. They must match before the worksheet passes. Independent review is still required." },
] as const;

function Page() {
  const [sheet, setSheet] = useState<(typeof SHEETS)[number]["key"]>("supply");
  const [reference, setReference] = useState("");
  const [debit, setDebit] = useState("");
  const [credit, setCredit] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jh.operating.1") || "null") as { sheet?: typeof sheet; reference?: string; debit?: string; credit?: string } | null;
      if (!saved) return;
      if (saved.sheet === "supply" || saved.sheet === "bank" || saved.sheet === "close") setSheet(saved.sheet);
      setReference(saved.reference ?? "");
      setDebit(saved.debit ?? "");
      setCredit(saved.credit ?? "");
    } catch { localStorage.removeItem("jh.operating.1"); }
  }, []);
  useEffect(() => {
    localStorage.setItem("jh.operating.1", JSON.stringify({ sheet, reference, debit, credit }));
  }, [sheet, reference, debit, credit]);
  const active = SHEETS.find((item) => item.key === sheet) ?? SHEETS[0];
  const secret = /(?:\d[ -]*){13,}|password|card/i.test(reference);
  const deb = Number(debit);
  const cred = Number(credit);
  const balanced = Number.isSafeInteger(deb) && deb === cred && deb >= 0;

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">OPERATING REVIEW　 /　 PRIVATE</p>
        <h1 className="mt-2 display text-pine">Worksheets, not a live book.</h1>
        <div className="mt-6 flex flex-wrap gap-2">
          {SHEETS.map((item) => (
            <button key={item.key} type="button" onClick={() => setSheet(item.key)} className={`px-3 py-2 text-sm ${sheet === item.key ? "bg-pine text-cream" : "border border-line"}`}>{item.label}</button>
          ))}
        </div>
        <p className="mt-4 text-sage">{active.task}</p>
        <label className="mt-6 block text-sm text-sage">
          Reference
          <input value={reference} onChange={(event) => setReference(event.target.value)} maxLength={120} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink" />
        </label>
        {sheet === "close" ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-sage">Debit total<input value={debit} onChange={(event) => setDebit(event.target.value)} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-2" /></label>
            <label className="text-sm text-sage">Credit total<input value={credit} onChange={(event) => setCredit(event.target.value)} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-2" /></label>
          </div>
        ) : null}
        <p className="mt-4 text-sm text-pine">
          {secret ? "Refused. Do not enter a card number, a password, or a long digit string." : sheet === "close" ? (balanced && reference.trim() ? "Worksheet checks passed. Independent review still required." : "Awaiting matching totals and a reference.") : reference.trim() ? "Reference held on this page only. It is not a saved return." : "Awaiting a reference."}
        </p>
      </div>
    </Shell>
  );
}
