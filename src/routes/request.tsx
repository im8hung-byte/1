import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Field, Shell, controlClass } from "@/components/shell";
import { HouseVolume, displayHouse } from "@/components/house-build";
import { CASSETTE_PHOTO, CASSETTE_SIZE, LAYOUTS, PANEL_NAMES, PARISHES, PIECE_USES, benchDays, money, planPieces, quotePlan, sellPrice, type PanelCode } from "@/lib/catalog";
import { usePlant } from "@/lib/plant";
import { currentUser, useDesk } from "@/lib/desk";
import { EDITION } from "@/lib/edition";

type Search = { layout?: string; from?: string; piece?: PanelCode; floor?: "ply" | "slab"; roof?: "1" };
const PIECE_CODES: PanelCode[] = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"];
const emptyPieces = (): Record<PanelCode, number> => ({ SO: 0, GL: 0, DR: 0, SV: 0, UP: 0, FL: 0, RF: 0 });

function drawnPieces(): Record<PanelCode, number> | null {
  if (typeof window === "undefined") return null;
  try {
    const data = JSON.parse(sessionStorage.getItem("jh.design.order") || "null") as Partial<Record<PanelCode, number>> | null;
    if (!data) return null;
    const pieces = emptyPieces();
    for (const code of PIECE_CODES) pieces[code] = Math.max(0, Math.min(24, Math.floor(Number(data[code] ?? 0))));
    return pieces;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/request")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    layout: typeof search.layout === "string" ? search.layout : undefined,
    from: search.from === "design" ? "design" : undefined,
    piece: PIECE_CODES.includes(search.piece as PanelCode) ? (search.piece as PanelCode) : undefined,
    floor: search.floor === "ply" ? "ply" : search.floor === "slab" ? "slab" : undefined,
    roof: search.roof === "1" ? "1" : undefined,
  }),
  component: RequestPage,
});

