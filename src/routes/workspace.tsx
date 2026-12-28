import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { WallStudio } from "@/components/wall-studio";

export const Route = createFileRoute("/workspace")({ component: Page });

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">JACK’S HILL　 /　 PRIVATE WORKSPACE</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Plan a Neueklasse cassette. Follow it through the pilot.</h1>
        <p className="mt-4 max-w-2xl text-sage">Compare an accessible service bay with the original frame. The outer grid stays fixed. Component depth, connections and performance still need review. No fabrication instruction and no live order leave this page.</p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link to="/operations21" className="bg-pine px-4 py-3 text-cream">Run the factory</Link>
          <Link to="/company" className="border border-line px-4 py-3 text-pine">Orders</Link>
          <Link to="/capital" className="border border-line px-4 py-3 text-pine">Suppliers and cash</Link>
        </div>
        <div className="mt-10 border border-line bg-paper p-4 md:p-8">
          <WallStudio />
        </div>
      </div>
    </Shell>
  );
}
