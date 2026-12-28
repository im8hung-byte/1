import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { LAYOUTS, layoutPrice, money } from "@/lib/catalog";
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
          Mini, Base, Front, Hall, and the mill. Each is a fixed mix. More copies multiply that mix. They do not invent a new wall.
        </p>
        <div className="mt-8">
          <img src="/photos/product/house.jpg" alt="The house the pieces make." className="w-full" />
        </div>
        <ul className="mt-8 divide-y divide-[#e4ddd2] border-y border-[#e4ddd2]">
          {LAYOUTS.map((layout) => (
            <li key={layout.id}>
              <Link to="/layouts/$id" params={{ id: layout.id }} className="flex items-baseline justify-between gap-6 py-5">
                <span>
                  <span className="block text-2xl">{layout.name}</span>
                  <span className="mt-1 block text-sm text-[#6d645b]">{layout.summary}</span>
                </span>
                <span className="shrink-0 text-sm">
                  {layout.panels} pieces
                  <br />
                  {money(layoutPrice(layout))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
