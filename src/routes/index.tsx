import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Construct } from "@/components/house-build";
import { CASSETTE_PHOTO, CASSETTE_SIZE, LAYOUTS, PANEL_NAMES, layoutPrice, money, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/")({ component: Home });

const FACES: PanelCode[] = ["SO", "GL", "DR", "UP", "FL", "RF"];

function Home() {
  usePlant();
  const houses = LAYOUTS.filter((item) => item.id !== "mill");
  const mini = houses.find((item) => item.id === "mini");
  const base = houses.find((item) => item.id === "base");
  return (
    <Shell>
      <Construct />

      <section className="bg-[#f5f5f7] px-6 pt-16 pb-10 text-center text-[#1d1d1f]">
        <p className="text-sm">Neueklasse</p>
        <h2 className="mx-auto mt-2 max-w-[12ch] font-sans text-[clamp(52px,8vw,92px)] leading-[0.98] font-semibold tracking-[-0.045em]">The cassette.</h2>
        <p className="mx-auto mt-4 max-w-[28ch] text-xl leading-8 text-[#6e6e73]">One timber piece. A house is how many of them you stand up.</p>
        <img src="/photos/product/solid.jpg" alt="A plywood cassette in a wood frame. The bolts are on the edge, not on the face." className="mx-auto mt-8 max-h-[78svh] w-auto" />
        <p className="mt-6 font-sans text-sm tracking-[0.14em] text-[#6e6e73]">50 × 98 × 3½ IN</p>
      </section>

      <section className="grid items-center bg-white md:grid-cols-2">
        <img src="/photos/product/scale.jpg" alt="One cassette beside a person on a hillside path. It is taller than he is." className="h-full max-h-[88svh] w-full object-cover" />
        <div className="px-8 py-16 md:px-16">
          <p className="text-sm text-[#6e6e73]">How big is it</p>
          <h2 className="mt-2 font-sans text-[clamp(36px,4vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em]">Taller than a person. Narrow enough for a track.</h2>
          <p className="mt-5 max-w-[36ch] text-lg leading-8">Fifty inches wide. Ninety-eight inches tall. Three and a half inches thick. Two people can walk it up a path. A poured wall cannot.</p>
          <p className="mt-6 font-sans text-3xl font-semibold tracking-tight">{mini ? money(sellPrice("SO")) : ""}</p>
          <p className="mt-1 text-sm text-[#6e6e73]">One solid piece. The site, the carry, and the tax are not in it.</p>
        </div>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-20 text-[#1d1d1f]">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm text-[#6e6e73]">How big can it be</p>
          <h2 className="mt-2 max-w-[16ch] font-sans text-[clamp(36px,4vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em]">There is no largest one. You add the same piece.</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-8">Mini is a room. Base is a house. You can also buy pieces with no house at all, for a fence, a shower, or a deck wall, and add more when you want.</p>
          <ul className="mt-12 grid gap-px bg-[#e4e4e6] sm:grid-cols-2">
            {houses.map((layout) => (
              <li key={layout.id} className="bg-[#f5f5f7]">
                <Link to="/layouts/$id" params={{ id: layout.id }} className="block p-8">
                  <p className="text-sm text-[#6e6e73]">{layout.span}</p>
                  <h3 className="mt-2 font-sans text-3xl font-semibold tracking-tight">{layout.name}</h3>
                  <p className="mt-3 max-w-[32ch] text-[#3a3a3c]">{layout.summary}</p>
                  <p className="mt-6 font-sans text-xl font-semibold">{money(layoutPrice(layout))}</p>
                  <p className="mt-1 text-sm text-[#6e6e73]">{layout.panels} pieces</p>
                </Link>
              </li>
            ))}
          </ul>
          {base ? <p className="mt-6 text-sm text-[#6e6e73]">Mini starts at {money(layoutPrice(mini!))}. Base, the forty-foot house, is {money(layoutPrice(base))}.</p> : null}
        </div>
      </section>

      <section className="relative min-h-[80svh] bg-[#1d1d1f] text-white">
        <img src="/photos/product/house.jpg" alt="Lower cassettes, a short upper row, and a zinc roof set on top. The roof does not cut the wall." className="h-[80svh] w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-8 md:p-14">
          <h2 className="max-w-[16ch] font-sans text-[clamp(32px,4vw,52px)] leading-[1.05] font-semibold tracking-[-0.03em]">Lower pieces. Short pieces above them. Then the roof.</h2>
          <p className="mt-3 max-w-[42ch] text-lg text-white/90">The roof is zinc, set on top, with its own sides. It does not cut a wall. The floor is a concrete slab, or the same piece with one sheet of ply flush across the top.</p>
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-sans text-[clamp(36px,4vw,52px)] font-semibold tracking-[-0.04em]">Every piece is the same idea.</h2>
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {FACES.map((code) => (
              <li key={code}>
                <Link to="/request" search={{ piece: code }} className="block">
                  <img src={CASSETTE_PHOTO[code]} alt={PANEL_NAMES[code]} className="aspect-[4/5] w-full bg-[#f5f5f7] object-contain" />
                  <p className="mt-4 font-sans text-xl font-semibold">{PANEL_NAMES[code]}</p>
                  <p className="mt-1 text-sm text-[#6e6e73]">{CASSETTE_SIZE[code]}</p>
                  <p className="mt-2 font-sans">{money(sellPrice(code))}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#f5f5f7] px-6 py-20">
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2">
          <div>
            <h2 className="font-sans text-[clamp(32px,4vw,48px)] leading-[1.1] font-semibold tracking-[-0.04em]">You own the pieces. You do not pour them into the ground.</h2>
          </div>
          <div className="text-lg leading-8">
            <p>A block wall is the land. A mortgage is the bank, staying in the title. Neither one comes apart, and neither one walks up a track.</p>
            <p className="mt-4">Start with a wall. Next year, bolt on a room. Take a solid piece out, put glass in its place, and the solid one becomes a fence. The land under it can stay family land.</p>
            <p className="mt-4">If one piece is short, we name it. The order can still go on once it is paid. The money is settled before the house is made. It leaves when we send it. This site does not take a card.</p>
            <Link to="/request" className="mt-8 inline-block bg-[#1d1d1f] px-6 py-3 text-sm text-white">Ask for one</Link>
          </div>
        </div>
      </section>
    </Shell>
  );
}
