import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/ops")({ component: Page });

function Page() {
  const [brief, setBrief] = useState("Site, parish, and what the wall has to do.");
  useEffect(() => {
    const saved = localStorage.getItem("jh.ops.1");
    if (saved) setBrief(saved);
  }, []);
  useEffect(() => {
    localStorage.setItem("jh.ops.1", brief);
  }, [brief]);
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">PROJECT DESK</p>
        <h1 className="mt-2 display text-pine">A brief stays on this page until you copy it.</h1>
        <textarea value={brief} onChange={(event) => setBrief(event.target.value)} className="mt-6 h-40 w-full border border-line bg-paper p-3 text-sm" />
        <button
          type="button"
          className="mt-3 bg-pine px-3 py-2 text-sm text-cream"
          onClick={() => {
            const blob = new Blob([brief], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "brief.txt";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          Download the brief
        </button>
      </div>
    </Shell>
  );
}
