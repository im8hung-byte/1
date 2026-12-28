import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

export const Route = createFileRoute("/connections")({ component: ConnectionsPage });

function ConnectionsPage() {
  const switches = useDesk((state) => state.switches);
  const records = useDesk((state) => state.records ?? {});
  const rows = [
    ["Payments", ruleOn(switches, "payments"), "Records an instruction. Does not charge a card.", records.merchant],
    ["Merchant file", ruleOn(switches, "merchant"), "The file is storage. It does not turn payments on.", records.merchant],
    ["Supplier prices", ruleOn(switches, "supplier"), "Offers on the 38 lines are cited only when this is on.", records.supplier],
    ["Recovery", ruleOn(switches, "recovery"), "A stored snapshot is not a second server.", records.recovery],
  ] as const;
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">CONNECTIONS</p>
        <h1 className="mt-2 display text-pine">What is switched, and what is stored.</h1>
        <ul className="mt-8 grid gap-3 text-sm">
          {rows.map(([name, on, body, file]) => (
            <li key={name} className="border border-line bg-paper px-4 py-3">
              <p className="text-pine">{name} · {on ? "On" : "Off"}</p>
              <p className="mt-1 text-sage">{body} {file ? `File: ${file.name}.` : "No file."}</p>
            </li>
          ))}
        </ul>
        <Link to="/desk/switches" className="mt-6 inline-block text-sm text-pine">Change a connection</Link>
      </div>
    </Shell>
  );
}
