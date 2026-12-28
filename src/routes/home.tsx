import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";

export const Route = createFileRoute("/home")({ component: Page });

const ROOMS = [
  { to: "/showroom", title: "Showroom", note: "The wall and its figure." },
  { to: "/studio", title: "Garage", note: "Fit a part on the lift." },
  { to: "/library", title: "Library", note: "The editions." },
  { to: "/help", title: "Questions", note: "What the price leaves out." },
] as const;

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">THE HOUSE</p>
        <h1 className="mt-3 max-w-3xl text-6xl text-pine">Product, journal, and the questions.</h1>
        <div className="mt-8 max-w-3xl bg-[#f7f4ef]">
          <HouseVolume plan={displayHouse("base")} />
        </div>
        <ul className="mt-12 divide-y divide-line">
          {ROOMS.map((room) => (
            <li key={room.to}>
              <Link to={room.to} className="flex items-baseline justify-between gap-6 py-6">
                <span className="display text-pine">{room.title}</span>
                <span className="text-sm text-sage">{room.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