function RequestPage() {
  usePlant();
  const search = Route.useSearch();
  const intake = useDesk((state) => state.switches.intake);
  const addQuote = useDesk((state) => state.addQuote);
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const user = currentUser({ users, sessionId });
  const initial = LAYOUTS.some((item) => item.id === search.layout) ? search.layout! : "base";
  const drawn = search.from === "design" ? drawnPieces() : null;
  const seeded = drawn ?? (search.piece ? { ...emptyPieces(), [search.piece]: 1 } : null);
  const [layoutId, setLayoutId] = useState(initial);
  const [loose, setLoose] = useState(Boolean(seeded));
  const [pieces, setPieces] = useState(seeded ?? emptyPieces());
  const [shellFloor, setShellFloor] = useState<"slab" | "ply">(search.floor === "ply" ? "ply" : "slab");
  const shellRoof = !loose;
  const [offer, setOffer] = useState(false);
  const [copies, setCopies] = useState(1);
  const [name, setName] = useState("");
  const [parish, setParish] = useState("St Andrew");
  const [note, setNote] = useState("");
  const [slope, setSlope] = useState<"level" | "mild" | "steep">("mild");
  const [facing, setFacing] = useState("");
  const [access, setAccess] = useState<"road" | "track" | "carry">("track");
  const [sent, setSent] = useState("");
  const plan = loose ? planPieces(pieces) : quotePlan({ layoutId, copies, pieces, shellFloor, shellRoof });
  const days = plan ? benchDays(plan.byCode).days : 0;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!intake || !user || !name.trim() || !plan || !offer) return;
    const quoteId = addQuote({
      name: name.trim(),
      parish,
      layoutId: loose ? "pieces" : layoutId,
      copies: loose ? 1 : plan.copies,
      pieces: loose ? pieces : pieces,
      shellFloor: loose ? undefined : shellFloor,
      shellRoof: loose ? undefined : shellRoof,
      note: note.trim(),
      slope,
      facing: facing.trim(),
      access,
    });
    setSent(quoteId);
    setName("");
    setNote("");
  }

  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.22em] text-sage">REQUEST</p>
          <h1 className="mt-2 display text-pine">{loose ? "Ask for cassettes." : "Ask for a layout."}</h1>
          <p className="mt-4 text-sage">
            A house plan, or a quantity with no house behind it. A fence, an outdoor shower, a deck wall, or a few bays to add later. This records a request. It does not take a payment. Sending holds this price. A later move of the scale does not change it.
          </p>
          {!user ? (
            <p className="mt-6 border border-line bg-paper p-4 text-sm">
              Sign in before a request is written.{" "}
              <Link to="/enter" className="text-pine">
                Enter
              </Link>
            </p>
          ) : null}
          {!intake ? (
            <p className="mt-6 border border-line bg-paper p-4 text-sm">
              Intake is paused. Existing requests stay on the desk.
            </p>
          ) : null}
          {sent ? (
            <p className="mt-6 border border-pine bg-paper p-4 text-sm text-pine">
              Request {sent} is on the desk.
              <Link to="/follow" search={{ id: sent }} className="ml-2 underline">
                Follow it
              </Link>
            </p>
          ) : null}
          <form className="mt-8 grid gap-4" onSubmit={submit}>
            <Field label="Your name">
              <input className={controlClass} value={name} onChange={(event) => setName(event.target.value)} required disabled={!intake} />
            </Field>
            <Field label="Parish">
              <select className={controlClass} value={parish} onChange={(event) => setParish(event.target.value)} disabled={!intake}>
                {PARISHES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <div className="flex gap-2 text-sm">
              <button type="button" className={`border px-3 py-2 ${loose ? "border-line text-sage" : "border-pine bg-pine text-cream"}`} onClick={() => setLoose(false)}>
                A house
              </button>
              <button type="button" className={`border px-3 py-2 ${loose ? "border-pine bg-pine text-cream" : "border-line text-sage"}`} onClick={() => setLoose(true)}>
                Cassettes only
              </button>
            </div>
            {loose ? (
              <fieldset className="grid gap-3">
                <legend className="text-sm text-sage">How many of each. None of these is a house plan.</legend>
                {PIECE_CODES.map((code) => (
                  <label key={code} className="grid grid-cols-[4.5rem_1fr_5rem] items-center gap-3 text-sm">
                    <img src={CASSETTE_PHOTO[code]} alt="" className="h-16 w-16 bg-[#e7e4dc] object-contain" />
                    <span>
                      <span className="text-pine">{PANEL_NAMES[code]}</span>
                      <span className="mt-1 block text-sage">{PIECE_USES[code]} · {CASSETTE_SIZE[code]} · {money(sellPrice(code))}</span>
                    </span>
                    <input
                      className={controlClass}
                      type="number"
                      min={0}
                      max={24}
                      value={pieces[code]}
                      onChange={(event) => setPieces({ ...pieces, [code]: Number(event.target.value) })}
                      disabled={!intake}
                    />
                  </label>
                ))}
              </fieldset>
            ) : (
              <>
            <Field label="Layout">
              <select className={controlClass} value={layoutId} onChange={(event) => setLayoutId(event.target.value)} disabled={!intake}>
                {LAYOUTS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Copies">
              <input
                className={controlClass}
                type="number"
                min={1}
                max={12}
                value={copies}
                onChange={(event) => setCopies(Number(event.target.value))}
                disabled={!intake}
              />
            </Field>
            <div className="flex flex-wrap gap-2 text-sm">
              <button type="button" className={`border px-3 py-2 ${shellFloor === "ply" ? "border-pine bg-pine text-cream" : "border-line"}`} onClick={() => setShellFloor(shellFloor === "ply" ? "slab" : "ply")}>
                {shellFloor === "ply" ? `Floor: ${plan?.byCode.FL ?? 0} ply cassettes` : "Floor: concrete slab"}
              </button>
              <p className="border border-pine bg-pine px-3 py-2 text-cream">Roof: {plan?.byCode.RF ?? 0} zinc cassettes, added on, with their own side enclosures.</p>
            </div>
            <fieldset className="grid gap-3">
              <legend className="text-sm text-sage">Add cassettes to this house. A fence, a shower, a deck wall. Leave a line at zero if you do not want it.</legend>
              {PIECE_CODES.map((code) => (
                <label key={code} className="grid grid-cols-[4.5rem_1fr_5rem] items-center gap-3 text-sm">
                  <img src={CASSETTE_PHOTO[code]} alt="" className="h-16 w-16 bg-[#e7e4dc] object-contain" />
                  <span className="text-pine">
                    {PANEL_NAMES[code]}
                    <span className="mt-1 block text-sage">{CASSETTE_SIZE[code]}</span>
                  </span>
                  <input className={controlClass} type="number" min={0} max={24} value={pieces[code]} onChange={(event) => setPieces({ ...pieces, [code]: Number(event.target.value) })} disabled={!intake} />
                </label>
              ))}
            </fieldset>
              </>
            )}
            <Field label="Slope">
              <select className={controlClass} value={slope} onChange={(event) => setSlope(event.target.value as typeof slope)} disabled={!intake}>
                <option value="level">Level</option>
                <option value="mild">Mild</option>
                <option value="steep">Steep</option>
              </select>
            </Field>
            <Field label="Facing">
              <input className={controlClass} value={facing} onChange={(event) => setFacing(event.target.value)} placeholder="North, to the hill" disabled={!intake} />
            </Field>
            <Field label="Access">
              <select className={controlClass} value={access} onChange={(event) => setAccess(event.target.value as typeof access)} disabled={!intake}>
                <option value="road">Road</option>
                <option value="track">Track</option>
                <option value="carry">Carry</option>
              </select>
            </Field>
            <Field label="Note">
              <textarea className={controlClass} rows={3} value={note} onChange={(event) => setNote(event.target.value)} disabled={!intake} />
            </Field>
            <label className="flex items-start gap-3 text-sm text-pine">
              <input type="checkbox" className="mt-1" checked={offer} onChange={(event) => setOffer(event.target.checked)} disabled={!intake} />
              <span>I accept this offer. The price holds through {EDITION.pricesUntil}. It is not a card payment.</span>
            </label>
            <button type="submit" className="bg-pine px-4 py-3 text-sm text-cream" disabled={!intake || !user || !offer || !plan}>
              Send to the desk
            </button>
          </form>
        </div>
        {plan ? (
          <aside className="sticky top-24 h-fit border border-line bg-paper p-6">
            <p className="text-xs tracking-[0.16em] text-sage">{loose ? "CASSETTES" : plan.layout.name.toUpperCase()}</p>
            {loose ? null : <HouseVolume plan={displayHouse(plan.layout.id, shellFloor)} />}
            <p className="mt-2 font-serif text-5xl text-pine">{money(plan.price)}</p>
            <p className="mt-2 text-sm text-sage">
              {plan.panels} cassettes
              {days ? ` · about ${days} shop day${days === 1 ? "" : "s"} after the books are settled` : ""}. The site and the tax are not in this figure. Not a card payment.
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              {PIECE_CODES.map((code) =>
                plan.byCode[code] ? (
                  <li key={code} className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-3">
                      <img src={CASSETTE_PHOTO[code]} alt="" className="h-12 w-8 bg-[#e7e4dc] object-contain" />
                      {plan.byCode[code]} × {PANEL_NAMES[code]}
                    </span>
                    <span>{money(plan.byCode[code] * sellPrice(code))}</span>
                  </li>
                ) : null,
              )}
              {plan.tubes > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.tubes} × Greenwood 3×3 tube, 10 gauge, 20 ft</span>
                  <span>{plan.tubeAmount > 0 ? money(plan.tubeAmount) : "No published price"}</span>
                </li>
              ) : null}
              {plan.gutters > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.gutters} × Greenwood PVC gutter, 6 in × 13 ft</span>
                  <span>{money(plan.gutterAmount)}</span>
                </li>
              ) : null}
              {plan.joints > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.joints} × gutter joint, 6 in</span>
                  <span>{money(plan.jointAmount)}</span>
                </li>
              ) : null}
              {plan.ends > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.ends} × gutter stop end, 6 in</span>
                  <span>{money(plan.endAmount)}</span>
                </li>
              ) : null}
              {plan.outlets > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.outlets} × gutter outlet, 6 in, on the back</span>
                  <span>{money(plan.outletAmount)}</span>
                </li>
              ) : null}
              {plan.supports > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.supports} × gutter support, 6 in, at 1 m</span>
                  <span>{money(plan.supportAmount)}</span>
                </li>
              ) : null}
              {plan.pipes > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.pipes} × downpipe, 3 in × 13 in</span>
                  <span>{money(plan.pipeAmount)}</span>
                </li>
              ) : null}
              {plan.connectors > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.connectors} × downpipe connector, 3 in</span>
                  <span>{money(plan.connectorAmount)}</span>
                </li>
              ) : null}
              {plan.clips > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.clips} × downpipe clip, 3 in, at 1.8 m</span>
                  <span>{money(plan.clipAmount)}</span>
                </li>
              ) : null}
              {plan.bends > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.bends} × pipe bend, 92°</span>
                  <span>{money(plan.bendAmount)}</span>
                </li>
              ) : null}
              {plan.shoes > 0 ? (
                <li className="flex items-center justify-between gap-4">
                  <span>{plan.shoes} × shoe, 3 in, at the ground</span>
                  <span>{money(plan.shoeAmount)}</span>
                </li>
              ) : null}
            </ul>
          </aside>
        ) : (
          <aside className="h-fit border border-line bg-paper p-6 text-sm text-sage">Choose at least one cassette. The price appears here.</aside>
        )}
      </div>
    </Shell>
  );
}
