import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LAYOUTS, quotePlan } from "@/lib/catalog";
import { floorOf, readyToLeave, useDesk, type TicketStatus } from "@/lib/desk";

export const Route = createFileRoute("/desk/production")({ component: FloorPage });

const COLUMNS: TicketStatus[] = ["queued", "held", "cut", "assembled"];

function FloorPage() {
  const quotes = useDesk((state) => state.quotes);
  const tickets = useDesk((state) => state.tickets ?? []);
  const production = useDesk((state) => state.switches.production);
  const advanceFloor = useDesk((state) => state.advanceFloor);
  const dispatchQuote = useDesk((state) => state.dispatchQuote);
  const [error, setError] = useState("");
  const live = quotes.filter((item) => item.status === "accepted" || item.status === "conditional" || item.status === "dispatched");
  const ticketed = new Set(tickets.map((item) => item.quoteId));

  return (
    <div>
      {!production ? (
        <p className="mb-4 border border-line bg-paper p-3 text-sm">The floor is switched off. Accepted orders stay listed.</p>
      ) : null}
      {error ? <p className="mb-4 text-sm text-brass">{error}</p> : null}
      <div className="grid gap-3 md:grid-cols-4">
        {COLUMNS.map((status) => {
          const rows = tickets.filter((item) => item.status === status && quotes.some((quote) => quote.id === item.quoteId && (quote.status === "accepted" || quote.status === "display")));
          const qty = rows.reduce((sum, item) => sum + item.qty, 0);
          return (
            <section key={status} className="border border-line bg-paper p-4">
              <h2 className="capitalize text-pine">{status}</h2>
              <p className="mt-1 font-serif text-3xl text-pine">{qty}</p>
              <ul className="mt-3 grid gap-1 text-sm text-sage">
                {rows.map((item) => (
                  <li key={item.id}>
                    {item.code} {item.qty} · {item.quoteId}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <ul className="mt-6 grid gap-3">
        {live
          .filter((quote) => !ticketed.has(quote.id))
          .map((quote) => {
            const layout = LAYOUTS.find((item) => item.id === quote.layoutId);
            const plan = quotePlan(quote);
            const stage = floorOf(quote);
            return (
              <li key={quote.id} className="flex flex-wrap items-center justify-between gap-4 border border-line bg-paper p-4">
                <div>
                  <p className="text-pine">
                    {quote.layoutId === "pieces" ? `${plan?.panels ?? 0} cassettes, no house plan` : `${quote.copies} × ${layout?.name}`} · {quote.name}
                  </p>
                  <p className="text-sm text-sage">
                    {quote.id} · {plan?.panels ?? 0} Neueklasse cassettes · {quote.status === "accepted" ? stage : quote.status}
                  </p>
                </div>
                {quote.status === "accepted" && stage !== "assembled" ? (
                  <button type="button" className="bg-pine px-3 py-2 text-sm text-cream" onClick={() => setError(advanceFloor(quote.id))}>
                    {stage === "queued" ? "Start cutting" : "Mark assembled"}
                  </button>
                ) : null}
                {quote.status === "accepted" && stage === "assembled" && quote.funded ? (
                  <button type="button" className="bg-pine px-3 py-2 text-sm text-cream" onClick={() => setError(dispatchQuote(quote.id))}>
                    Dispatch
                  </button>
                ) : null}
                {quote.status === "accepted" && stage === "assembled" && !quote.funded ? (
                  <p className="text-sm text-sage">Held. The books are still open.</p>
                ) : null}
              </li>
            );
          })}
      </ul>
      {live.some((quote) => ticketed.has(quote.id) && readyToLeave(tickets, quote.id)) ? (
        <p className="mt-4 text-sm text-sage">A finished house stays until the enterprise dispatches it. The books have to be settled first.</p>
      ) : null}
    </div>
  );
}
