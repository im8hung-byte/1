import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DeskNav, Shell } from "@/components/shell";
import { currentUser, useDesk } from "@/lib/desk";
import { ruleOn } from "@/lib/rules";
import { PRICE_SCALE } from "@/lib/scale";

export const Route = createFileRoute("/desk")({ component: DeskLayout });

function PriceScale() {
  const scale = useDesk((state) => state.priceScale ?? PRICE_SCALE.base);
  const setPriceScale = useDesk((state) => state.setPriceScale);
  const switches = useDesk((state) => state.switches);
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const user = currentUser({ users, sessionId });
  const allowed = user?.role === "founder" || (user?.role === "staff" && ruleOn(switches, "deputy"));
  const [error, setError] = useState("");

  return (
    <div className="mb-6 max-w-xl border border-line bg-paper p-4">
      <p className="text-sm text-pine">Price scale {scale}. At 100 the counted price does not move.</p>
      <input
        className="mt-3 w-full"
        type="range"
        min={PRICE_SCALE.min}
        max={PRICE_SCALE.max}
        step={PRICE_SCALE.step}
        value={scale}
        disabled={!allowed}
        onChange={(event) => setError(setPriceScale(Number(event.target.value)))}
      />
      <p className="mt-2 text-sm text-sage">
        {allowed
          ? "The cassette price moves with this mark. Tubes, the gutter, and the drop stay at their shelf prices."
          : "Staff can move this only while deputy is on. Until then the price does not move."}
      </p>
      {error ? <p className="mt-2 text-sm text-brass">{error}</p> : null}
    </div>
  );
}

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
            <PriceScale />
            <Outlet />
          </div>
        )}
      </div>
    </Shell>
  );
}
