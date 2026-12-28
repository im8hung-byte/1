import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/builder-brief")({ component: Page });

const CHECKS = [
  "Clear width, height, and both ends.",
  "Where the door opens, and where the light comes in.",
  "Access: clear, narrow, steep, or no unloading equipment.",
  "The cassette estimate is not the installed price.",
  "The roof is added on top. It does not cut an upper cassette or a lower one. It brings its own side enclosures. The zinc laps two grooves on both sides.",
  "The floor, if selected, is the same cassette. One ply sheet, square-edged and flush across the whole of it, so the next one meets it level. The bolts stay in the edge.",
  "The parish authority is named before anyone treats this as a permit.",
];

function Page() {
  const [marks, setMarks] = useState<boolean[]>(() => CHECKS.map(() => false));
  const [note, setNote] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jh.brief.1") || "null") as { marks?: boolean[]; note?: string } | null;
      if (saved?.marks?.length === CHECKS.length) setMarks(saved.marks);
      if (typeof saved?.note === "string") setNote(saved.note);
    } catch { localStorage.removeItem("jh.brief.1"); }
  }, []);
  useEffect(() => {
    localStorage.setItem("jh.brief.1", JSON.stringify({ marks, note }));
  }, [marks, note]);
  const done = marks.filter(Boolean).length;

  function download() {
    const body = [`Builder brief`, `${done} of ${CHECKS.length} checked`, "", ...CHECKS.map((item, index) => `${marks[index] ? "[x]" : "[ ]"} ${item}`), "", note].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "builder-brief.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">BUILDER</p>
        <h1 className="display mt-3 text-pine">What a builder is asked to check.</h1>
        <p className="mt-4 text-sage">{done} of {CHECKS.length}. A tick is a note on this browser. It is not an inspection.</p>
        <ul className="mt-8 divide-y divide-line">
          {CHECKS.map((item, index) => (
            <li key={item}>
              <label className="flex items-start gap-4 py-4 text-lg text-pine">
                <input
                  type="checkbox"
                  checked={marks[index]}
                  onChange={() => setMarks((current) => current.map((value, i) => (i === index ? !value : value)))}
                  className="mt-1.5 h-4 w-4 accent-pine"
                />
                {item}
              </label>
            </li>
          ))}
        </ul>
        <label className="mt-6 block text-sm text-sage">
          Site note
          <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={4} className="mt-2 w-full border border-line bg-paper p-3 text-ink" />
        </label>
        <button type="button" onClick={download} className="mt-4 bg-pine px-4 py-3 text-sm text-cream">Download the brief</button>
      </div>
    </Shell>
  );
}
