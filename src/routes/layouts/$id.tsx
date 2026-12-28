import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { FrontElevation, HouseVolume, SideElevation, displayHouse } from "@/components/house-build";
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
  const price = plan?.price ?? 0;
  const days = plan ? benchDays(plan.byCode).days : 0;
  const codes = (Object.keys(layout.mix) as PanelCode[]).filter((code) => (plan?.byCode[code] ?? layout.mix[code]) > 0);
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-12 md:grid-cols-[3fr_2fr]">
        <div>
          <HouseVolume plan={displayHouse(layout.id, floor)} />
          <div className="grid bg-[#f7f4ef] md:grid-cols-2">
            <FrontElevation plan={displayHouse(layout.id, floor)} />
            <SideElevation plan={displayHouse(layout.id, floor)} />
          </div>
        </div>
        <div className="md:sticky md:top-24">
          <p className="text-xs tracking-[0.22em] text-sage">{layout.kind.toUpperCase()}</p>
          <h1 className="mt-2 display text-pine">{layout.name}</h1>
          <p className="mt-4 text-sage">{layout.summary} This count is not a finished house, and it is not the last one. The same piece can leave this plan and become a fence, or the next room.</p>
          <p className="mt-6 font-serif text-5xl text-pine">{plan ? money(price) : "—"}</p>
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
            {plan && plan.tubes > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.tubes} × Greenwood 3×3 tube, 10 gauge, 20 ft</span>
                <span>{plan.tubeAmount > 0 ? money(plan.tubeAmount) : "No published price"}</span>
              </li>
            ) : null}
            {plan && plan.gutters > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.gutters} × Greenwood PVC gutter, 6 in × 13 ft</span>
                <span>{money(plan.gutterAmount)}</span>
              </li>
            ) : null}
            {plan && plan.joints > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.joints} × gutter joint, 6 in</span>
                <span>{money(plan.jointAmount)}</span>
              </li>
            ) : null}
            {plan && plan.ends > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.ends} × gutter stop end, 6 in</span>
                <span>{money(plan.endAmount)}</span>
              </li>
            ) : null}
            {plan && plan.outlets > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.outlets} × gutter outlet, 6 in, on the back</span>
                <span>{money(plan.outletAmount)}</span>
              </li>
            ) : null}
            {plan && plan.supports > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.supports} × gutter support, 6 in, at 1 m</span>
                <span>{money(plan.supportAmount)}</span>
              </li>
            ) : null}
            {plan && plan.pipes > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.pipes} × downpipe, 3 in × 13 in</span>
                <span>{money(plan.pipeAmount)}</span>
              </li>
            ) : null}
            {plan && plan.connectors > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.connectors} × downpipe connector, 3 in</span>
                <span>{money(plan.connectorAmount)}</span>
              </li>
            ) : null}
            {plan && plan.clips > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.clips} × downpipe clip, 3 in, at 1.8 m</span>
                <span>{money(plan.clipAmount)}</span>
              </li>
            ) : null}
            {plan && plan.bends > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.bends} × pipe bend, 92°</span>
                <span>{money(plan.bendAmount)}</span>
              </li>
            ) : null}
            {plan && plan.shoes > 0 ? (
              <li className="flex items-center justify-between gap-4 border-b border-line py-2">
                <span>{plan.shoes} × shoe, 3 in, at the ground</span>
                <span>{money(plan.shoeAmount)}</span>
              </li>
            ) : null}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {layout.id === "mini" || layout.id === "base" || layout.id === "front" ? (
              <a href={`/build?house=${layout.id === "front" ? "front" : layout.id}`} className="inline-block border border-pine px-5 py-3 text-sm">Open it in the builder</a>
            ) : null}
            {intake ? (
              <Link to="/request" search={{ layout: layout.id, floor, roof: roof ? "1" : undefined }} className="inline-block bg-pine px-5 py-3 text-sm text-cream">
                Ask for this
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
