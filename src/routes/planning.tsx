import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { PlanningPage } from "@/routes/desk.planning";
import { currentUser, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/planning")({ component: Page });

function Page() {
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const role = currentUser({ users, sessionId })?.role;
  const allowed = role === "founder" || role === "staff";
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PLANNING</p>
        <h1 className="mt-2 display text-pine">The 145 Neueklasse cassettes.</h1>
        {allowed ? (
          <div className="mt-8">
            <PlanningPage />
          </div>
        ) : (
          <p className="mt-4 max-w-xl text-sage">
            The hosted /planning address was not live. The register is here for founder and staff. <Link to="/login" className="text-pine">Sign in</Link>.
          </p>
        )}
      </div>
    </Shell>
  );
}
