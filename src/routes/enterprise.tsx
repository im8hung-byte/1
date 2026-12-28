import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { RULES, ruleOn, ruleScore } from "@/lib/rules";

export const Route = createFileRoute("/enterprise")({ component: Page });

function Page() {
  const switches = useDesk((state) => state.switches);
  const score = ruleScore(switches);
  const running = RULES.filter((rule) => !rule.evidence && ruleOn(switches, rule.key));
  const held = RULES.filter((rule) => !rule.evidence && !ruleOn(switches, rule.key));
  const papers = RULES.filter((rule) => rule.evidence);
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">ENTERPRISE</p>
        <h1 className="display mt-3 text-pine">{score.on} of {score.total} rules are on.</h1>
        <p className="mt-4 max-w-2xl text-sage">The founder may turn any of these on without a file, and off again. A file is a record. It is not the permission.</p>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          <Column title="Running" items={running.map((rule) => rule.title)} />
          <Column title="Held" items={held.map((rule) => rule.title)} />
          <Column title="Needs a paper" items={papers.map((rule) => rule.title)} />
        </div>
        <Link to="/office" className="mt-12 inline-block text-sm text-pine">Head office</Link>
      </div>
    </Shell>
  );
}

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-sm tracking-[0.16em] text-sage">{title}</h2>
      <ul className="mt-3 divide-y divide-line">
        {items.map((item) => <li key={item} className="py-2 text-pine">{item}</li>)}
      </ul>
    </section>
  );
}
