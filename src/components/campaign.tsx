import { useEffect, useMemo, useState } from "react";
import { advisor, events, gate, initial, modes, replay, reference, tasks, tools } from "@/lib/nk/campaign.mjs";
import { HouseBuild } from "@/components/house-build";
import { squareHome } from "@/lib/neueklasse";

type Decision = {
  limit: number;
  price: number;
  marketing: number;
  quality: number;
  buffer: number;
  ot: number;
  invest: string;
};

type Shop = {
  mode: string;
  m: number;
  cash: number;
  stock: number;
  rep: number;
  sold: number;
  profit: number;
  badges: string[];
  assets: Record<string, number>;
};

type Row = {
  period: string;
  eventName: string;
  sold: number;
  profit: number;
  cash: number;
  fill: number;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const KEY = "jh.campaign.1";

function cents(value: number) {
  const sign = value < 0 ? "−" : "";
  return `${sign}J$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function monthName(index: number) {
  return `${MONTHS[index % 12]} ${2027 + Math.floor(index / 12)}`;
}

function blank(mode: string) {
  const shop = initial(mode) as Shop;
  return { shop, draft: advisor(shop) as Decision, rows: [] as Row[] };
}

export function Campaign({ title }: { title: string }) {
  const [mode, setMode] = useState("studio");
  const [shop, setShop] = useState<Shop>(() => initial("studio") as Shop);
  const [draft, setDraft] = useState<Decision>(() => advisor(initial("studio")) as Decision);
  const [rows, setRows] = useState<Row[]>([]);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [solved, setSolved] = useState<number[]>([]);
  const ended = shop.m >= 36 || shop.cash < 0;
  const event = events[shop.m] as [string, string] | undefined;
  const openTools = (tools as [string, string, number, string][]).filter((tool) => gate(shop, tool[0]) === "");

  const bench = useMemo(() => (replay("studio", reference) as { s: Shop }).s, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as { mode?: string; decisions?: Decision[]; solved?: number[] } | null;
      if (saved?.mode && Array.isArray(saved.decisions)) {
        const played = replay(saved.mode, saved.decisions) as { s: Shop; turns: { row: Row }[] };
        setMode(saved.mode);
        setShop(played.s);
        setRows(played.turns.map((turn) => turn.row));
        if (played.s.m < 36 && played.s.cash >= 0) setDraft(advisor(played.s) as Decision);
        setSolved(Array.isArray(saved.solved) ? saved.solved : []);
      }
    } catch {
      localStorage.removeItem(KEY);
    } finally {
      setReady(true);
    }
  }, []);

  function persist(nextMode: string, decisions: Decision[], nextSolved = solved) {
    localStorage.setItem(KEY, JSON.stringify({ mode: nextMode, decisions, solved: nextSolved }));
  }

  function reset(nextMode: string) {
    const fresh = blank(nextMode);
    setMode(nextMode);
    setShop(fresh.shop);
    setDraft(fresh.draft);
    setRows([]);
    setNotice("");
    persist(nextMode, []);
  }

  function closeMonth() {
    if (!ready) return;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as { decisions?: Decision[] } | null;
      const history = [...(saved?.decisions ?? []), draft];
      const played = replay(mode, history) as { s: Shop; turns: { row: Row }[] };
      const last = played.turns.at(-1)?.row;
      setShop(played.s);
      setRows(played.turns.map((item) => item.row));
      setNotice(last ? `${last.period}: shipped ${last.sold}, result ${cents(last.profit)}.` : "");
      if (played.s.m < 36 && played.s.cash >= 0) setDraft(advisor(played.s) as Decision);
      persist(mode, history);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "That decision is not allowed.");
    }
  }

  function check(index: number) {
    const task = (tasks as [string, string, number, string][])[index];
    const value = Number(answers[index]);
    if (answers[index]?.trim() && Math.abs(value - task[2]) < 0.005) {
      const next = solved.includes(index) ? solved : [...solved, index];
      setSolved(next);
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}") as { mode?: string; decisions?: Decision[] };
      persist(saved.mode || mode, saved.decisions || [], next);
      setNotice(`Correct. ${task[3]}`);
    } else {
      setNotice(task[3]);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs tracking-[0.22em] text-sage">TRAINING</p>
      <h1 className="mt-2 max-w-3xl display text-pine">{title}</h1>
      <p className="mt-4 max-w-2xl text-sage">
        Thirty-six months from the source campaign. The board in the sum is now the Graham’s 2×4×16 at J$2,317.50, not the old J$2,066.99. Greenwood’s same stick is J$2,795 and is not in the sum. The reference run closes at {cents(bench.cash)} after shipping {bench.sold.toLocaleString("en-US")} Neueklasse cassettes. This does not place an order or spend real money.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {Object.entries(modes as Record<string, (string | number)[]>).map(([key, spec]) => (
          <button key={key} type="button" onClick={() => reset(key)} className={`px-3 py-2 text-sm ${mode === key ? "bg-pine text-cream" : "border border-line text-sage"}`}>
            {String(spec[0])}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Month" value={ended ? "Closed" : monthName(shop.m)} />
        <Stat label="Cash" value={cents(shop.cash)} />
        <Stat label="Shipped" value={shop.sold.toLocaleString("en-US")} />
        <Stat label="Reputation" value={String(shop.rep)} />
      </div>
      <div className="mt-8">
        <HouseBuild plan={squareHome(Math.min(10, 1 + Math.floor(shop.m / 4)), "On the bench", "growing")} />
        <p className="mt-3 text-sm text-sage">
          Month {shop.m + 1} has {Math.min(10, 1 + Math.floor(shop.m / 4))} bays standing on each wall. The rest of the year is still on the bench. Drag to walk around what has been built.
        </p>
      </div>
      {event && !ended ? (
        <article className="mt-8 border border-line bg-paper p-5">
          <p className="text-xs tracking-[0.16em] text-brass">{monthName(shop.m).toUpperCase()}</p>
          <h2 className="mt-2 text-3xl text-pine">{event[0]}</h2>
          <p className="mt-3 max-w-2xl text-sage">{event[1]}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Selling price index">
              <input type="number" min={85} max={120} value={draft.price} onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2" />
            </Field>
            <Field label="Panels to start">
              <input type="number" min={0} max={230} value={draft.limit} onChange={(event) => setDraft({ ...draft, limit: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2" />
            </Field>
            <Field label="Marketing">
              <select value={draft.marketing} onChange={(event) => setDraft({ ...draft, marketing: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2">
                <option value={0}>None</option>
                <option value={20000}>J$20,000</option>
                <option value={65000}>J$65,000</option>
                <option value={120000}>J$120,000</option>
              </select>
            </Field>
            <Field label="Inspection">
              <select value={draft.quality} onChange={(event) => setDraft({ ...draft, quality: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2">
                <option value={0}>Ordinary</option>
                <option value={1}>Closer</option>
                <option value={2}>Full</option>
              </select>
            </Field>
            <Field label="Board buffer">
              <select value={draft.buffer} onChange={(event) => setDraft({ ...draft, buffer: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2">
                <option value={0}>None</option>
                <option value={40}>40 boards</option>
                <option value={120}>120 boards</option>
              </select>
            </Field>
            <Field label="Overtime hours">
              <select value={draft.ot} onChange={(event) => setDraft({ ...draft, ot: Number(event.target.value) })} className="mt-1 w-full border border-line bg-cream px-3 py-2">
                <option value={0}>None</option>
                <option value={48}>48</option>
                <option value={96}>96</option>
              </select>
            </Field>
            <Field label="Buy a tool">
              <select value={draft.invest} onChange={(event) => setDraft({ ...draft, invest: event.target.value })} className="mt-1 w-full border border-line bg-cream px-3 py-2">
                <option value="">No purchase</option>
                {openTools.map((tool) => (
                  <option key={tool[0]} value={tool[0]}>
                    {tool[1]} · {cents(tool[2])}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={closeMonth} disabled={!ready} className="bg-pine px-4 py-3 text-sm text-cream">Close the month</button>
            <button type="button" onClick={() => setDraft(advisor(shop) as Decision)} className="border border-line px-4 py-3 text-sm text-pine">Use the reference decision</button>
          </div>
        </article>
      ) : (
        <article className="mt-8 border border-line bg-paper p-5">
          <h2 className="text-3xl text-pine">{shop.cash < 0 ? "The cash ran out." : "Three years are closed."}</h2>
          <p className="mt-3 text-sage">Result {cents(shop.profit)}. Closing cash {cents(shop.cash)}. The studio reference closes at {cents(bench.cash)}.</p>
          <button type="button" onClick={() => reset(mode)} className="mt-5 bg-pine px-4 py-3 text-sm text-cream">Start again</button>
        </article>
      )}
      {notice ? <p className="mt-4 text-sm text-pine">{notice}</p> : null}
      {shop.badges.length ? <p className="mt-3 text-sm text-sage">Badges: {shop.badges.join(" · ")}</p> : null}
      <ul className="mt-8 grid gap-2">
        {rows.slice(-8).reverse().map((row) => (
          <li key={row.period} className="flex flex-wrap justify-between gap-2 border-b border-line py-2 text-sm">
            <span>{row.period} · {row.eventName}</span>
            <span className="text-sage">{row.sold} shipped · {row.fill}% filled · {cents(row.cash)}</span>
          </li>
        ))}
      </ul>
      <section className="mt-12">
        <h2 className="text-3xl text-pine">Nine checks from the reference company</h2>
        <p className="mt-2 max-w-2xl text-sm text-sage">These use the published reference figures, not the month you just closed. {solved.length} of 9 solved.</p>
        <div className="mt-6 grid gap-4">
          {(tasks as [string, string, number, string][]).map((task, index) => (
            <article key={task[0]} className="border border-line p-4">
              <h3 className="text-xl text-pine">{task[0]}</h3>
              <p className="mt-2 text-sm text-sage">{task[1]}</p>
              {solved.includes(index) ? (
                <p className="mt-3 text-sm text-pine">Solved.</p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input value={answers[index] ?? ""} onChange={(event) => setAnswers({ ...answers, [index]: event.target.value })} className="w-40 border border-line bg-paper px-3 py-2" inputMode="decimal" />
                  <button type="button" onClick={() => check(index)} className="border border-line px-3 py-2 text-sm">Check</button>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-paper p-4">
      <p className="text-sm text-sage">{label}</p>
      <p className="mt-1 font-serif text-2xl text-pine">{value}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm text-sage">
      {label}
      {children}
    </label>
  );
}
