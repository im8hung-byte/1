import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/test")({ component: Page });

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">WALKTHROUGH</p>
        <h1 className="mt-2 display text-pine">A sample order, not a live one.</h1>
        <p className="mt-4 text-sage">Walk the nine stages as a customer, as sales, as the factory, and as finance. None of them posts a payment.</p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link to="/customer" search={{ step: 0 }} className="border border-line px-3 py-2">Customer</Link>
          <Link to="/requests" search={{ step: 0 }} className="border border-line px-3 py-2">Sales</Link>
          <Link to="/floor" search={{ step: 0 }} className="border border-line px-3 py-2">Factory</Link>
          <Link to="/accounts" search={{ step: 0 }} className="border border-line px-3 py-2">Finance</Link>
        </div>
      </div>
    </Shell>
  );
}
