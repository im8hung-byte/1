import { createFileRoute } from "@tanstack/react-router";
import { StageBoard } from "@/components/stage-board";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/customer")({
  validateSearch: (search: Record<string, unknown>) => ({ step: Number(search.step) || 0 }),
  component: Page,
});

function Page() {
  const { step } = Route.useSearch();
  return <Shell><div className="mx-auto max-w-6xl px-5 py-12"><StageBoard step={step} seat="Customer" /></div></Shell>;
}
