import { createFileRoute } from "@tanstack/react-router";
import { PANEL_NAMES, type PanelCode } from "@/lib/catalog";
import { reservedByOrders, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/reconcile")({ component: ReconcilePage });

function ReconcilePage() {
  const stock = useDesk((state) => state.stock);
  const quotes = useDesk((state) => state.quotes);
  const alignReserved = useDesk((state) => state.alignReserved);
  const expected = reservedByOrders(quotes);
  const drift = stock.some((row) => row.allocated !== expected[row.code]);

  return (
    <div>
      <p className="mb-4 max-w-2xl text-sm text-sage">
        Reserved on the book against Neueklasse cassettes held by accepted, dispatched, and settled orders. Opening stock can sit ahead of the requests on this desk.
      </p>
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-sage">
            <tr className="border-b border-line">
              <th className="px-3 py-3 font-normal">Code</th>
              <th className="px-3 py-3 font-normal">Book reserved</th>
              <th className="px-3 py-3 font-normal">On orders</th>
              <th className="px-3 py-3 font-normal">Gap</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((row) => {
              const held = expected[row.code as PanelCode];
              const gap = row.allocated - held;
              return (
                <tr key={row.code} className="border-b border-line">
                  <td className="px-3 py-3">
                    {row.code} · {PANEL_NAMES[row.code]}
                  </td>
                  <td className="px-3 py-3">{row.allocated}</td>
                  <td className="px-3 py-3">{held}</td>
                  <td className={`px-3 py-3 ${gap === 0 ? "text-sage" : "text-brass"}`}>{gap === 0 ? "Even" : gap > 0 ? `+${gap} on the book` : `${gap} short`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button type="button" className="mt-6 bg-pine px-4 py-3 text-sm text-cream" onClick={() => alignReserved()} disabled={!drift}>
        Align the book to these orders
      </button>
    </div>
  );
}
