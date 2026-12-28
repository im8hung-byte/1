import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { PANEL_NAMES } from "@/lib/catalog";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/reconcile")({ component: Page });

function Page() {
  const stock = useDesk((state) => state.stock);
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">RECONCILE</p>
        <h1 className="mt-2 display text-pine">What was received, and what is reserved.</h1>
        <ul className="mt-6 grid gap-2 text-sm">
          {stock.map((row) => (
            <li key={row.code} className="flex justify-between border-b border-line py-2">
              <span>{PANEL_NAMES[row.code]}</span>
              <span className="text-sage">in {row.received} · reserved {row.allocated} · free {row.received - row.allocated}</span>
            </li>
          ))}
        </ul>
        <Link to="/desk/reconcile" className="mt-6 inline-block text-sm text-pine">Align the reservation on the desk</Link>
      </div>
    </Shell>
  );
}
