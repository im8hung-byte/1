import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { RULES, ruleOn, ruleScore } from "@/lib/rules";

export const Route = createFileRoute("/business")({ component: Page });

function Page() {
  const switches = useDesk((state) => state.switches);
  const records = useDesk((state) => state.records ?? {});
  const score = ruleScore(switches);
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">BUSINESS</p>
        <h1 className="mt-2 display text-pine">{score.on} of {score.total} rules are on.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          The ten-of-thirty audit is no longer the ceiling. Each former gap is a rule. On means the practice will perform that step. A file stored beside it is evidence in storage, not the decision.
        </p>
        <ul className="mt-8 grid gap-2">
          {RULES.map((rule) => {
            const on = ruleOn(switches, rule.key);
            const file = records[rule.key];
            return (
              <li key={rule.key} className="flex flex-wrap justify-between gap-2 border-b border-line py-2 text-sm">
                <span className="text-pine">{rule.title}</span>
                <span className="text-sage">{on ? "On" : "Off"}{rule.evidence ? (file ? " · file stored" : " · no file") : ""}</span>
              </li>
            );
          })}
        </ul>
        <Link to="/desk/switches" className="mt-8 inline-block bg-pine px-4 py-3 text-sm text-cream">Open the rules</Link>
      </div>
    </Shell>
  );
}
