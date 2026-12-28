import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { EDITION } from "@/lib/edition";

export const Route = createFileRoute("/library")({ component: LibraryPage });

const SHELF = [
  { href: "/docs/Neueklasse_Adult.pdf", title: "Adult field guide", body: "The wall, the cost, and what a pilot is allowed to claim." },
  { href: "/docs/Neueklasse_Junior.pdf", title: "Junior design lab", body: "A smaller way to understand the same piece." },
  { href: "/docs/Pilot_Brief.pdf", title: "Pilot brief", body: "The proposal, and what it does not promise." },
  { href: "/docs/Bucht_Werke_Buyer.pdf", title: "Buyer guide", body: "For someone deciding whether to ask." },
  { href: "/docs/homes/Bucht_Werke_Homes.pdf", title: "Homes guide", body: "How a count of pieces becomes a house." },
] as const;

function LibraryPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">To read</p>
        <h1 className="mt-3 text-[clamp(40px,5vw,56px)]">The papers a customer can take.</h1>
        <p className="mt-4 text-lg leading-8">Edition {EDITION.label}. These are the guides. The shop’s own records stay behind the door.</p>
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {SHELF.map((book) => (
            <li key={book.href}>
              <a href={book.href} className="grid gap-2 py-5 md:grid-cols-[1fr_1.4fr] md:items-baseline">
                <h2 className="text-2xl text-pine">{book.title}</h2>
                <p className="text-sage">{book.body}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
