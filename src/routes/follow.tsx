import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Shell, controlClass } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";
import { LAYOUTS, PANEL_NAMES, benchDays, money, quotePlan, type PanelCode } from "@/lib/catalog";
import { floorOf, useDesk, type Quote } from "@/lib/desk";

type Search = { id?: string };

export const Route = createFileRoute("/follow")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    id: typeof search.id === "string" ? search.id : undefined,
  }),
  component: FollowPage,
});

const STEPS = ["Received", "Reserved", "Books settled", "On the bench", "Assembled", "Released"] as const;

function place(quote: Quote) {
  const floor = floorOf(quote);
  if (quote.status === "closed") return -1;
  if (quote.status === "dispatched") return 5;
  if (quote.status === "settled") return floor === "assembled" ? 4 : floor === "cutting" ? 3 : 2;
  if (quote.status === "accepted" || quote.status === "conditional") return floor === "assembled" ? 4 : floor === "cutting" ? 3 : 1;
  return 0;
}

function FollowPage() {
  const search = Route.useSearch();
  const quotes = useDesk((state) => state.quotes);
  const [typed, setTyped] = useState(search.id ?? "");
  const [look, setLook] = useState(search.id ?? "");
  const quote = quotes.find((item) => item.id.toLowerCase() === look.trim().toLowerCase());
  const layout = quote ? LAYOUTS.find((item) => item.id === quote.layoutId) : undefined;
  const plan = quote ? quotePlan(quote) : null;
  const at = quote ? place(quote) : -1;
  const days = plan ? benchDays(plan.byCode).days : 0;
  const codes = (plan ? (Object.keys(plan.byCode) as PanelCode[]) : []).filter((code) => (plan?.byCode[code] ?? 0) > 0);

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">FOLLOW</p>
        <h1 className="mt-2 display text-pine">Your order.</h1>
        <p className="mt-4 max-w-xl text-sage">The record on this desk. It is not a card payment. The shop days start after the books are settled.</p>
        <form
          className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            setLook(typed);
          }}
        >
          <Field label="Request number">
            <input className={controlClass} value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Q-…" />
          </Field>
          <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream sm:mb-0">
            Look up
          </button>
        </form>
        {look && !quote ? <p className="mt-8 text-sm text-sage">No request {look} on this desk.</p> : null}
        {quote ? (
          <div className="mt-8 max-w-xl border border-line bg-paper p-6">
            <p className="text-xs tracking-[0.16em] text-sage">{quote.id}</p>
            <h2 className="mt-2 text-3xl text-pine">{quote.name}</h2>
            <p className="mt-2 text-sage">
              {quote.parish}
              {quote.layoutId === "pieces" ? " · cassettes, no house plan" : layout ? ` · ${quote.copies} × ${layout.name}` : ""}
            </p>
            {layout && quote.layoutId !== "pieces" ? <HouseVolume plan={displayHouse(layout.id, quote.shellFloor === "ply" ? "ply" : "slab")} /> : null}
            <p className="mt-6 font-serif text-5xl text-pine">{plan ? money(plan.price) : "—"}</p>
            {typeof quote.asked === "number" ? <p className="mt-2 text-sm text-sage">Held at scale {quote.scale ?? 100}. A later move of the scale does not change this request.</p> : null}
            <p className="mt-2 text-sm text-sage">
              {plan ? `${plan.panels} cassettes` : ""}
              {days ? ` · about ${days} shop day${days === 1 ? "" : "s"} after the books are settled` : ""}
            </p>
            {quote.status === "conditional" ? (
              <p className="mt-4 text-sm text-pine">One cassette is short. The order is approved. It proceeds when the books are settled.</p>
            ) : null}
            {quote.status === "recalled" ? (
              <p className="mt-6 text-pine">The cassettes are back in inventory.</p>
            ) : at < 0 ? (
              <p className="mt-6 text-pine">Closed. Nothing was reserved.</p>
            ) : (
              <ol className="mt-6 grid gap-2">
                {STEPS.map((label, index) => (
                  <li key={label} className={`flex items-center gap-3 text-sm ${index === at ? "text-pine" : index < at ? "text-sage" : "text-sage/50"}`}>
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${index === at ? "bg-pine text-cream" : index < at ? "bg-pine/15 text-pine" : "border border-line"}`}>
                      {index < at ? "✓" : index + 1}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>
            )}
            {codes.length ? (
              <ul className="mt-6 space-y-1 text-sm text-sage">
                {codes.map((code) => (
                  <li key={code}>
                    {plan?.byCode[code]} × {PANEL_NAMES[code]}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </Shell>
  );
}
