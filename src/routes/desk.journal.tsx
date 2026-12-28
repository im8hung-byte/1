import { createFileRoute } from "@tanstack/react-router";
import { useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/journal")({ component: JournalPage });

function JournalPage() {
  const events = useDesk((state) => state.events);
  return (
    <div>
      <p className="mb-4 text-sm text-sage">The last moves on this desk. Kept in this browser.</p>
      <ol className="grid gap-2">
        {events.map((event) => (
          <li key={event.at + event.text} className="grid gap-1 border-b border-line py-3 text-sm md:grid-cols-[180px_1fr]">
            <time className="text-sage">{event.at.slice(0, 16).replace("T", " ")}</time>
            <span className="text-ink">{event.text}</span>
          </li>
        ))}
      </ol>
      {events.length === 0 ? <p className="text-sm text-sage">The journal is empty.</p> : null}
    </div>
  );
}
