import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { WallStudio } from "@/components/wall-studio";

export const Route = createFileRoute("/design")({ component: DesignPage });

function DesignPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">DESIGN</p>
        <h1 className="mt-2 display text-pine">The layout you saved on this device.</h1>
        <p className="mt-4 max-w-2xl text-sage">Open a design file, change a bay, and download it again. An account is not required to plan. A request is a separate step.</p>
        <div className="mt-10">
          <WallStudio />
        </div>
      </div>
    </Shell>
  );
}
