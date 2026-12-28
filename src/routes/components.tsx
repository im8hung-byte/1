import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CASSETTE_PHOTO, CASSETTE_SIZE, PANEL_NAMES, money, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { LABOUR_NOTE } from "@/lib/labour";
import { CORNERS } from "@/lib/neueklasse";
import { MATERIAL_BILLS } from "@/lib/works";

export const Route = createFileRoute("/components")({ component: ComponentsPage });

const COUNTED: Record<PanelCode, string> = {
  SO: "Solid",
  GL: "Glazed",
  DR: "Door",
  SV: "Service",
  UP: "Upper",
  FL: "Floor, ply",
  RF: "Roof, zinc",
};
const NOTES: Record<PanelCode, string> = {
  SO: "The weather wall. Also a fence or a deck wall. Same joint.",
  GL: "The long side to the hill, or the open side of an outdoor shower.",
  DR: "A walk-through. Counted as a Neueklasse cassette, not as hardware.",
  SV: "A wet wall, a riser, or the face that hides the works.",
  UP: "The band above the openings. Also a short bay when a full wall is too much.",
  FL: "Ply on top. A deck, when a concrete slab is not chosen. Bolts like a wall.",
  RF: "Zinc across the whole cassette. The lap is on the two joining edges. No fastener on the zinc. The bolts stay in the timber edge.",
};

function ComponentsPage() {
  const plant = usePlant();
  const codes = Object.keys(PANEL_NAMES) as PanelCode[];
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">COMPONENTS</p>
        <h1 className="mt-2 max-w-3xl display text-pine">The same cassette. A house, or just the pieces.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Every layout on the floor is a count of these codes. The price is twice the direct cost: the material plus the labour for that cassette. It is not a third rate. The bolt goes through the edge. At a corner it runs through a Greenwood 3 inch square tube, 20 ft, into the 3.5 inch edge, and the head is not on a face. One stick is one corner. The floor is one ply sheet, flush across the cassette, or a concrete slab. The roof is added on top. It does not cut an upper cassette or a lower one. It brings its own side enclosures. The zinc laps two grooves on both sides.
        </p>
        <img src="/photos/product/solid.jpg" alt="The cassette. Bolts stay on the edge, not on the plywood." className="mt-8 w-full bg-[#f5f5f7] object-contain" />
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {CORNERS.map((item) => (
            <article key={item.id} className="border border-line bg-paper p-4">
              <h2 className="text-2xl text-pine">{item.name}</h2>
              <p className="mt-2 text-sm text-sage">{item.seller}</p>
              <p className="mt-1 text-pine">{item.price ? money(item.price) : "No published price"} · {item.unit} · {item.weight}</p>
              <p className="mt-3 text-sm">{item.swot}</p>
              <p className="mt-2 text-xs text-sage">{item.note}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {codes.map((code) => (
            <figure key={code} className="border border-line bg-paper">
              <img src={`${CASSETTE_PHOTO[code]}?v=8`} alt={`${PANEL_NAMES[code]}, ${CASSETTE_SIZE[code]}`} className={`${code === "UP" || code === "RF" ? "aspect-[21/9]" : code === "FL" ? "aspect-[4/3]" : "aspect-[2/3]"} w-full bg-[#e7e4dc] object-contain`} />
              <figcaption className="flex items-center justify-between gap-3 p-3 text-sm">
                <span className="flex items-center gap-2 text-pine">
                  <img src="/media/ridge.svg" alt="" className="h-5 w-5" />
                  {PANEL_NAMES[code]}
                </span>
                <span className="text-sage">{CASSETTE_SIZE[code]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <img src="/photos/product/scale.jpg" alt="How big one cassette is, beside a person." className="mt-8 max-h-[70vh] w-full bg-[#f5f5f7] object-contain" />
        <ul className="mt-10 grid gap-6">
          {codes.map((code) => (
            <li key={code} className="grid gap-2 border-t border-line pt-4 md:grid-cols-[140px_1fr_160px]">
              <p className="text-pine">
                {code}
                <span className="mt-1 block text-sm text-sage">{PANEL_NAMES[code]}</span>
              </p>
              <p className="text-sm text-sage">{NOTES[code]}</p>
              <p className="text-sm text-pine md:text-right">
                {money(sellPrice(code))}
                <span className="mt-1 block text-sage">Allowance {money(plant.direct[code].material)}</span>
                <span className="mt-1 block text-sage">
                  Counted {money(MATERIAL_BILLS.find((bill) => bill.name === COUNTED[code])?.cost ?? 0)}
                </span>
              </p>
            </li>
          ))}
        </ul>
        <h2 className="mt-12 text-3xl text-pine">Materials only</h2>
        <ul className="mt-4 grid gap-3">
          {MATERIAL_BILLS.map((bill) => (
            <li key={bill.name} className="border-t border-line pt-3 text-sm">
              <p className="text-pine">{bill.name} · {money(bill.cost)}</p>
              <p className="mt-1 text-sage">{bill.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-sage">Every cassette price is twice the counted materials and the labour, rounded to the dollar. {LABOUR_NOTE}</p>
        <Link to="/desk/planning" className="mt-10 inline-block text-sm text-pine">
          Spread a layout on the register
        </Link>
      </div>
    </Shell>
  );
}
