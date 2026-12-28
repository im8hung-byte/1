import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/manufacturing")({ component: ManufacturingPage });

const STAGES = [
  { title: "Queued", body: "The order is accepted and every Neueklasse cassette is reserved. Nothing is cut until the floor starts." },
  { title: "Cutting", body: "The rack is drawn down by code. A short code is named and bought. The order still proceeds once the books are settled." },
  { title: "Assembled", body: "The walls are jointed. The enterprise holds them. They leave only after the books are settled and the order is dispatched." },
];

function ManufacturingPage() {
  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.22em] text-sage">MANUFACTURING</p>
          <h1 className="mt-2 display text-pine">Make what the register already counted.</h1>
          <p className="mt-4 text-sage">
            The floor does not redesign a house. It cuts the Neueklasse cassettes the planning register named, in the order the desk allows: queued, cutting, assembled, then out.
          </p>
          <Link to="/desk/production" className="mt-8 inline-block bg-pine px-4 py-3 text-sm text-cream">
            Open the floor
          </Link>
        </div>
        <img src="/photos/product/solid.jpg" alt="The cassette the floor cuts." className="max-h-[70vh] w-full object-contain" />
      </div>
      <ol className="mx-auto grid max-w-6xl gap-8 px-5 pb-4 md:grid-cols-3">
        {STAGES.map((stage, index) => (
          <li key={stage.title} className="border-t border-line pt-4">
            <p className="text-xs tracking-[0.16em] text-brass">0{index + 1}</p>
            <h2 className="mt-2 text-2xl text-pine">{stage.title}</h2>
            <p className="mt-2 text-sm text-sage">{stage.body}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
