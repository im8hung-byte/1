import { createFileRoute, Link } from "@tanstack/react-router";
import { FounderBoard } from "@/components/founder-board";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/founder")({ component: FounderPage });

function FounderPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">FOUNDER</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Every rule is a switch. A file is only a file.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          The old audit stopped at ten of thirty because twenty items had no paper. Those items are rules now. Turning one on permits that step. Storing a file does not turn it on, and turning it on does not invent a government approval.
        </p>
        <div className="mt-8">
          <FounderBoard editable={false} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/desk/switches" className="bg-pine px-4 py-3 text-sm text-cream">Change the rules</Link>
          <Link to="/plant" className="border border-line px-4 py-3 text-sm text-pine">Change cost, staff, and machines</Link>
        </div>
      </div>
    </Shell>
  );
}
