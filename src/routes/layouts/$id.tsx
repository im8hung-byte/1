import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { LAYOUTS, PANEL_NAMES, CASSETTE_PHOTO, benchDays, money, quotePlan, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/layouts/$id")({
  component: LayoutPage,
  loader: ({ params }) => {
    const layout = LAYOUTS.find((item) => item.id === params.id);
    if (!layout) throw notFound();
    return { layout };
  },
  notFoundComponent: () => (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h1 className="display text-pine">That layout is not on the floor.</h1>
        <Link to="/layouts" className="mt-4 inline-block text-sm text-sage">
          Back to layouts
        </Link>
      </div>
    </Shell>
  ),
});

function LayoutPage() {
  usePlant();
  const { layout } = Route.useLoaderData();
  const intake = useDesk((state) => state.switches.intake);
  const [floor, setFloor] = useState<"slab" | "ply">("slab");
  const roof = true;
  const plan = quotePlan({ layoutId: layout.id, copies: 1, shellFloor: floor, shellRoof: roof });
  const days = plan ? benchDays(plan.byCode).days : 0;
  const codes = (Object.keys(layout.mix) as PanelCode[]).filter((code) => (plan?.byCode[code] ?? layout.mix[code]) > 0);
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-12 md:grid-cols-[3fr_2fr]">
        <img src="/photos/product/house.jpg" alt="Lower cassettes, upper cassettes, and a zinc roof set on top." className="w-full" />
        <div className="md:sticky md:top-24">
          <p className="text-xs tracking-[0.22em] text-sage">{layout.kind.toUpperCase()}</p>
          <h1 className="mt-2 display text-pine">{layout.name}</h1>
          <p className="mt-4 text-sage">{layout.summary}</p>
          <p className="mt-6 font-serif text-5xl text-pine">{plan ? money(plan.price) : "—"}</p>
          <p className="mt-2 text-sm text-sage">
            {layout.span}
            {plan ? ` · ${plan.panels} cassettes` : ""}
            {days ? ` · about ${days} shop day${days === 1 ? "" : "s"} after the books are settled` : ""}. The site and the tax are not in this figure.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            <button type="button" className={`border px-3 py-2 ${floor === "ply" ? "border-pine bg-pine text-cream" : "border-line"}`} onClick={() => setFloor(floor === "ply" ? "slab" : "ply")}>
              {floor === "ply" ? "Floor: ply cassettes" : "Floor: concrete slab"}
            </button>
            <p className="border border-pine bg-pine px-3 py-2 text-cream">Roof is on. It is added on top and does not cut a cassette.</p>
          </div>
          <ul className="mt-6 space-y-2 text-sm">
            {codes.map((code) => (
              <li key={code} className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span className="flex items-center gap-3">
                  <img src={CASSETTE_PHOTO[code]} alt="" className="h-12 w-8 object-cover" />
                  {plan?.byCode[code] ?? layout.mix[code]} × {PANEL_NAMES[code]}
                </span>
                <span>{money((plan?.byCode[code] ?? layout.mix[code]) * sellPrice(code))}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            {intake ? (
              <Link to="/request" search={{ layout: layout.id, floor, roof: roof ? "1" : undefined }} className="inline-block bg-pine px-5 py-3 text-sm text-cream">
                Order this
              </Link>
            ) : (
              <span className="border border-line px-4 py-3 text-sm text-sage">Requests paused</span>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
