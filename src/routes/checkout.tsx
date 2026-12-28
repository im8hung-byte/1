import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

export const Route = createFileRoute("/checkout")({ component: CheckoutPage });

function CheckoutPage() {
  const switches = useDesk((state) => state.switches);
  const records = useDesk((state) => state.records ?? {});
  const payments = useDesk((state) => state.payments ?? []);
  const recordPayment = useDesk((state) => state.recordPayment);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const paymentsOn = ruleOn(switches, "payments");
  const merchantOn = ruleOn(switches, "merchant");
  const merchantFile = records.merchant;

  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-16">
        <p className="text-xs tracking-[0.22em] text-sage">CHECKOUT</p>
        <h1 className="mt-2 display text-pine">{paymentsOn ? "Record a payment." : "Payments are switched off."}</h1>
        <p className="mt-4 text-sage">
          {paymentsOn
            ? "This writes an instruction on the book. It does not charge a card and it does not talk to a bank."
            : "Payments are off. The founder can turn them on, with or without a file, and turn them off again. No card number is accepted."}
        </p>
        <button type="button" disabled className="mt-6 w-full cursor-not-allowed border border-line px-4 py-3 text-sm text-sage">
          Pay by card is off
        </button>
        <p className="mt-3 text-sm text-sage">
          Merchant rule is {merchantOn ? "on" : "off"}. {merchantFile ? `File stored: ${merchantFile.name}.` : "No merchant file stored."}
        </p>
        {paymentsOn ? (
          <form
            className="mt-8 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setMessage(recordPayment(Number(amount), reference, note) || "Instruction recorded.");
            }}
          >
            <label className="text-sm text-sage">Amount, JMD<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" className="mt-1 w-full border border-line bg-paper px-3 py-3" /></label>
            <label className="text-sm text-sage">Reference<input value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1 w-full border border-line bg-paper px-3 py-3" /></label>
            <label className="text-sm text-sage">Note<input value={note} onChange={(event) => setNote(event.target.value)} className="mt-1 w-full border border-line bg-paper px-3 py-3" /></label>
            <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">Record the instruction</button>
          </form>
        ) : null}
        {message ? <p className="mt-4 text-sm text-pine">{message}</p> : null}
        <ul className="mt-6 grid gap-2 text-sm">
          {payments.map((row) => (
            <li key={row.id} className="border-b border-line py-2">{row.reference} · J${row.amount.toLocaleString("en-US")} · {row.note}</li>
          ))}
        </ul>
        <Link to="/office" className="mt-8 inline-block text-sm text-pine">Return to the office</Link>
      </div>
    </Shell>
  );
}
