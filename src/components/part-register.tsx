import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useDesk } from "@/lib/desk";
import { quotesBW } from "@/lib/nk/engine.mjs";
import { parts as sourceParts } from "@/lib/nk/parts.mjs";
import { ruleOn } from "@/lib/rules";
import { cassetteCost, CASSETTES, WORKS, worksByCode, WORKS_UNTIL, type WorksLine } from "@/lib/works";
import { binFor, marketFor } from "@/lib/supplies";

type Part = [string, string, string, string, string, string];
type Offer = { vendor: string; qty: number; cost: number; extra: number; until: string };
type Book = Record<string, Offer[]>;

const PARTS = sourceParts as Part[];
const KEY = "jh.offers.1";
const HEAD = ["Code", "Name", "Family", "Basis", "Unit", "Specification", "Quantity", "Vendor", "JMD unit", "Freight and tax", "Valid through"];

function cell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Jamaica" }).format(new Date());
}

function line(part: Part, offer?: Partial<Offer>) {
  const values = [
    ...part,
    offer?.qty !== undefined ? String(offer.qty) : "",
    offer?.vendor ?? "",
    offer?.cost !== undefined ? String(offer.cost) : "",
    offer?.extra !== undefined ? String(offer.extra) : "",
    offer?.until ?? "",
  ];
  return values.map(cell).join(",");
}

