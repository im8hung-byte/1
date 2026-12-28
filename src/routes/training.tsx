import { createFileRoute } from "@tanstack/react-router";
import { Campaign } from "@/components/campaign";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/training")({ component: TrainingPage });

function TrainingPage() {
  return (
    <Shell>
      <Campaign title="Close a month in the shop." />
    </Shell>
  );
}
