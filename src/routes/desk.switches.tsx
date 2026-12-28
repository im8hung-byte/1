import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FounderBoard } from "@/components/founder-board";
import { clearBook, importBook } from "@/lib/book";
import { setApplyingBook, setBookVersion } from "@/lib/book-channel";
import { currentUser, useDesk } from "@/lib/desk";

export const Route = createFileRoute("/desk/switches")({ component: SwitchesPage });

function applyBook(bookJson: string, version: number) {
  const seat = useDesk.getState();
  setApplyingBook(true);
  setBookVersion(version);
  useDesk.setState({ ...JSON.parse(bookJson), sessionId: seat.sessionId, sessionToken: seat.sessionToken });
  setApplyingBook(false);
}

function SwitchesPage() {
  const closePeriod = useDesk((state) => state.closePeriod);
  const token = useDesk((state) => state.sessionToken);
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const founder = currentUser({ users, sessionId })?.role === "founder";
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  function download() {
    const state = useDesk.getState();
    const book = {
      quotes: state.quotes, stock: state.stock, switches: state.switches, records: state.records ?? {},
      payments: state.payments ?? [], ledger: state.ledger, events: state.events, tickets: state.tickets ?? [],
      buys: state.buys ?? [], cash: state.cash ?? [], day: state.day, hands: state.hands, taxPercent: state.taxPercent,
      invoices: state.invoices ?? [], notice: "", planInput: state.planInput ?? {},
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(book, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "jacks-hill-book.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h1 className="display text-pine">Rules</h1>
      <p className="mt-3 max-w-2xl text-sage">The founder can turn any rule on without a file, and off again. The file is only a record.</p>
      {founder ? (
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="border border-line px-4 py-3 text-sm text-pine" onClick={download}>Back up the book</button>
          <label className="border border-line px-4 py-3 text-sm text-pine">
            Upload a book
            <input type="file" accept="application/json,.json" className="sr-only" onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file || !token) return;
              const result = await importBook({ data: { token, bookJson: await file.text() } });
              if (result.error) setMessage(result.error);
              else { applyBook(result.bookJson, result.version); setMessage("Book restored. Accounts were kept."); }
            }} />
          </label>
          <button type="button" className="border border-line px-4 py-3 text-sm text-sage" onClick={async () => {
            if (!token || !confirm("Clear the book? Orders, stock, files and rules return to the start. Accounts stay.")) return;
            const result = await clearBook({ data: { token } });
            if (result.error) setMessage(result.error);
            else { applyBook(result.bookJson, result.version); setMessage("Book cleared. Accounts were kept."); }
          }}>Clear the book</button>
        </div>
      ) : null}
      <form
        className="mt-6 flex flex-wrap items-end gap-3 border border-line bg-paper p-4"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(closePeriod(note));
          setNote("");
        }}
      >
        <label className="text-sm text-sage">
          Period note
          <input value={note} onChange={(event) => setNote(event.target.value)} className="mt-1 block border border-line bg-cream px-3 py-2 text-ink" />
        </label>
        <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">Close the period</button>
        {message ? <p className="text-sm text-sage">{message}</p> : null}
      </form>
      <div className="mt-8">
        <FounderBoard editable />
      </div>
    </div>
  );
}
