import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { LAYOUTS } from "@/lib/catalog";

export const Route = createFileRoute("/mill")({ component: MillPage });

const BENCH = [
  { title: "Rack", body: "Neueklasse cassettes stand by code. Solid, glazed, door, service, upper. A layout is drawn from the rack, not cut as a one-off." },
  { title: "Bench", body: "The joint is the same on every wall. Labour is an allowance per Neueklasse cassette, not a separate trade for each room." },
  { title: "Door", body: "The mill door is wide enough for a wall. A consignment leaves only when the books are settled and the enterprise dispatches it." },
];

function MillPage() {
  const mill = LAYOUTS.find((item) => item.id === "mill");
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.22em] text-sage">MILL</p>
          <h1 className="mt-2 display text-pine">The room that makes the other rooms.</h1>
          <p className="mt-4 text-sage">
            The mill is a works layout, not a dwelling. Racks, a bench, and a door sized for a finished wall. The mill makes Neueklasse cassettes. The house is those cassettes, assembled. The mill is also a layout you can request.
          </p>
          {mill ? (
            <p className="mt-6 text-sm text-pine">
              {mill.panels} Neueklasse cassettes · {mill.span}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/layouts/$id" params={{ id: "mill" }} className="bg-pine px-4 py-3 text-sm text-cream">
              Mill layout
            </Link>
            <Link to="/components" className="border border-line px-4 py-3 text-sm text-pine">
              Cassette mix
            </Link>
          </div>
        </div>
        <img src="/photos/product/solid.jpg" alt="The cassette the bench cuts." className="max-h-[70vh] w-full object-contain" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-4 md:grid-cols-3">
        {BENCH.map((item) => (
          <div key={item.title} className="border-t border-line pt-4">
            <h2 className="text-2xl text-pine">{item.title}</h2>
            <p className="mt-2 text-sm text-sage">{item.body}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}
