import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { money, quotePlan } from "@/lib/catalog";
import { currentUser, useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

export const Route = createFileRoute("/account")({ component: AccountPage });

function AccountPage() {
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const quotes = useDesk((state) => state.quotes);
  const user = currentUser({ users, sessionId });
  const orders = ruleOn(useDesk((state) => state.switches), "orders");
  const payments = ruleOn(useDesk((state) => state.switches), "payments");
  const mine = user ? quotes.filter((item) => item.owner === user.email) : [];

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">ACCOUNT</p>
        <h1 className="mt-2 display text-pine">Your requests.</h1>
        {!user ? (
          <p className="mt-6 text-sage">
            Sign in to see the requests sent from this seat.{" "}
            <Link to="/enter" className="text-pine">
              Enter
            </Link>
          </p>
        ) : (
          <>
            <p className="mt-4 text-sage">
              {user.name} · {user.role}. {user.role === "customer" ? "You see only your own requests." : "You see every request on the book."}
              {orders ? "" : " You can plan a wall and request a review. General orders are paused."}
            </p>
            <ol className="mt-4 flex flex-wrap gap-2 text-xs tracking-[0.08em] text-sage">
              {["Request", "Accepted", "Cutting", "Assembled", "Dispatched", "Settled"].map((step) => (
                <li key={step} className="border border-line px-2 py-1">{step}</li>
              ))}
            </ol>
            <p className="mt-4 max-w-2xl text-sm text-sage">Eight duties sit on three seats. Customer: plan and request. Staff: estimate, produce, dispatch, and verify. Founder: finance, technical release, and every rule. A duty is not a second login.</p>
            <ul className="mt-8 grid gap-3">
              {(user.role === "customer" ? mine : quotes).map((quote) => {
                const plan = quotePlan(quote);
                return (
                  <li key={quote.id} className="border border-line bg-paper p-4 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <span className="text-pine">{quote.id} · {quote.name}</span>
                      <span className="text-sage">{plan ? money(plan.price) : ""}</span>
                    </div>
                    <p className="mt-2 text-sage">{quote.status}{quote.status === "accepted" ? ` · ${quote.floor}` : ""} · {quote.layoutId === "pieces" ? "cassettes, no house plan" : `${quote.copies} × ${quote.layoutId}`}</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <Link to="/follow" search={{ id: quote.id }} className="text-pine underline">Follow</Link>
                      {user.role !== "customer" ? <Link to="/desk/quotes" className="text-pine underline">Desk</Link> : null}
                      {payments ? <Link to="/checkout" className="text-pine underline">Payment instruction</Link> : <span className="text-sage">Checkout is off. The founder settles.</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            {(user.role === "customer" ? mine : quotes).length === 0 ? <p className="mt-6 text-sm text-sage">Nothing is on this seat yet.</p> : null}
            {user.role === "customer" ? null : (
              <Link to="/desk" className="mt-6 inline-block bg-pine px-4 py-3 text-sm text-cream">
                Open the desk
              </Link>
            )}
          </>
        )}
      </div>
    </Shell>
  );
}
