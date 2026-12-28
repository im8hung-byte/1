import { createFileRoute } from "@tanstack/react-router";
import { PanelBoard } from "@/components/panel-board";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/tower")({
  validateSearch: (search: Record<string, unknown>) => ({
    practice: search.practice === "1" || search.practice === 1 ? "1" : "",
  }),
  component: TowerPage,
});

function TowerPage() {
  const { practice } = Route.useSearch();
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PANEL CONTROL</p>
        <h1 className="mt-2 display text-pine">Serials for the Mini wall.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Inspect, rack, hold, or sign a practice load. {practice ? "Practice mode. " : ""}A signature here does not dispatch a real load and does not open a carrier booking.
        </p>
        <div className="mt-8">
          <PanelBoard practice={practice === "1"} />
        </div>
      </div>
    </Shell>
  );
}
