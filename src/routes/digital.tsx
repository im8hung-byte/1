import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import review from "@/lib/nk/digital-review.json";

export const Route = createFileRoute("/digital")({ component: Page });

type Check = { label: string; status: string; next?: string };
type Division = { name: string; weight: number; earned: number; checks: Check[] };

function Page() {
  const body = review as { at: string; score: number; passed: number; total: number; divisions: Division[] };
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">DIGITAL</p>
        <h1 className="mt-2 display text-pine">{body.passed} of {body.total} checks. Score {body.score}.</h1>
        <p className="mt-4 max-w-2xl text-sage">Recorded {body.at}. This page shows that record. It does not claim the suite was run again on this server. No card is taken here. The books are settled by the founder.</p>
        <ul className="mt-8 grid gap-4">
          {body.divisions.map((division) => (
            <li key={division.name} className="border border-line bg-paper p-4">
              <h2 className="text-2xl text-pine">{division.name}</h2>
              <p className="text-sm text-sage">{division.earned} of {division.weight}</p>
              <ul className="mt-3 grid gap-1 text-sm">
                {division.checks.map((check) => (
                  <li key={check.label}>
                    <span className="text-pine">{check.status}.</span> {check.label}
                    {check.next ? <span className="text-sage"> — {check.next}</span> : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
