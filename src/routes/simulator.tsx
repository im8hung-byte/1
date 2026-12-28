import { createFileRoute } from "@tanstack/react-router";
import { Campaign } from "@/components/campaign";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/simulator")({ component: SimulatorPage });

function SimulatorPage() {
  return (
    <Shell>
      <Campaign title="Run the factory for thirty-six months." />
    </Shell>
  );
}
