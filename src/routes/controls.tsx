import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";

export const Route = createFileRoute("/controls")({ component: Page });

const RESERVED = [
  "Appoint staff",
  "Issue a price",
  "Authorize collection",
  "Remove a hold",
  "Release the factory",
  "Start work on site",
];

function Page() {
  const switches = useDesk((state) => state.switches);
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">JAMAICA　 /　 OPERATIONAL CONTROLS</p>
        <h1 className="mt-2 max-w-3xl display text-pine">Who decides, who delivers.</h1>
        <p className="mt-4 max-w-2xl text-sage">A family calls about a window beside the kitchen table. The adviser can find the drawing and check the position. If the change affects a price or a release, that decision goes to the founder. No role transfer happens automatically.</p>
        <ul className="mt-8 grid gap-2 md:grid-cols-2">
          {RESERVED.map((item) => (
            <li key={item} className="border border-line bg-paper px-4 py-3 text-pine">{item}</li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-sage">Live gates: finance {ruleOn(switches, "finance") ? "on" : "off"}, deputy close {ruleOn(switches, "deputy") ? "on — staff may settle" : "off — only the founder settles"}, production {ruleOn(switches, "production") ? "on" : "off"}.</p>
        <Link to="/desk/switches" className="mt-6 inline-block bg-pine px-4 py-3 text-sm text-cream">Open the switchboard</Link>
      </div>
    </Shell>
  );
}
