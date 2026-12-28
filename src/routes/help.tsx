import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { LAYOUTS, money, quotePlan, sellPrice } from "@/lib/catalog";
import { LABOUR_NOTE } from "@/lib/labour";
import { usePlant } from "@/lib/plant";

export const Route = createFileRoute("/help")({ component: Page });

const CHAPTERS = [
  {
    kicker: "Why",
    title: "Own it well enough to keep it.",
    body: ["The privilege is to own the place, and to understand it, until taking a piece out and putting one back is as ordinary as a wheel. You can practise that on this site, with no tools. The papers behind this page are still whole."],
  },
  {
    kicker: "The privilege",
    title: "A place you can know.",
    body: [
      "The shop will one day be a business. What the pieces offer is a privilege, not a duty. A person can own the place they sleep, and understand it. Know which piece is which. Take one out. Put one back. Bolt on the next room when the family needs it.",
      "People already do this with a car, until the repair is a reflex. These pieces offer the same privilege, if you want it. You are not asked to become a builder. You are offered a house you are allowed to understand.",
    ],
  },
  {
    kicker: "The piece",
    title: "Learn this until you can say it back.",
    body: [
      "A cassette is a frame of pine, 50 inches wide, 98 inches tall, and 3½ inches thick, with plywood in the frame. The bolts are in the edge, so the face stays a face. A short piece above a wall is 50 by 26. Same width. Same thickness.",
      "If you can point to the edge, and not the face, when someone asks where the bolt is, you have started. The cassette is not a beam. At a corner the post is a Greenwood 3 inch square tube, 20 ft, at J$16,495. One stick is one corner. The bolt runs through the tube into the edge.",
    ],
    image: "/photos/product/solid.jpg",
    caption: "One solid piece. Bolts in the edge.",
  },
  {
    kicker: "The roof and the floor",
    title: "The wall is not the roof.",
    body: [
      "The floor is a choice. A concrete slab, or the same cassette with one ply sheet, flush, so the next one meets it level. The roof is zinc, set on top, with its own sides. It does not cut a wall piece.",
      "A glass piece, a door, or a service piece takes the place of a solid one. The bay stays 50 inches. That is why a repair, years later, still fits.",
    ],
  },
  {
    kicker: "The lesson",
    title: "Count the inches. Do not hide the gap.",
    body: [
      "Five bays are five times 50 inches, plus four joints of ⅛ inch. That is 250½ inches. On a 22-foot line, 264 inches, with 8 inches kept for the ends, 5½ inches remain. Circle it. Do not smear it into the joints, and do not stretch a cassette to hide it.",
      "A shorter puzzle, for the table: a line of 240 inches, four pieces, three joints of ⅛ inch, and 8 inches for the ends. The pieces use 200. The joints use ⅜. With the ends, that is 208⅜. What is left is 31⅝ inches. Class 20 means twenty lower pieces, not twenty feet.",
    ],
  },
  {
    kicker: "At the table",
    title: "Five pieces of paper. No tools.",
    body: [
      "Cut five rectangles. On paper, 1 inch stands for 20 inches, so a lower piece is 2½ inches wide and 4.9 inches tall. Number them from the left. Make the middle one a door. Make two of them glass. Shade two solid. Then move the door to one end. The pieces did not change. The view did.",
      "Ask someone to hide one paper. Your list should tell you which number is missing. That is the same check when a load arrives, and the same check years later when you repair. Keep the list with the house.",
    ],
  },
  {
    kicker: "When you repair it",
    title: "Hold it, the way you would hold a car.",
    body: [
      "Before a piece comes out, look at what it is helping to hold. Support that work the way you would support a car before a wheel comes off. Then the bolts in the edge come out, and the piece comes free.",
      "The new piece has to be the same bay. Write the change on the list. The old piece is not waste. It can be a fence, or the side of the next room. The land under the house can stay family land.",
    ],
  },
] as const;

