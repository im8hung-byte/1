import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LAYOUTS, money, quotePlan } from "@/lib/catalog";
import { useDesk, type Quote } from "@/lib/desk";

export const Route = createFileRoute("/desk/quotes")({ component: QuotesPage });

function QuotesPage() {
  const quotes = useDesk((state) => state.quotes);
  const acceptQuote = useDesk((state) => state.acceptQuote);
  const closeQuote = useDesk((state) => state.closeQuote);
  const [error, setError] = useState("");

  function accept(id: string) {
    setError(acceptQuote(id));
  }

  return (
    <div>
      {error ? <p className="mb-4 border border-brass bg-paper p-3 text-sm text-brass">{error}</p> : null}
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-sage">
            <tr className="border-b border-line">
              <th className="px-3 py-3 font-normal">Request</th>
              <th className="px-3 py-3 font-normal">Layout</th>
              <th className="px-3 py-3 font-normal">Modelled</th>
              <th className="px-3 py-3 font-normal">Status</th>
              <th className="px-3 py-3 font-normal" />
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <Row key={quote.id} quote={quote} onAccept={accept} onClose={closeQuote} />
            ))}
          </tbody>
        </table>
      </div>
      {quotes.length === 0 ? <p className="mt-4 text-sm text-sage">No requests yet.</p> : null}
    </div>
  );
}

function Row({
  quote,
  onAccept,
  onClose,
}: {
  quote: Quote;
  onAccept: (id: string) => void;
  onClose: (id: string) => void;
}) {
  const layout = LAYOUTS.find((item) => item.id === quote.layoutId);
  const plan = quotePlan(quote);
  return (
    <tr className="border-b border-line align-top">
      <td className="px-3 py-3">
        <p className="text-pine">{quote.name}</p>
        <p className="text-sage">
          <Link to="/desk/quote/$id" params={{ id: quote.id }} className="underline">
            {quote.id}
          </Link>
          {" · "}
          {quote.parish}
        </p>
      </td>
      <td className="px-3 py-3">
        {quote.layoutId === "pieces" ? `${plan?.panels ?? 0} cassettes, no house plan` : `${quote.copies} × ${layout?.name ?? quote.layoutId}`}
        <br />
        <span className="text-sage">{plan?.panels ?? 0} Neueklasse cassettes</span>
      </td>
      <td className="px-3 py-3">{plan ? money(plan.price) : "—"}</td>
      <td className="px-3 py-3 capitalize">{quote.status}</td>
      <td className="px-3 py-3 text-right">
        {quote.status === "open" || quote.status === "conditional" ? (
          <div className="flex justify-end gap-2">
            <button type="button" className="bg-pine px-3 py-2 text-cream" onClick={() => onAccept(quote.id)}>
              {quote.status === "conditional" ? "Clear condition" : "Accept"}
            </button>
            {quote.status === "open" ? (
              <button type="button" className="border border-line px-3 py-2" onClick={() => onClose(quote.id)}>
                Close
              </button>
            ) : null}
          </div>
        ) : null}
      </td>
    </tr>
  );
}
