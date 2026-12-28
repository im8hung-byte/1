import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { Construct } from "@/components/house-build";

export const Route = createFileRoute("/build")({ component: BuildPage });

function BuildPage() {
  return (
    <Shell>
      <Construct />
    </Shell>
  );
}