function Page() {
  usePlant();
  const rows: [string, number][] = [
    ["Solid, or a floor piece", sellPrice("SO")],
    ["Glass", sellPrice("GL")],
    ["Door", sellPrice("DR")],
    ["Service", sellPrice("SV")],
    ["Upper", sellPrice("UP")],
    ["Roof, zinc", sellPrice("RF")],
  ];
  const wall = sellPrice("SO") * 2 + sellPrice("GL") * 2 + sellPrice("DR");
  const frontLayout = LAYOUTS.find((item) => item.id === "front");
  const front = frontLayout ? quotePlan({ layoutId: "front", copies: 1, shellFloor: "slab", shellRoof: true }) : null;
  const pieceSum = front
    ? (["SO", "GL", "DR", "SV", "UP", "FL", "RF"] as const).reduce((sum, code) => sum + front.byCode[code] * sellPrice(code), 0)
    : 0;
  const fittings = front ? front.price - pieceSum : 0;
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm text-[#6d645b]">Read</p>
        <h1 className="mt-3 text-[clamp(40px,6vw,64px)] leading-[1.02]">Own it well enough to keep it.</h1>
        <p className="mt-6 text-lg leading-8">This is the same book, for a person on a screen. The papers behind it are still whole. One hundred and seventy-seven pages, with the price that is true now written in front.</p>
        <p className="mt-6 flex flex-wrap gap-6 text-sm">
          <Link to="/book" search={{ page: 1 }} className="bg-[#1d1d1f] px-5 py-3 text-white">The papers, in the book</Link>
          <a href="/docs/Jacks_Hill_One_Book.pdf" className="px-5 py-3 underline">Download the same pages</a>
        </p>
        {CHAPTERS.map((chapter) => (
          <section key={chapter.title} className="mt-16 border-t border-[#e4ddd2] pt-10">
            <p className="text-sm text-[#6d645b]">{chapter.kicker}</p>
            <h2 className="mt-2 text-3xl">{chapter.title}</h2>
            {"image" in chapter && chapter.image ? (
              <figure className="mt-6">
                <img src={chapter.image} alt="" className="max-h-[70svh] w-full object-contain" />
                <figcaption className="mt-2 text-sm text-[#6d645b]">{chapter.caption}</figcaption>
              </figure>
            ) : null}
            {chapter.body.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-4 text-lg leading-8">{paragraph}</p>
            ))}
          </section>
        ))}
        <section className="mt-16 border-t border-[#e4ddd2] pt-10">
          <p className="text-sm text-[#6d645b]">A sum you can check</p>
          <h2 className="mt-2 text-3xl">The price, in pencil.</h2>
          <p className="mt-4 text-lg leading-8">Twice the counted materials and the labour, then rounded to the dollar. Tax is not inside a piece. A slab is not inside a piece. The four corner tubes are not inside a piece either. {LABOUR_NOTE} The five lower pieces alone, two solid, two glass, and one door, are {money(wall)}. That is not the Front. The Front adds five uppers, five roof cassettes, the gutter, and the drop. It has no corner tubes. Those lines add to {front ? money(front.price) : "—"}.</p>
          <ul className="mt-6 divide-y divide-[#e4ddd2] border-y border-[#e4ddd2] text-lg">
            {rows.map(([name, price]) => (
              <li key={name} className="flex justify-between gap-6 py-3">
                <span>{name}</span>
                <span>{money(price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-lg leading-8">The pieces in the Front come to {money(pieceSum)}. The gutter and the drop come to {money(fittings)}. Add them. That is the Front. If those two readings disagree with the house page, the page is wrong.</p>
        </section>
        <section className="mt-16 border-t border-[#e4ddd2] pt-10">
          <p className="text-sm text-[#6d645b]">What is not claimed</p>
          <h2 className="mt-2 text-3xl">A lesson is not a permit.</h2>
          <p className="mt-4 text-lg leading-8">No wind rating is claimed here. No finished house is claimed here. A picture is not permission to build. The parish is still the parish. This site does not take a card.</p>
          <Link to="/request" className="mt-8 inline-block bg-[#1d1d1f] px-5 py-3 text-sm text-white">Ask, when you are ready</Link>
        </section>
      </div>
    </Shell>
  );
}
