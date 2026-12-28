import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Construct, HouseVolume, displayHouse } from "@/components/house-build";
import { HouseStack } from "@/components/cassette-plate";
import { CASSETTE_PHOTO, CASSETTE_SIZE, LAYOUTS, PANEL_NAMES, askedPrice, money, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/")({ component: Home });

const FACES: PanelCode[] = ["SO", "GL", "DR", "UP", "FL", "RF"];

function Home() {
  const plant = usePlant();
  const houses = LAYOUTS.filter((item) => item.id !== "mill");
  const mini = houses.find((item) => item.id === "mini");
  const base = houses.find((item) => item.id === "base");
  return (
    <Shell>
      <section className="px-6 pt-16 pb-6 text-[#1d1d1f]">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-[#6e6e73]">Jack’s Hill</p>
          <h1 className="mt-3 max-w-[14ch] font-sans text-[clamp(44px,7vw,76px)] leading-[0.98] font-semibold tracking-[-0.045em]">A house you can know.</h1>
          <p className="mt-6 max-w-[42ch] text-xl leading-8">A timber piece you can carry, repair, and add to. The shop will one day be a business. The privilege is to understand the house, the way people already understand a car.</p>
          <p className="mt-8 flex flex-wrap gap-6 text-sm">
            <Link to="/book" search={{ page: 1 }} className="bg-[#1d1d1f] px-6 py-3 text-white">The papers</Link>
            <Link to="/build" className="px-6 py-3 underline">Build the house</Link>
          </p>
        </div>
      </section>

      <Construct />

      <section className="bg-white text-[#1d1d1f]">
        <img src="/photos/house.jpg" alt="A house of lower cassettes, a short upper row, and a zinc roof set on top. The corners are metal tube. The faces have no bolts." className="max-h-[88svh] w-full object-cover" />
        <div className="mx-auto max-w-3xl px-6 py-10">
          <p className="text-sm text-[#6e6e73]">How it stands</p>
          <h2 className="mt-2 font-sans text-[clamp(36px,4vw,56px)] leading-[1.05] font-semibold tracking-[-0.04em]">Lower row. Short upper row. The roof is added.</h2>
          <p className="mt-5 max-w-[46ch] text-lg leading-8">The front of the roof is high. Water leaves along the back. The zinc sits above the upper row, with its own sides, and it does not cut a cassette. The corners are a 3 inch metal tube, 20 ft from Greenwood, one stick to a corner. The floor is a slab. The plywood faces have no bolts. The builder uses the same slope.</p>
        </div>
      </section>

      <section className="bg-[#f5f5f7] px-6 pt-16 pb-10 text-center text-[#1d1d1f]">
        <p className="text-sm">Neueklasse</p>
        <h2 className="mx-auto mt-2 max-w-[12ch] font-sans text-[clamp(52px,8vw,92px)] leading-[0.98] font-semibold tracking-[-0.045em]">The cassette.</h2>
        <p className="mx-auto mt-4 max-w-[28ch] text-xl leading-8 text-[#6e6e73]">One timber piece. A house is how many of them you stand up.</p>
        <img src="/photos/product/solid.jpg" alt="A plywood cassette in a wood frame. The bolts are on the edge, not on the face." className="mx-auto mt-8 max-h-[78svh] w-auto" />
        <HouseStack className="mx-auto mt-8 w-full max-w-xl" />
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
                <Link to="/layouts/$id" params={{ id: layout.id }} className="block bg-white">
                  <HouseVolume plan={displayHouse(layout.id)} />
                  <span className="block p-8">
                    <p className="text-sm text-[#6e6e73]">{layout.span}</p>
                    <h3 className="mt-2 font-sans text-3xl font-semibold tracking-tight">{layout.name}</h3>
                    <p className="mt-3 max-w-[32ch] text-[#3a3a3c]">{layout.summary}</p>
                    <p className="mt-6 font-sans text-xl font-semibold">{money(askedPrice(layout))}</p>
                    <p className="mt-1 text-sm text-[#6e6e73]">{layout.panels} wall pieces. The front of the roof is high. Water leaves along the back. {layout.id === "front" ? "The roof and the back gutter are in the figure. This run has no corner tubes." : "The roof, the back gutter, and the corner tubes are in the figure."} Tax is not.</p>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {base ? <p className="mt-6 text-sm text-[#6e6e73]">Mini starts at {money(askedPrice(mini!))}. Base, nine bays by seven, is {money(askedPrice(base))}. Both include the roof, the gutter on the back, and the corner tubes. Tax is not included. Four solids do not fit the forty-foot span, so they are not in Base.{plant.scale === 100 ? " The catalogue is at 100. The counted price does not move until the founder, or staff while deputy is on, moves the scale." : ` The catalogue is at scale ${plant.scale}. 100 is the counted price.`}</p> : null}
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-sans text-[clamp(36px,4vw,52px)] font-semibold tracking-[-0.04em]">Every piece is the same idea.</h2>
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {FACES.map((code) => (
              <li key={code}>
                <Link to="/request" search={{ piece: code }} className="block">
                  <img src={CASSETTE_PHOTO[code]} alt={PANEL_NAMES[code]} className={`${code === "UP" || code === "RF" ? "aspect-[21/9]" : code === "FL" ? "aspect-[4/3]" : "aspect-[2/3]"} w-full bg-[#f5f5f7] object-contain`} />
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
            <p>The shop will one day be a business. What the pieces offer, before that and after it, is a privilege. A person can own the place they sleep, and understand it. Know which piece is which. Take one out. Put one back. Bolt on the next room when the family needs it.</p>
            <p className="mt-4">People already do this with a car, until the repair is a reflex. These pieces offer the same privilege, if you want it. Hold what the piece was holding, the way you would support a car before a wheel comes off. Then the bay is free, and the next piece fits it.</p>
            <p className="mt-4">Start with a wall. Next year, bolt on a room. Take a solid piece out, put glass in its place, and the solid one becomes a fence. The land under it can stay family land.</p>
            <p className="mt-4">If one piece is short, we name it. The order can still go on once it is paid. The money is settled before the house is made. It leaves when we send it. This site does not take a card.</p>
            <p className="mt-8 flex flex-wrap gap-6 text-sm">
              <Link to="/help" className="bg-[#1d1d1f] px-6 py-3 text-white">Read it first</Link>
              <Link to="/request" className="px-6 py-3 underline">Ask for one</Link>
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
