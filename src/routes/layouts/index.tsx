import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";
import { LAYOUTS, askedPrice, money } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/layouts/")({ component: LayoutsPage });

function LayoutsPage() {
  usePlant();
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">Houses</p>
        <h1 className="mt-3 display">Five counts of the same piece.</h1>
        <p className="mt-4 max-w-xl text-lg leading-8">
          Mini, Base, Front, Hall, and the mill. Each is a fixed mix. The figure is the walls, the roof, and, except on Front, four corner tubes. Tax is not included.
        </p>
        <ul className="mt-10 grid gap-8">
          {LAYOUTS.map((layout) => (
            <li key={layout.id} className="border border-[#e4ddd2] bg-white">
              <Link to="/layouts/$id" params={{ id: layout.id }} className="block">
                <HouseVolume plan={displayHouse(layout.id)} />
                <span className="flex items-baseline justify-between gap-6 px-4 py-4">
                  <span>
                    <span className="block text-2xl">{layout.name}</span>
                    <span className="mt-1 block text-sm text-[#6d645b]">{layout.span}</span>
                  </span>
                  <span className="shrink-0 text-sm">
                    {layout.panels} pieces
                    <br />
                    {money(askedPrice(layout))}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
