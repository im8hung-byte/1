import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/practice")({ component: PracticePage });

const STEPS = [
  {
    n: "01",
    title: "Choose a layout",
    body: "Mini, Base, Front, Hall, or Mill. The mix of solid, glazed, door, service, and upper Neueklasse cassettes is already fixed.",
  },
  {
    n: "02",
    title: "Count it",
    body: "Planning spreads the Neueklasse cassettes across the 38-line quantity register and applies the modelled shop rates. That figure is not a supplier quotation.",
  },
  {
    n: "03",
    title: "Hold the stock",
    body: "If every code is free, the desk accepts the order. If one code is short, the order is conditionally approved and the short code is named. It proceeds once the books are settled.",
  },
  {
    n: "04",
    title: "Leave the floor",
    body: "The enterprise settles the books before a house is made. Stock already made is not made again. Nothing leaves until the invoice is closed and the enterprise dispatches it. The shop does not book a carrier and does not take a card.",
  },
];

function PracticePage() {
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PRACTICE</p>
        <h1 className="mt-2 max-w-2xl display text-pine">The house is a list before it is a building.</h1>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <img src="/photos/product/solid.jpg" alt="The solid cassette. Plywood in a wood frame. The bolts are on the edge." className="max-h-[70vh] w-full object-contain" />
          <img src="/photos/product/scale.jpg" alt="The cassette beside a person. Fifty inches wide, ninety-eight inches tall." className="max-h-[70vh] w-full object-contain" />
        </div>
        <ol className="mt-12 grid gap-8 md:grid-cols-2">
          {STEPS.map((step) => (
            <li key={step.n} className="border-t border-line pt-4">
              <p className="text-xs tracking-[0.16em] text-brass">{step.n}</p>
              <h2 className="mt-2 text-3xl text-pine">{step.title}</h2>
              <p className="mt-2 text-sage">{step.body}</p>
            </li>
          ))}
        </ol>
        <Link to="/request" className="mt-10 inline-block bg-pine px-4 py-3 text-sm text-cream">
          Request a quote
        </Link>
      </div>
    </Shell>
  );
}
