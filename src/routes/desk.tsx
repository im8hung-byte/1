import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { DeskNav, Shell } from "@/components/shell";
import { currentUser, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk")({ component: DeskLayout });

function DeskLayout() {
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const user = currentUser({ users, sessionId });

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-xs tracking-[0.22em] text-sage">DESK</p>
        <h1 className="display mt-3 text-pine">The shop, on one table.</h1>
        <p className="mt-2 max-w-xl text-sm text-sage">The record is shared. Another signed-in seat sees the same orders.</p>
        {!user ? (
          <p className="mt-6 text-sage">
            The desk is closed until you sign in.{" "}
            <Link to="/enter" className="text-pine">
              Enter
            </Link>
          </p>
        ) : user.role === "customer" ? (
          <p className="mt-6 text-sage">
            A customer does not open the desk.{" "}
            <Link to="/account" className="text-pine">
              Your requests
            </Link>
          </p>
        ) : (
          <div className="mt-6">
            <p className="mb-4 text-sm text-sage">
              {user.name} · {user.role}
            </p>
            <DeskNav />
            <Outlet />
          </div>
        )}
      </div>
    </Shell>
  );
}
