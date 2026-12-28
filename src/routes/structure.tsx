import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/structure")({ component: Page });

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">HOW WE WORK</p>
        <h1 className="mt-2 display text-pine">Design, then a separate order.</h1>
        <ol className="mt-6 grid gap-3 text-sm text-sage">
          <li>1. Save the wall. That is not an order.</li>
          <li>2. Jack’s Hill checks the site, the drawing and the price.</li>
          <li>3. Manufacturing needs its own acceptance.</li>
          <li>4. Each Neueklasse cassette gets a serial. Inspection, rack and load are recorded before it leaves.</li>
        </ol>
        <Link to="/showroom" className="mt-6 inline-block text-sm text-pine">Open the showroom</Link>
      </div>
    </Shell>
  );
}
