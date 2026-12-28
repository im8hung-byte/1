import { createFileRoute } from "@tanstack/react-router";
import { GarageBay } from "@/components/garage-bay";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/studio")({ component: StudioPage });

function StudioPage() {
  return (
    <Shell>
      <section className="bg-[#121816] px-[6vw] py-14 text-[#f4efe4]">
        <p className="text-xs tracking-[0.18em] text-[#e6c27a]">GARAGE　 /　 BAY 01</p>
        <h1 className="mt-3 max-w-3xl text-5xl md:text-7xl">Fit the cassette. Then check it.</h1>
        <p className="mt-4 max-w-xl text-[#d7ddd8]">
          Neueklasse cassettes, 50 by 98 by 3½ inches. Choose one, seat it on the lift, and mark it checked. Assembled, they make the wall. The lift does not make a surveyed house.
        </p>
      </section>
      <GarageBay />
    </Shell>
  );
}
