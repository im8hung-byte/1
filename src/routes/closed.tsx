import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/closed")({ component: Page });

function Page() {
  const quotes = useDesk((state) => state.quotes.filter((quote) => quote.status === "closed" || quote.status === "settled" || quote.status === "recalled"));
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">CLOSED</p>
        <h1 className="mt-2 display text-pine">Orders that are finished or refused.</h1>
        <ul className="mt-6 grid gap-2 text-sm">
          {quotes.length ? quotes.map((quote) => <li key={quote.id}>{quote.id} · {quote.status}</li>) : <li className="text-sage">None.</li>}
        </ul>
      </div>
    </Shell>
  );
}
