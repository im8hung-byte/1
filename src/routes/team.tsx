import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/team")({ component: Page });

const DUTIES = [
  ["Customer", "Plan a wall. Send a request. See only your own."],
  ["Staff", "Estimate, produce, dispatch, and check."],
  ["Founder", "Price, collection, release, and every rule."],
];

function Page() {
  const users = useDesk((state) => state.users ?? []);
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">SEATS</p>
        <h1 className="display mt-3 text-pine">Who has a seat.</h1>
        <ul className="mt-10 divide-y divide-line">
          {DUTIES.map(([role, note]) => (
            <li key={role} className="flex items-baseline justify-between gap-6 py-5">
              <span className="text-3xl text-pine">{role}</span>
              <span className="text-sm text-sage">{note}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-8 divide-y divide-line">
          {users.length ? users.map((user) => (
            <li key={user.id} className="py-3 text-sm text-pine">{user.name} · {user.role}</li>
          )) : <li className="py-3 text-sm text-sage">No account yet. The first one is the founder.</li>}
        </ul>
        <Link to="/desk/people" className="mt-8 inline-block text-sm text-pine">Add a seat on the desk</Link>
      </div>
    </Shell>
  );
}
