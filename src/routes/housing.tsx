import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";
import { CASSETTE_PHOTO, CASSETTE_SIZE, LAYOUTS, PANEL_NAMES, PIECE_USES, askedPrice, money, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/housing")({ component: HousingPage });

const CODES: PanelCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];
const IN_THE_BUILDER: Record<string, string> = { mini: "mini", base: "base", front: "front" };

function HousingPage() {
  usePlant();
  const houses = LAYOUTS.filter((item) => item.id !== "mill");
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">Homes</p>
        <h1 className="mt-3 max-w-[16ch] text-[clamp(40px,5vw,60px)] leading-[1.08]">The same piece, counted into a house.</h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-8">
          Lower pieces, short upper pieces on the high side, and a zinc roof set on top. The roof does not cut a piece. The floor is a slab, or floor pieces. You can stop, and you can add a room later. You can also buy the pieces with no house at all.
        </p>
        <div className="mt-10 divide-y divide-[#e4ddd2] border-y border-[#e4ddd2]">
          {houses.map((layout) => (
            <article key={layout.id} className="grid gap-6 py-8 md:grid-cols-[1.4fr_1fr] md:items-center">
              <HouseVolume plan={displayHouse(layout.id)} />
              <div>
                <h2 className="text-2xl">{layout.name}</h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-[#6d645b]">{layout.summary}</p>
                <p className="mt-2 text-sm text-[#6d645b]">{layout.span} · {layout.panels} wall pieces · {money(askedPrice(layout))}. The front is high. Water leaves along the back. {layout.id === "front" ? "The roof and the back gutter are in the figure. This run has no corner tubes." : "The roof, the back gutter, and the corner tubes are in the figure."} Tax is not.</p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  {IN_THE_BUILDER[layout.id] ? <a href={`/build?house=${IN_THE_BUILDER[layout.id]}`} className="bg-[#1d1d1f] px-4 py-3 text-white">Open in the builder</a> : null}
                  <Link to="/layouts/$id" params={{ id: layout.id }} className="border border-[#2a241e] px-4 py-3">The count</Link>
                  <Link to="/request" search={{ layout: layout.id }} className="px-4 py-3 underline">Ask</Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <h2 className="mt-16 text-3xl">The pieces, with no house attached.</h2>
        <p className="mt-3 max-w-xl text-[#6d645b]">A fence, an outdoor shower, a deck wall, or a few bays for later. The price is the piece. It is not a card payment.</p>
        <ul className="mt-8 divide-y divide-[#e4ddd2] border-y border-[#e4ddd2]">
          {CODES.map((code) => (
            <li key={code} className="grid gap-4 py-5 md:grid-cols-[120px_1fr_auto] md:items-center">
              <img src={CASSETTE_PHOTO[code]} alt="" className="h-28 w-full bg-[#f7f4ef] object-contain" />
              <div>
                <p className="text-xl">{PANEL_NAMES[code]}</p>
                <p className="mt-1 text-sm text-[#6d645b]">{CASSETTE_SIZE[code]} · {PIECE_USES[code]}</p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span>{money(sellPrice(code))}</span>
                <Link to="/request" search={{ piece: code }} className="bg-[#1d1d1f] px-4 py-3 text-white">Ask for one</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
