import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Field, controlClass } from "@/components/shell";
import { PANEL_NAMES, type PanelCode } from "@/lib/catalog";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/stock")({ component: StockPage });

function StockPage() {
  const stock = useDesk((state) => state.stock);
  const receive = useDesk((state) => state.receive);
  const [code, setCode] = useState<PanelCode>("SO");
  const [qty, setQty] = useState(10);

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <form
        className="grid h-fit gap-4 border border-line bg-paper p-5"
        onSubmit={(event) => {
          event.preventDefault();
          receive(code, qty);
        }}
      >
        <h2 className="text-2xl text-pine">Receive</h2>
        <Field label="Code">
          <select className={controlClass} value={code} onChange={(event) => setCode(event.target.value as PanelCode)}>
            {stock.map((row) => (
              <option key={row.code} value={row.code}>
                {row.code} · {PANEL_NAMES[row.code]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Quantity">
          <input className={controlClass} type="number" min={1} value={qty} onChange={(event) => setQty(Number(event.target.value))} />
        </Field>
        <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">
          Add to stock
        </button>
      </form>
      <div className="overflow-x-auto border border-line bg-paper">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="text-sage">
            <tr className="border-b border-line">
              <th className="px-3 py-3 font-normal">Code</th>
              <th className="px-3 py-3 font-normal">Received</th>
              <th className="px-3 py-3 font-normal">Reserved</th>
              <th className="px-3 py-3 font-normal">Free</th>
            </tr>
          </thead>
          <tbody>
            {stock.map((row) => (
              <tr key={row.code} className="border-b border-line">
                <td className="px-3 py-3">
                  {row.code} · {PANEL_NAMES[row.code]}
                </td>
                <td className="px-3 py-3">{row.received}</td>
                <td className="px-3 py-3">{row.allocated}</td>
                <td className="px-3 py-3 text-pine">{row.received - row.allocated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
