const STAGES = [
  ["Enquiry", "Enquiry received and reviewed", "No release assumed", "No settlement assumption"],
  ["Quote", "Offer presented", "Planning only", "Quote economics"],
  ["Acceptance", "Offer accepted in the scenario", "Eligible for the floor", "Accepted order record"],
  ["Production", "Status as production begins", "Production register", "Cost tracking"],
  ["Rework", "Status while a correction is required", "Rework record", "Rework cost"],
  ["Inspection", "Inspection result visible", "Traceability", "Quality evidence"],
  ["Dispatch", "Dispatch state", "Load status", "Dispatch accounting"],
  ["Delivery", "Delivery state", "Delivery confirmation", "Delivery record"],
  ["Service", "Service case", "After-sales follow-up", "Service reconciliation"],
] as const;

export function StageBoard({ step, seat }: { step: number; seat: string }) {
  const index = Math.min(8, Math.max(0, step));
  const stage = STAGES[index];
  return (
    <div>
      <p className="text-xs tracking-[0.22em] text-sage">{seat.toUpperCase()}</p>
      <h1 className="mt-2 display text-pine">
        {index + 1}. {stage[0]}
      </h1>
      <p className="mt-4 max-w-xl text-sage">This is a practice view. Moving a stage does not write a live order, a payment, or a release.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Note title="Customer and sales" body={stage[1]} />
        <Note title="Factory" body={stage[2]} />
        <Note title="Finance" body={stage[3]} />
      </div>
      <ol className="mt-8 flex flex-wrap gap-2">
        {STAGES.map((item, itemIndex) => (
          <li key={item[0]}>
            <a
              href={`?step=${itemIndex}`}
              className={`inline-block border px-3 py-2 text-sm ${itemIndex === index ? "border-pine bg-pine text-cream" : "border-line text-sage"}`}
            >
              {itemIndex + 1} {item[0]}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Note({ title, body }: { title: string; body: string }) {
  return (
    <section className="border-t border-line pt-3">
      <h2 className="text-xl text-pine">{title}</h2>
      <p className="mt-2 text-sm text-sage">{body}</p>
    </section>
  );
}
