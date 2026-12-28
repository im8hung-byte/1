import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Shell } from "@/components/shell";
import { money } from "@/lib/catalog";
import { forecastBW } from "@/lib/nk/engine.mjs";
import { PartRegister } from "@/components/part-register";

export const Route = createFileRoute("/company")({ component: CompanyPage });

function CompanyPage() {
  const forecast = useMemo(() => forecastBW() as {
    complete: number;
    orders: number;
    min: number;
    cash: number;
    sales: number;
    backlog: number;
    hours: number;
  }, []);
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">COMPANY REHEARSAL</p>
        <h1 className="mt-2 max-w-3xl display text-pine">A rehearsal. Not a release.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          One hundred practice orders across thirteen weeks. Opening cash is five million Jamaican dollars. The hours are a planning capacity, not a time study. Solid and upper Neueklasse cassettes are costed from the works. That is not a signed supplier return, and it is not a house for sale.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Cell label="Finished" value={`${forecast.complete} of ${forecast.orders}`} />
          <Cell label="Still waiting" value={String(forecast.backlog)} />
          <Cell label="Lowest cash" value={money(forecast.min)} />
          <Cell label="Closing cash" value={money(forecast.cash)} />
          <Cell label="Sales booked" value={money(forecast.sales)} />
          <Cell label="Hours used" value={forecast.hours.toLocaleString("en-US")} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/operations21" className="bg-pine px-4 py-3 text-sm text-cream">Change the factory plan</Link>
          <Link to="/capital" className="border border-line px-4 py-3 text-sm text-pine">See the eight shocks</Link>
          <a href="#buy" className="border border-line px-4 py-3 text-sm text-pine">Open the 38 lines</a>
        </div>
        <PartRegister />
      </div>
    </Shell>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-sm text-sage">{label}</p>
      <p className="mt-1 font-serif text-2xl text-pine">{value}</p>
    </div>
  );
}
