import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { HouseVolume } from "@/components/house-build";
import { money } from "@/lib/catalog";
import { costOf, cottage, squareHome, type Plan } from "@/lib/neueklasse";
import { WallStudio } from "@/components/wall-studio";

export const Route = createFileRoute("/homes")({ component: HomesPage });

const STARTS = [
  { name: "Studio", line: "3 bays a side · 173.91 sq ft platform", plan: squareHome(3, "Studio", "3 bays") },
  { name: "Cottage", line: "5 bays a side · 464.04 sq ft platform", plan: cottage() },
  { name: "Family", line: "10 bays a side · 1,800.06 sq ft platform", plan: squareHome(10, "Family", "10 bays") },
];

function HomesPage() {
  const [picked, setPicked] = useState<Plan | null>(null);
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">HOMES</p>
        <h1 className="mt-2 display text-pine">Make room for your life.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          A starting plan, made of Neueklasse cassettes. The figure includes the wall pieces, the short upper row, the roof, and four Greenwood square tubes, 3 by 3 inches, 10 gauge, 20 ft, at J$16,495 each. The floor in these three is a slab, so no floor pieces are counted. The page does not print whether GCT is inside the tube price, so tax is not added. It does not include the site or the carry. It is not a binding offer.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STARTS.map((item) => (
            <button key={item.name} type="button" onClick={() => setPicked(item.plan)} className="border border-line bg-paper text-left">
              <HouseVolume plan={item.plan} />
              <span className="block p-5">
                <h2 className="text-2xl text-pine">{item.name}</h2>
                <p className="mt-1 text-sm text-sage">{item.line}</p>
                <p className="mt-4 text-pine">{money(costOf(item.plan).total)}</p>
              </span>
            </button>
          ))}
        </div>
        {picked ? (
          <div className="mt-10">
            <h2 className="text-3xl text-pine">{picked.title}</h2>
            <p className="mt-2 text-sm text-sage">
              {costOf(picked).counts[0]} solid · {costOf(picked).counts[1]} louvre · {costOf(picked).counts[2]} door. Edit further in the showroom after you save a file.
            </p>
            <Bill plan={picked} />
          </div>
        ) : null}
        <div className="mt-12">
          <h2 className="text-3xl text-pine">Or start from a Neueklasse wall.</h2>
          <div className="mt-6">
            <WallStudio />
          </div>
        </div>
      </div>
    </Shell>
  );
}

function Bill({ plan }: { plan: Plan }) {
  const bill = costOf(plan);
  return <p className="mt-3 text-lg text-pine">{money(bill.total)} cassette estimate</p>;
}
