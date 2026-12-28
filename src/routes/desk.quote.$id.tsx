import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LAYOUTS, PANEL_NAMES, PANEL_RATES, money, quotePlan, type PanelCode } from "@/lib/catalog";
import { cashIn, daysOut, floorOf, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/quote/$id")({ component: QuotePage });

function QuotePage() {
  const { id } = Route.useParams();
  const quote = useDesk((state) => state.quotes.find((item) => item.id === id));
  const acceptQuote = useDesk((state) => state.acceptQuote);
  const callBack = useDesk((state) => state.callBack);
  const closeQuote = useDesk((state) => state.closeQuote);
  const settleQuote = useDesk((state) => state.settleQuote);
  const dispatchQuote = useDesk((state) => state.dispatchQuote);
  const markStock = useDesk((state) => state.markStock);
  const takeDeposit = useDesk((state) => state.takeDeposit);
  const allTickets = useDesk((state) => state.tickets);
  const quotes = useDesk((state) => state.quotes);
  const paid = useDesk((state) => cashIn(state.cash, id));
  const tickets = (allTickets ?? []).filter((item) => item.quoteId === id);
  const [error, setError] = useState("");
  const [deposit, setDeposit] = useState(0);
  const [service, setService] = useState("");
  const noteService = useDesk((state) => state.noteService);

  if (!quote) {
    return (
      <div>
        <h2 className="text-3xl text-pine">Not on this desk.</h2>
        <p className="mt-3 text-sm text-sage">Request {id} is not in this browser.</p>
        <Link to="/desk/quotes" className="mt-4 inline-block text-sm text-pine">
          Back to quotes
        </Link>
      </div>
    );
  }

  const layout = LAYOUTS.find((item) => item.id === quote.layoutId);
  const plan = quotePlan(quote);
  const codes = plan ? (Object.keys(plan.byCode) as PanelCode[]) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div>
        <p className="text-xs tracking-[0.16em] text-sage">{quote.id}</p>
        <h2 className="mt-1 display text-pine">{quote.name}</h2>
        <p className="mt-2 text-sage">
          {quote.parish}
          {quote.layoutId === "pieces" ? " · cassettes, no house plan" : layout ? ` · ${quote.copies} × ${layout.name}` : ""}
          {" · "}
          {quote.status}
          {quote.status === "accepted" ? ` · ${floorOf(quote)} · ${daysOut(quotes, allTickets, quote.id)} shop days` : ""}
        </p>
        {error ? <p className="mt-4 border border-brass bg-paper p-3 text-sm text-brass">{error}</p> : null}
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-sage">Slope</dt>
            <dd className="text-pine capitalize">{quote.slope ?? "Not given"}</dd>
          </div>
          <div>
            <dt className="text-sage">Facing</dt>
            <dd className="text-pine">{quote.facing || "Not given"}</dd>
          </div>
          <div>
            <dt className="text-sage">Access</dt>
            <dd className="text-pine capitalize">{quote.access ?? "Not given"}</dd>
          </div>
        </dl>
        {quote.note ? <p className="mt-4 text-sm text-sage">{quote.note}</p> : null}
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); setError(noteService(quote.id, service)); setService(""); }}>
          <input value={service} onChange={(event) => setService(event.target.value)} placeholder="Service note" className="min-w-48 flex-1 border border-line bg-paper px-3 py-2 text-sm" />
          <button type="submit" className="border border-line px-3 py-2 text-sm text-pine">Add service note</button>
        </form>
        {plan ? (
          <div className="mt-8 overflow-x-auto border border-line bg-paper">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-sage">
                <tr className="border-b border-line">
                  <th className="px-3 py-3 font-normal">Code</th>
                  <th className="px-3 py-3 font-normal">Qty</th>
                  <th className="px-3 py-3 font-normal">Amount</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((code) => (
                  <tr key={code} className="border-b border-line">
                    <td className="px-3 py-2">
                      {code} · {PANEL_NAMES[code]}
                    </td>
                    <td className="px-3 py-2">{plan.byCode[code]}</td>
                    <td className="px-3 py-2">{money(plan.byCode[code] * PANEL_RATES[code])}</td>
                  </tr>
                ))}
                {plan.tubes > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">Greenwood 3×3 tube, 10 gauge, 20 ft</td>
                    <td className="px-3 py-2">{plan.tubes}</td>
                    <td className="px-3 py-2">{plan.tubeAmount > 0 ? money(plan.tubeAmount) : "No published price"}</td>
                  </tr>
                ) : null}
                {plan.gutters > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">Greenwood PVC gutter, 6 in × 13 ft</td>
                    <td className="px-3 py-2">{plan.gutters}</td>
                    <td className="px-3 py-2">{money(plan.gutterAmount)}</td>
                  </tr>
                ) : null}
                {plan.joints > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC gutter joint bracket, 6 in</td>
                    <td className="px-3 py-2">{plan.joints}</td>
                    <td className="px-3 py-2">{money(plan.jointAmount)}</td>
                  </tr>
                ) : null}
                {plan.ends > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC gutter stop end, 6 in</td>
                    <td className="px-3 py-2">{plan.ends}</td>
                    <td className="px-3 py-2">{money(plan.endAmount)}</td>
                  </tr>
                ) : null}
                {plan.outlets > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC gutter running outlet, 6 in, on the back</td>
                    <td className="px-3 py-2">{plan.outlets}</td>
                    <td className="px-3 py-2">{money(plan.outletAmount)}</td>
                  </tr>
                ) : null}
                {plan.supports > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC gutter support, 6 in, at 1 m</td>
                    <td className="px-3 py-2">{plan.supports}</td>
                    <td className="px-3 py-2">{money(plan.supportAmount)}</td>
                  </tr>
                ) : null}
                {plan.pipes > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC downpipe, 3 in × 13 in</td>
                    <td className="px-3 py-2">{plan.pipes}</td>
                    <td className="px-3 py-2">{money(plan.pipeAmount)}</td>
                  </tr>
                ) : null}
                {plan.connectors > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC downpipe connector, 3 in</td>
                    <td className="px-3 py-2">{plan.connectors}</td>
                    <td className="px-3 py-2">{money(plan.connectorAmount)}</td>
                  </tr>
                ) : null}
                {plan.clips > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC downpipe clip, 3 in, at 1.8 m</td>
                    <td className="px-3 py-2">{plan.clips}</td>
                    <td className="px-3 py-2">{money(plan.clipAmount)}</td>
                  </tr>
                ) : null}
                {plan.bends > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC pipe bend, 92°</td>
                    <td className="px-3 py-2">{plan.bends}</td>
                    <td className="px-3 py-2">{money(plan.bendAmount)}</td>
                  </tr>
                ) : null}
                {plan.shoes > 0 ? (
                  <tr className="border-b border-line">
                    <td className="px-3 py-2">PVC shoe, 3 in, at the ground</td>
                    <td className="px-3 py-2">{plan.shoes}</td>
                    <td className="px-3 py-2">{money(plan.shoeAmount)}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        ) : null}
        {tickets.length ? (
          <ul className="mt-6 grid gap-2 text-sm">
            {tickets.map((ticket) => (
              <li key={ticket.id} className="flex justify-between border-b border-line py-2">
                <span>
                  {ticket.code} · {ticket.qty}
                </span>
                <span className="capitalize text-sage">{ticket.status}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {plan && (quote.status === "accepted" || quote.status === "dispatched") ? (
          <form
            className="mt-6 flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setError(takeDeposit(quote.id, deposit));
            }}
          >
            <label className="text-sm text-sage">
              Deposit
              <input
                className="mt-1 block w-40 border border-line bg-paper px-3 py-3 text-ink"
                type="number"
                min={1}
                value={deposit || ""}
                onChange={(event) => setDeposit(Number(event.target.value))}
              />
            </label>
            <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">
              Take deposit
            </button>
            <p className="text-sm text-sage">
              In {money(paid)} · balance {money(plan.price - paid)}
            </p>
          </form>
        ) : null}
      </div>
      <aside className="h-fit border border-line bg-paper p-5">
        <p className="text-sm text-sage">Modelled</p>
        <p className="mt-1 font-serif text-3xl text-pine">{plan ? money(plan.price) : "—"}</p>
        <p className="mt-2 text-sm text-sage">{typeof quote.asked === "number" ? `Held at scale ${quote.scale ?? 100}. A later move of the scale does not change this request.` : "This request has no held price, so it follows the scale."}</p>
        <p className="mt-2 text-sm text-sage">{plan ? `${plan.panels} Neueklasse cassettes · contribution ${money(plan.contribution)}` : ""}</p>
        <div className="mt-5 flex flex-col gap-2">
          {quote.status === "open" ? (
            <>
              <button type="button" className="bg-pine px-3 py-3 text-sm text-cream" onClick={() => setError(acceptQuote(quote.id))}>
                Accept and reserve
              </button>
              <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => { closeQuote(quote.id); setError(""); }}>
                Close
              </button>
            </>
          ) : null}
          {quote.status === "conditional" ? (
            <>
              <button type="button" className="bg-pine px-3 py-3 text-sm text-cream" onClick={() => setError(acceptQuote(quote.id))}>
                Clear the condition
              </button>
            </>
          ) : null}
          {(quote.status === "accepted" || quote.status === "conditional") ? (
            <>
              {quote.funded ? (
                <p className="text-sm text-sage">The books are settled. The house has not left.</p>
              ) : (
                <button type="button" className="bg-pine px-3 py-3 text-sm text-cream" onClick={() => setError(settleQuote(quote.id))}>
                  Settle the books
                </button>
              )}
              {quote.status === "conditional" ? (
                <p className="text-sm text-sage">One code is short. The order is approved. It is made after the books are settled.</p>
              ) : !quote.stock ? (
                <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => setError(markStock(quote.id))}>
                  This is stock
                </button>
              ) : (
                <p className="text-sm text-sage">Stock. It will not be made again.</p>
              )}
              {quote.funded ? (
                <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => setError(dispatchQuote(quote.id))}>
                  Dispatch
                </button>
              ) : null}
              <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => setError(callBack(quote.id))}>
                Back to inventory
              </button>
            </>
          ) : null}
          {quote.status === "dispatched" ? (
            <>
              <Link to="/desk/accounts" className="bg-pine px-3 py-3 text-center text-sm text-cream">
                Settle in accounts
              </Link>
              <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => setError(callBack(quote.id))}>
                Back to inventory
              </button>
            </>
          ) : null}
          {quote.status === "recalled" ? (
            <p className="text-sm text-sage">The cassettes are back in inventory.</p>
          ) : null}
          {quote.status === "display" ? (
            <>
              <p className="text-sm text-sage">The reward programme is off.</p>
              <button type="button" className="border border-line px-3 py-3 text-sm" onClick={() => setError(callBack(quote.id))}>
                Back to inventory
              </button>
            </>
          ) : null}
          <Link to="/follow" search={{ id: quote.id }} className="px-3 py-2 text-center text-sm text-pine">
            Public follow link
          </Link>
        </div>
      </aside>
    </div>
  );
}
