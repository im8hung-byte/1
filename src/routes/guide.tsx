import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";

export const Route = createFileRoute("/guide")({ component: GuidePage });

const STEPS = [
  { n: "01", does: "You read a house, or you place a wall, and you send a request. Name the parish, and say whether the path is a road, a track, or a carry." },
  { n: "02", does: "If every piece is free, the shop accepts it. If one piece is short, that piece is named. The order is not refused. It goes on once it is paid." },
  { n: "03", does: "The money is settled before the house is made. A piece that is already made is not made again. It still does not leave while the invoice is open." },
  { n: "04", does: "It leaves when the shop sends it. If the founder is away, the pieces stay. This site does not take a card, and it does not book a carrier." },
] as const;

function GuidePage() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm text-[#6d645b]">The path</p>
        <h1 className="display mt-3">How a house moves.</h1>
        <div className="mt-8 bg-[#f7f4ef]">
          <HouseVolume plan={displayHouse("mini")} />
        </div>
        <p className="mt-4 text-lg leading-8">You ask. The money is settled before anything is made. Then it is sent. Nothing on this site takes a card. The privilege of the pieces is that you can learn them, repair them, and add to them yourself, the way people already do with a car.</p>
        <ol className="mt-10 divide-y divide-[#e4ddd2]">
          {STEPS.map((step) => (
            <li key={step.n} className="py-6">
              <p className="text-sm text-[#6d645b]">{step.n}</p>
              <p className="mt-2 text-xl leading-8">{step.does}</p>
            </li>
          ))}
        </ol>
        <Link to="/request" className="mt-4 inline-block text-sm underline">Send a request</Link>
      </div>
    </Shell>
  );
}
