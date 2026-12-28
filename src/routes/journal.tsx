import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/journal")({ component: Page });

function Page() {
  const events = useDesk((state) => state.events);
  const [query, setQuery] = useState("");
  const shown = events.filter((event) => event.text.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">JOURNAL</p>
        <h1 className="display mt-3 text-pine">What has been recorded.</h1>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter the record" className="mt-8 w-full border-b border-line bg-transparent py-3 text-lg outline-none" />
        <ul className="mt-6 divide-y divide-line text-sm">
          {shown.map((event) => (
            <li key={event.at + event.text} className="py-3">
              <span className="text-sage">{event.at.slice(0, 16).replace("T", " ")}</span>
              <span className="mt-1 block text-pine">{event.text}</span>
            </li>
          ))}
        </ul>
        {shown.length === 0 ? <p className="mt-6 text-sage">{events.length ? "Nothing matches." : "The book is quiet. A request, a fit, or a rule will write the first line."}</p> : null}
      </div>
    </Shell>
  );
}
