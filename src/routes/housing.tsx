import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { LAYOUTS, layoutPrice, money } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/housing")({ component: HousingPage });

function HousingPage() {
  usePlant();
  const houses = LAYOUTS.filter((item) => item.id !== "mill");
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">Homes</p>
        <h1 className="mt-3 max-w-[16ch] text-[clamp(40px,5vw,60px)] leading-[1.08]">The same piece, counted into a house.</h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-8">
          Lower pieces, short upper pieces on the high side, and a zinc roof set on top. The roof does not cut a piece. The floor is a slab, or floor pieces. Mini, Base, Front, and Hall are larger counts of the same thing.
        </p>
        <img src="/photos/product/house.jpg" alt="Lower cassettes, a short upper row, and a zinc roof set on top." className="mt-8 w-full" />
        <div className="mt-10 divide-y divide-[#e4ddd2] border-y border-[#e4ddd2]">
          {houses.map((layout) => (
            <Link key={layout.id} to="/layouts/$id" params={{ id: layout.id }} className="flex items-baseline justify-between gap-6 py-6">
              <span>
                <span className="block text-2xl">{layout.name}</span>
                <span className="mt-1 block max-w-xl text-sm text-[#6d645b]">{layout.summary}</span>
                <span className="mt-2 block text-sm text-[#6d645b]">{layout.panels} pieces</span>
              </span>
              <span className="shrink-0 text-sm">{money(layoutPrice(layout))}</span>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  );
}