export function PartRegister() {
  const [book, setBook] = useState<Book>({});
  const [code, setCode] = useState(PARTS[0][0]);
  const [vendor, setVendor] = useState("");
  const [qty, setQty] = useState("1");
  const [cost, setCost] = useState("");
  const [extra, setExtra] = useState("0");
  const [until, setUntil] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const stamp = today();
  const released = ruleOn(useDesk((state) => state.switches), "supplier");
  const made = worksByCode();

  function liveOffers(code: string) {
    const typed = (book[code] ?? []).filter((offer) => offer.until >= stamp);
    if (typed.length) return typed;
    const works = made[code] as WorksLine | undefined;
    if (works) return [{ vendor: works.vendor, qty: 1, cost: works.cost, extra: 0, until: WORKS_UNTIL }];
    const bought = binFor(code);
    if (bought) return [{ vendor: `Not signed · ${bought.seller}`, qty: 1, cost: bought.price, extra: 0, until: WORKS_UNTIL }];
    const market = marketFor(code);
    return market ? [{ vendor: `${market.seller ?? "Home Depot"} ×3 · not a Jamaican quote`, qty: 1, cost: market.price, extra: 0, until: "2026-12-28" }] : [];
  }

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as Book | null;
      if (saved && typeof saved === "object") setBook(saved);
    } catch {
      localStorage.removeItem(KEY);
    }
  }, []);

  const current = useMemo(() => PARTS.filter((part) => liveOffers(part[0]).length > 0).length, [book, stamp]);
  const worksCount = PARTS.filter((part) => made[part[0]]).length;
  const unsignedCount = PARTS.filter((part) => !made[part[0]] && binFor(part[0])).length;
  const marketCount = PARTS.filter((part) => !made[part[0]] && !binFor(part[0]) && marketFor(part[0])).length;
  const openCount = PARTS.length - worksCount - unsignedCount - marketCount;
  const shown = PARTS.filter((part) => `${part[0]} ${part[1]} ${part[2]} ${part[5]}`.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = PARTS.find((part) => part[0] === code) ?? PARTS[0];

  function save(next: Book, message: string) {
    setBook(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    const live = PARTS.filter((part) => {
      const typed = (next[part[0]] ?? []).some((offer) => offer.until >= stamp);
      return typed || Boolean(made[part[0]]) || Boolean(binFor(part[0])) || Boolean(marketFor(part[0]));
    }).length;
    setNotice(`${message} ${live} of 38 lines are current.`);
  }

  function addOffer(event: FormEvent) {
    event.preventDefault();
    try {
      const csv = [HEAD.map(cell).join(","), line(selected, { vendor: vendor.trim(), qty: Number(qty), cost: Number(cost), extra: Number(extra), until })].join("\n");
      const result = quotesBW(csv, book, PARTS) as { next: Book; added: number };
      save(result.next, "Offer kept in this browser.");
      setVendor("");
      setCost("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "That offer was refused.");
    }
  }

  function onFile(file: File | undefined) {
    if (!file) return;
    file.text().then((text) => {
      try {
        const result = quotesBW(text, book, PARTS) as { next: Book; added: number };
        save(result.next, `${result.added} line${result.added === 1 ? "" : "s"} read.`);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "That file was refused.");
      }
    }).catch(() => setNotice("That file could not be read."));
  }

  function download(filled: boolean) {
    const rows = [HEAD.map(cell).join(",")];
    for (const part of PARTS) {
      const offers = filled ? book[part[0]] ?? [] : [];
      if (!offers.length) rows.push(line(part));
      else offers.forEach((offer) => rows.push(line(part, offer)));
    }
    const url = URL.createObjectURL(new Blob([rows.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filled ? "Offers.csv" : "RFQ-38.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section id="buy" className="mt-12">
      <p className="text-xs tracking-[0.18em] text-sage">38 LINES</p>
      <h2 className="mt-2 display text-pine">The purchasing register.</h2>
      <p className="mt-3 max-w-2xl text-sage">
        These are the 38 lines a Neueklasse cassette is made from. {worksCount} have a works cost. {unsignedCount} more have a published Jamaican price that is not signed. {marketCount} have a foreign shelf price, times three, at the Bank of Jamaica selling rate. Eighteen of those are Home Depot. The numbered tag is Uline. {openCount === 0 ? "None of the 38 is without a figure." : `${openCount} still have no price.`} A line you type replaces any of them. Supplier prices are {released ? "released, so a current line may be cited" : "not released. The works costs stay visible and are not a quote"}. {current} of 38 are current in this browser.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {CASSETTES.map((cassette) => (
          <div key={cassette.name} className="border border-line bg-paper p-4">
            <p className="text-pine">{cassette.name}</p>
            <p className="mt-1 text-2xl">J${cassetteCost(cassette.parts).toLocaleString("en-JM", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            <p className="mt-1 text-sm text-sage">Named buys only. Open lines are not in this figure.</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-pine">{notice}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="border border-line px-3 py-2 text-sm" onClick={() => download(false)}>Export the 38-line request</button>
        <button type="button" className="border border-line px-3 py-2 text-sm" onClick={() => download(true)}>Export the comparison</button>
        <label className="border border-line px-3 py-2 text-sm">
          Read a completed request
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(event) => onFile(event.target.files?.[0])} />
        </label>
      </div>
      <form className="mt-6 grid gap-3 border border-line bg-paper p-4 sm:grid-cols-2" onSubmit={addOffer}>
        <label className="text-sm text-sage sm:col-span-2">
          Line
          <select value={selected[0]} onChange={(event) => setCode(event.target.value)} className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink">
            {PARTS.map((part) => (
              <option key={part[0]} value={part[0]}>{part[0]} · {part[1]}</option>
            ))}
          </select>
        </label>
        <p className="text-sm text-sage sm:col-span-2">{selected[5]} · {selected[3]} {selected[4]} · {selected[2]}</p>
        <label className="text-sm text-sage">Supplier and reference<input value={vendor} onChange={(event) => setVendor(event.target.value)} required className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" /></label>
        <label className="text-sm text-sage">Quantity<input value={qty} onChange={(event) => setQty(event.target.value)} inputMode="decimal" required className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" /></label>
        <label className="text-sm text-sage">Price per unit, JMD<input value={cost} onChange={(event) => setCost(event.target.value)} inputMode="decimal" required className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" /></label>
        <label className="text-sm text-sage">Freight and tax for the lot<input value={extra} onChange={(event) => setExtra(event.target.value)} inputMode="decimal" required className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" /></label>
        <label className="text-sm text-sage">Valid through<input type="date" value={until} onChange={(event) => setUntil(event.target.value)} required className="mt-1 w-full border border-line bg-cream px-3 py-2 text-ink" /></label>
        <div className="flex items-end">
          <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream">Add the offer</button>
        </div>
      </form>
      <label className="mt-6 block text-sm text-sage">
        Find a line
        <input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full max-w-md border border-line bg-paper px-3 py-2 text-ink" />
      </label>
      <ul className="mt-4 grid gap-2">
        {shown.map((part) => {
          const offers = liveOffers(part[0]);
          const typed = (book[part[0]] ?? []).some((offer) => offer.until >= stamp);
          const bought = binFor(part[0]);
          const market = marketFor(part[0]);
          const basis = typed ? undefined : made[part[0]]?.basis ?? (bought ? `${bought.ref} ${bought.onHand} on hand. The rest of an order is made then.` : market?.ref);
          return (
            <li key={part[0]} className="border border-line px-3 py-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-pine">{part[0]} · {part[1]}</span>
                <span className="text-sage">{offers.length ? (typed ? "Your offer" : made[part[0]] ? "Works cost" : bought ? "Not signed" : "Market ×3") : "No price"}</span>
              </div>
              <p className="mt-1 text-sage">{part[5]}</p>
              {basis ? <p className="mt-1 text-sage">{basis}</p> : null}
              {offers.map((offer) => (
                <p key={`${offer.vendor}-${offer.until}`} className="mt-1 text-ink">
                  {offer.vendor} · J${offer.cost.toLocaleString("en-US")} · lot {offer.qty} · through {offer.until}
                  {offer.until < stamp ? " · expired" : ""}
                </p>
              ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
