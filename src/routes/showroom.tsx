import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { WallStudio } from "@/components/wall-studio";

export const Route = createFileRoute("/showroom")({ component: ShowroomPage });

function ShowroomPage() {
  return (
    <Shell>
      <section className="mx-auto max-w-5xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">Showroom</p>
        <h1 className="mt-3 max-w-[16ch] text-[clamp(40px,5vw,60px)] leading-[1.08]">The wall, bay by bay.</h1>
        <p className="mt-5 max-w-[46ch] text-lg leading-8">
          Each bay is one piece, 50 inches. Change it and the price changes with it. The bay you change today is the same bay you can repair later: hold what it was holding, take the piece out, put another in. Saving a wall is not an order, and nothing here takes a payment.
        </p>
        <div className="mt-10">
          <WallStudio />
        </div>
      </section>
    </Shell>
  );
}
