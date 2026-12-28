import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { useDesk } from "@/lib/desk";
import { costOf, pricedHouse, serials } from "@/lib/neueklasse";
import { money } from "@/lib/catalog";

export const Route = createFileRoute("/workshop")({
  validateSearch: (search: Record<string, unknown>) => ({
    station: typeof search.station === "string" ? search.station : "",
  }),
  component: WorkshopPage,
});

function WorkshopPage() {
  const { station } = Route.useSearch();
  const quotes = useDesk((state) => state.quotes);
  const plan = pricedHouse("mini");
  const bill = costOf(plan);
  const hours = bill.cassettes * 2.7;
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">WORKSHOP</p>
        <h1 className="mt-2 display text-pine">
          {station === "3" ? "Licence" : station === "6" ? "Production cell" : station === "7" ? "Shop trial" : "Wall schedule"}
        </h1>
        <nav className="mt-6 flex flex-wrap gap-3 text-sm">
          <a href="/workshop" className="text-pine">Schedule</a>
          <a href="/workshop?station=3" className="text-pine">Licence</a>
          <a href="/workshop?station=6" className="text-pine">Cell</a>
          <a href="/workshop?station=7" className="text-pine">Trials</a>
        </nav>
        {station === "3" ? (
          <p className="mt-6 max-w-2xl text-sage">
            The Mini schedule is {bill.cassettes} Neueklasse cassettes and about {hours.toFixed(1)} hours at the catalogue rates, {money(bill.total)} as a cassette estimate. No licence is signed. A partner batch is not an accepted run until inspection and cost are both on a record.
          </p>
        ) : null}
        {station === "6" ? (
          <ul className="mt-6 grid gap-2">
            {quotes.map((quote) => (
              <li key={quote.id} className="border border-line px-3 py-2 text-sm">
                {quote.id} · {quote.status} · {quote.floor ?? "not on the floor"}
              </li>
            ))}
          </ul>
        ) : null}
        {station === "7" ? (
          <Trial />
        ) : null}
        {!station ? (
          <ul className="mt-6 grid gap-1 text-sm">
            {serials(plan).map((item) => (
              <li key={item.id} className="flex justify-between border-b border-line py-2">
                <span>{item.id}</span>
                <span className="text-sage">{item.code} · {item.wall} {item.bay}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Shell>
  );
}

function Trial() {
  return (
    <form
      className="mt-6 grid max-w-md gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const started = Number(data.get("started") || 0);
        const passed = Number(data.get("passed") || 0);
        const note = started > 0 ? `${Math.round((100 * passed) / started)}% first pass of ${started}. Practice record only.` : "Enter a started count.";
        event.currentTarget.querySelector("output")?.replaceChildren(note);
      }}
    >
      <label className="text-sm text-sage">Started<input name="started" type="number" min={0} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink" /></label>
      <label className="text-sm text-sage">Passed<input name="passed" type="number" min={0} className="mt-1 w-full border border-line bg-paper px-3 py-2 text-ink" /></label>
      <button className="bg-pine px-3 py-2 text-sm text-cream" type="submit">Record the practice yield</button>
      <output className="text-sm text-pine" />
    </form>
  );
}
