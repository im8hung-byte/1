import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { money, quotePlan } from "@/lib/catalog";
import { cashIn, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/accounts")({ component: AccountsPage });

function AccountsPage() {
  const quotes = useDesk((state) => state.quotes);
  const ledger = useDesk((state) => state.ledger);
  const cash = useDesk((state) => state.cash ?? []);
  const invoices = useDesk((state) => state.invoices ?? []);
  const finance = useDesk((state) => state.switches.finance);
  const settleQuote = useDesk((state) => state.settleQuote);
  const [error, setError] = useState("");
  const waiting = quotes.filter((item) => item.status === "accepted" && !item.funded);
  const booked = quotes.filter((item) => item.status === "accepted" || item.status === "dispatched" || item.status === "settled");
  const rows = booked.map((quote) => ({ quote, plan: quotePlan(quote) }));
  const posted = ledger.reduce(
    (sum, entry) => ({
      price: sum.price + entry.price,
      cost: sum.cost + entry.material + entry.labour,
      contribution: sum.contribution + entry.contribution,
    }),
    { price: 0, cost: 0, contribution: 0 },
  );

  if (!finance) {
    return <p className="border border-line bg-paper p-5 text-sm">Finance is switched off. Totals stay on the orders; they are not shown here.</p>;
  }

  return (
    <div>
      {error ? <p className="mb-4 border border-brass bg-paper p-3 text-sm text-brass">{error}</p> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Figure label="Settled" value={money(posted.price)} />
        <Figure label="Material + labour" value={money(posted.cost)} />
        <Figure label="Contribution" value={money(posted.contribution)} />
      </div>
      <p className="mt-3 text-sm text-sage">
        Only settled orders are on the ledger. Deposits and the balance sit in the cash lines. Labour is booked when a day is run. Figures are modelled.
      </p>
      <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
        <li className="border border-line bg-paper p-4">
          Still to collect {money(quotes.filter((item) => item.status === "accepted" || item.status === "dispatched").reduce((sum, quote) => sum + Math.max(0, (quotePlan(quote)?.price ?? 0) - cashIn(cash, quote.id)), 0))}
        </li>
        <li className="border border-line bg-paper p-4">
          Deposits {money(cash.filter((item) => item.kind === "deposit").reduce((sum, item) => sum + item.amount, 0))}
        </li>
        <li className="border border-line bg-paper p-4">
          Labour booked {money(cash.filter((item) => item.kind === "labour").reduce((sum, item) => sum + item.amount, 0))}
        </li>
        <li className="border border-line bg-paper p-4">
          Purchases paid {money(cash.filter((item) => item.kind === "purchase").reduce((sum, item) => sum + item.amount, 0))}
        </li>
      </ul>

      <h2 className="mt-8 text-2xl text-pine">Invoices</h2>
      <ul className="mt-3 grid gap-2">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="border border-line bg-paper p-4 text-sm">
            <p>
              {invoice.id} · {invoice.name}
            </p>
            <p className="mt-1 text-sage">
              Material {money(invoice.material)} · labour {money(invoice.labour)} · contribution {money(invoice.contribution)}
              {invoice.tax ? ` · tax ${money(invoice.tax)}` : ""} · total {money(invoice.total)}
            </p>
          </li>
        ))}
      </ul>
      {invoices.length === 0 ? <p className="mt-3 text-sm text-sage">An invoice is written when the founder settles, before the house is made.</p> : null}

      <h2 className="mt-8 text-2xl text-pine">Settle before it is made</h2>
      <ul className="mt-3 grid gap-2">
        {waiting.map((quote) => {
          const plan = quotePlan(quote);
          return (
            <li key={quote.id} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper p-4 text-sm">
              <span>
                {quote.id} · {quote.name}
                <span className="mt-1 block text-sage">{plan ? money(plan.contribution) + " contribution" : ""}</span>
              </span>
              <button type="button" className="bg-pine px-3 py-2 text-cream" onClick={() => setError(settleQuote(quote.id))}>
                Settle
              </button>
            </li>
          );
        })}
      </ul>
      {waiting.length === 0 ? <p className="mt-3 text-sm text-sage">No accepted order is waiting on the books.</p> : null}

      <h2 className="mt-8 text-2xl text-pine">Ledger</h2>
      <ul className="mt-3 grid gap-2">
        {ledger.map((entry) => (
          <li key={entry.id} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
            <span>
              {entry.id} · {entry.quoteId} · {entry.name}
            </span>
            <span className="text-pine">{money(entry.contribution)}</span>
          </li>
        ))}
      </ul>
      {ledger.length === 0 ? <p className="mt-3 text-sm text-sage">The ledger is empty. Dispatch an order, then settle it.</p> : null}

      <h2 className="mt-8 text-2xl text-pine">Still in the shop</h2>
      <ul className="mt-3 grid gap-2">
        {rows
          .filter(({ quote }) => quote.status !== "settled")
          .map(({ quote, plan }) => (
            <li key={quote.id} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
              <span>
                {quote.id} · {quote.name} · {quote.status}
              </span>
              <span className="text-sage">{plan ? money(plan.price) : "—"}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-sm text-sage">{label}</p>
      <p className="mt-1 font-serif text-2xl text-pine">{value}</p>
    </div>
  );
}
