import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/help")({ component: Page });

const QUESTIONS = [
  ["What is a Neueklasse cassette?", "One bay, 50 by 98 by 3½ inches. The bolt goes through the edge, never through a face. At a corner it runs through the post into that edge. The floor is one ply sheet, flush across the cassette, or a concrete slab. The roof is added on top. It does not cut a cassette, and it brings its own side enclosures."],
  ["Will it go up a track?", "Yes. The cassettes are meant for a narrow path and a mountain trail. The request records road, track, or carry. The shop does not hire the carrier. Someone still has to walk them up."],
  ["Will it look temporary?", "No. It comes apart, and once it is up it is a house. You can look after it yourself."],
  ["Can I buy cassettes without a house?", "Yes. Ask for a quantity and no house plan. People use them in a fence, an outdoor shower, or a deck wall. An expander can take a few now and add more later."],
  ["Does the price cover a finished house?", "It covers the lower cassettes, the upper cassettes, and the roof, which is part of the house. The floor is the choice: ply cassettes or a concrete slab. The site, the carry, and the tax sit outside it."],
  ["What if a piece is short?", "The short code is named. The order is conditionally approved. It is not refused, and it is not stopped. It proceeds once the books are settled."],
  ["When is it paid?", "The founder settles the books before a house is made. Stock that is already made is the exception: it is not made again, and it still cannot leave until the books are settled."],
  ["When can it leave?", "Only after the invoice is closed, and only when the enterprise dispatches it. If the founder is away, and deputy is off, the cassettes stay. The books do not wait on the trail."],
];

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">HELP</p>
        <h1 className="display mt-3 text-pine">Before you build.</h1>
        <p className="mt-4 text-sage">A house for a Jamaican hillside. It comes up a narrow path, goes together, and stands as a house. You can add a bay, take one away, and look after it yourself.</p>
        <ul className="mt-10 divide-y divide-line">
          {QUESTIONS.map(([q, a]) => (
            <li key={q} className="py-6">
              <h2 className="text-2xl text-pine">{q}</h2>
              <p className="mt-2 text-sage">{a}</p>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
