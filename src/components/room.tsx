import { Shell } from "@/components/shell";
import { ROOMS, type RoomId } from "@/lib/rooms";

const PICTURE: Partial<Record<RoomId, [string, string]>> = {
  studio: ["/photos/product/house.jpg", "A house of whole cassettes, with the roof set on top."],
  design: ["/photos/product/house.jpg", "Lower cassettes, an upper band, a zinc roof added above."],
  enterprise: ["/photos/product/scale.jpg", "One cassette, beside a person, on the hill."],
  structure: ["/photos/product/solid.jpg", "Plywood in a wood frame. Bolts stay on the edge."],
  tower: ["/photos/product/upper.jpg", "The short upper cassette."],
  zone: ["/photos/product/solid.jpg", "The piece the bench cuts."],
  line: ["/photos/product/solid.jpg", "The same piece, through the shop."],
  operating: ["/photos/product/scale.jpg", "Tall enough to walk beside."],
  business: ["/photos/product/house.jpg", "The house on the hill."],
  team: ["/photos/product/scale.jpg", "The piece, at the size of a person."],
  evidence: ["/photos/product/solid.jpg", "The piece itself."],
};

export function RoomPage({ id }: { id: RoomId }) {
  const room = ROOMS[id];
  const picture = PICTURE[id];
  return (
    <Shell>
      {picture ? <img src={picture[0]} alt={picture[1]} className="h-[42svh] w-full object-cover" /> : null}
      <article className="mx-auto max-w-[1160px] px-5 py-12">
        <p className="text-sm text-sage">{room.kicker.charAt(0) + room.kicker.slice(1).toLowerCase()}</p>
        <h1 className="mt-3 max-w-[22ch] text-[22px] tracking-[0.08em]">{room.title.toUpperCase()}</h1>
        <p className="mt-4 max-w-[52ch] text-lg">{room.lede}</p>
        <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-3">
          {room.sections.map((section) => (
            <section key={section.title} className="border-t border-line pt-4">
              <h2 className="text-2xl text-pine">{section.title}</h2>
              <p className="mt-3 text-sage">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </Shell>
  );
}