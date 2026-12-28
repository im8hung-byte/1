import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { dayCapacity, money, quotePlan, sellPrice } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { CARRY, POWER, WAGES, YARD, monthExpenses, solidsToCover } from "@/lib/expenses";
import { cashIn, currentUser, daysOut, forecast, readyToLeave, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/")({ component: DeskHome });

function DeskHome() {
  const quotes = useDesk((state) => state.quotes);
  const stock = useDesk((state) => state.stock);
  const switches = useDesk((state) => state.switches);
  const tickets = useDesk((state) => state.tickets ?? []);
  const buys = useDesk((state) => state.buys ?? []);
  const cash = useDesk((state) => state.cash ?? []);
  const day = useDesk((state) => state.day ?? 1);
  const hands = useDesk((state) => state.hands ?? 2);
  const plant = usePlant();
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const founder = currentUser({ users, sessionId })?.role === "founder";
  const setHands = useDesk((state) => state.setHands);
  const cap = dayCapacity(hands);
  const runDay = useDesk((state) => state.runDay);
  const receiveBuy = useDesk((state) => state.receiveBuy);
  const holdTicket = useDesk((state) => state.holdTicket);
  const scrapTicket = useDesk((state) => state.scrapTicket);
  const dispatchQuote = useDesk((state) => state.dispatchQuote);
  const [error, setError] = useState("");

  const open = quotes.filter((item) => item.status === "open" || item.status === "conditional");
  const waiting = quotes.filter((item) => item.status === "conditional").length;
  const accepted = quotes.filter((item) => item.status === "accepted");
  const free = stock.reduce((sum, row) => sum + (row.received - row.allocated), 0);
  const queued = tickets.filter((item) => item.status === "queued").reduce((sum, item) => sum + item.qty, 0);
  const cut = tickets.filter((item) => item.status === "cut").reduce((sum, item) => sum + item.qty, 0);
  const openBuys = buys.filter((item) => item.status === "open");
  const labour = cash.filter((item) => item.kind === "labour").reduce((sum, item) => sum + item.amount, 0);
  const purchases = cash.filter((item) => item.kind === "purchase").reduce((sum, item) => sum + item.amount, 0);
  const deposits = cash.filter((item) => item.kind === "deposit").reduce((sum, item) => sum + item.amount, 0);
  const week = forecast(quotes, tickets, day, hands);
  const toCollect = quotes
    .filter((item) => item.status === "accepted" || item.status === "dispatched")
    .reduce((sum, quote) => sum + Math.max(0, (quotePlan(quote)?.price ?? 0) - cashIn(cash, quote.id)), 0);

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card label="Open requests" value={String(open.length)} detail={waiting ? `${waiting} conditional` : "Not reserved"} href="/desk/quotes" />
        <Card label="Queued cassettes" value={String(queued)} detail={`${cap.minutes} minutes in the day`} href="/desk/production" />
        <Card label="Cut, not assembled" value={String(cut)} detail="Assembly uses the minutes first" href="/desk/production" />
        <Card label="Free cassettes" value={String(free)} detail="Received, not yet reserved" href="/desk/stock" />
      </div>

      <section className="mt-6 border border-line bg-paper p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.16em] text-sage">SHOP DAY {day}</p>
            <h2 className="mt-1 text-3xl text-pine">Cut what is queued. Assemble what was cut yesterday.</h2>
            <p className="mt-2 max-w-xl text-sm text-sage">
              A Neueklasse cassette cut today waits until the next day to be assembled. The oldest accepted order is first. A held ticket is skipped.
            </p>
          </div>
          <button type="button" className="bg-pine px-4 py-3 text-sm text-cream" onClick={() => setError(runDay())} disabled={!switches.production}>
            Run the day
          </button>
        </div>
        {founder ? (
          <label className="mt-4 block text-sm text-sage">
            Hands on the bench
            <input
              className="mt-1 block w-24 border border-line bg-cream px-3 py-2 text-ink"
              type="number"
              min={1}
              max={8}
              value={hands}
              onChange={(event) => setError(setHands(Number(event.target.value)))}
            />
            <span className="mt-2 block">{cap.minutes} productive minutes. A solid cassette takes {plant.minutes.SO}.</span>
          </label>
        ) : (
          <p className="mt-4 text-sm text-sage">{cap.hands} hands. {cap.minutes} productive minutes in the day.</p>
        )}
        {error ? <p className="mt-4 text-sm text-brass">{error}</p> : null}
        <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-4">
          <li>Still to collect {money(toCollect)}</li>
          <li>Deposits in {money(deposits)}</li>
          <li>Labour booked {money(labour)}</li>
          <li>Purchases paid {money(purchases)}</li>
        </ul>
        <Month />
        {week.length ? (
          <ol className="mt-5 grid gap-2 text-sm">
            {week.map((line) => (
              <li key={line.day} className="border-b border-line pb-2">
                Day {line.day}: cut {line.cut}, assemble {line.assembled}
                {line.leaving.length ? ` · ready to leave: ${line.leaving.join(", ")}` : ""}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-sage">The next days are empty until an order is accepted.</p>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-2xl text-pine">On the bench</h2>
        <ul className="mt-3 grid gap-2">
          {accepted.map((quote) => {
            const mine = tickets.filter((item) => item.quoteId === quote.id);
            const ready = readyToLeave(tickets, quote.id);
            return (
              <li key={quote.id} className="border border-line bg-paper p-4 text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link to="/desk/quote/$id" params={{ id: quote.id }} className="text-pine">
                    {quote.name}
                  </Link>
                  {ready ? (
                    <button type="button" className="bg-pine px-3 py-2 text-cream" onClick={() => setError(dispatchQuote(quote.id))}>
                      Dispatch
                    </button>
                  ) : (
                    <span className="text-sage">Leaves in {daysOut(quotes, tickets, quote.id)} shop days</span>
                  )}
                </div>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {mine.map((ticket) => (
                    <li key={ticket.id}>
                      {ticket.status === "queued" || ticket.status === "held" ? (
                        <button type="button" className="border border-line px-2 py-1" onClick={() => holdTicket(ticket.id)}>
                          {ticket.code} {ticket.qty} · {ticket.status === "held" ? "held" : "hold"}
                        </button>
                      ) : ticket.status === "cut" ? (
                        <button type="button" className="border border-line px-2 py-1" onClick={() => setError(scrapTicket(ticket.id))}>
                          {ticket.code} {ticket.qty} · scrap
                        </button>
                      ) : (
                        <span className="border border-line px-2 py-1 text-sage">
                          {ticket.code} {ticket.qty} · {ticket.status}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        {accepted.length === 0 ? <p className="mt-3 text-sm text-sage">No accepted order is on the bench.</p> : null}
      </section>

      <section className="mt-6">
        <h2 className="text-2xl text-pine">Buys</h2>
        <ul className="mt-3 grid gap-2">
          {openBuys.map((buy) => (
            <li key={buy.id} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper p-4 text-sm">
              <span>
                {buy.qty} {buy.code} for {buy.quoteId}
              </span>
              <button type="button" className="bg-pine px-3 py-2 text-cream" onClick={() => receiveBuy(buy.id)}>
                Receive
              </button>
            </li>
          ))}
        </ul>
        {openBuys.length === 0 ? <p className="mt-3 text-sm text-sage">No open buy. A short accept opens one.</p> : null}
      </section>

      <div className="mt-6 border border-line bg-paper p-5">
        <h2 className="text-2xl text-pine">Switches</h2>
        <ul className="mt-3 flex flex-wrap gap-3 text-sm">
          <Flag on={switches.showroom} name="Showroom" />
          <Flag on={switches.intake} name="Intake" />
          <Flag on={switches.orders} name="Orders" />
          <Flag on={switches.production} name="Production" />
          <Flag on={switches.finance} name="Finance" />
        </ul>
      </div>
    </div>
  );
}

function Month() {
  const plant = usePlant();
  const book = monthExpenses();
  const contribution = sellPrice("SO") - plant.direct.SO.material - plant.direct.SO.labour;
  const cover = solidsToCover(contribution);
  return (
    <div className="mt-5 border border-line bg-paper p-4 text-sm">
      <p className="text-pine">The month, two hands</p>
      <ul className="mt-3 grid gap-2">
        {WAGES.map((item) => (
          <li key={item.role} className="flex justify-between gap-4">
            <span>{item.role} · {money(item.week)} a week</span>
            <span>{money(item.month + item.statutory)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-4"><span>{YARD.name}</span><span>{money(YARD.month)}</span></li>
        <li className="flex justify-between gap-4"><span>{POWER.name}</span><span>{money(POWER.month)}</span></li>
        <li className="flex justify-between gap-4 border-t border-line pt-2 text-pine">
          <span>To cover</span>
          <span>{money(book.total)}</span>
        </li>
      </ul>
      <p className="mt-3 text-sage">
        {cover} solid cassettes cover the month before the hill carry of {money(CARRY)} an order. Wages include the employer’s NIS, NHT, education tax and HEART. The yard is not a signed lease. The power is not a meter.
      </p>
    </div>
  );
}

function Card({
  label,
  value,
  detail,
  href,
}: {
  label: string;
  value: string;
  detail: string;
  href: "/desk/quotes" | "/desk/production" | "/desk/stock";
}) {
  return (
    <Link to={href} className="border border-line bg-paper p-5">
      <p className="text-sm text-sage">{label}</p>
      <p className="mt-2 font-serif display text-pine">{value}</p>
      <p className="mt-2 text-sm text-sage">{detail}</p>
    </Link>
  );
}

function Flag({ on, name }: { on: boolean; name: string }) {
  return (
    <li className={`border px-3 py-2 ${on ? "border-pine text-pine" : "border-line text-sage"}`}>
      {name} {on ? "on" : "off"}
    </li>
  );
}
