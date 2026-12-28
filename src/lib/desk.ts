import { create } from "zustand";
import { quotePlan, dayCapacity, type PanelCode, type Plan } from "@/lib/catalog";
import { readPlant, savePlant } from "@/lib/plant";
import { scaleOrBase, snapScale } from "@/lib/scale";
import { setApplyingBook, setBookVersion } from "@/lib/book-channel";
import { addSeat, createFounderAccount, endBookSession, openCustomerAccount, signInAccount } from "@/lib/book";
import { DEFAULT_SWITCHES, ruleOn, type EvidenceFile, type RuleKey } from "@/lib/rules";

export type QuoteStatus = "open" | "conditional" | "accepted" | "dispatched" | "settled" | "closed" | "recalled" | "display";
export type FloorStage = "queued" | "cutting" | "assembled";
export type TicketStatus = "queued" | "held" | "cut" | "assembled" | "issued";
export type CashKind = "receivable" | "deposit" | "material" | "labour" | "purchase" | "settlement" | "assurance" | "promote" | "card";

export type Ticket = {
  id: string;
  quoteId: string;
  code: PanelCode;
  qty: number;
  status: TicketStatus;
};

export type Buy = {
  id: string;
  quoteId: string;
  code: PanelCode;
  qty: number;
  status: "open" | "received" | "cancelled";
};

export type CashLine = {
  id: string;
  quoteId: string;
  kind: CashKind;
  amount: number;
  note: string;
  at: string;
};

export type Quote = {
  id: string;
  name: string;
  parish: string;
  layoutId: string;
  copies: number;
  pieces?: Partial<Record<PanelCode, number>>;
  shellFloor?: "slab" | "ply";
  shellRoof?: boolean;
  note: string;
  slope?: "level" | "mild" | "steep";
  facing?: string;
  access?: "road" | "track" | "carry";
  asked?: number;
  scale?: number;
  owner?: string;
  status: QuoteStatus;
  floor: FloorStage;
  funded?: boolean;
  stock?: boolean;
  away?: boolean;
  repAsk?: boolean;
  created: string;
};

export type StockRow = {
  code: PanelCode;
  received: number;
  allocated: number;
  finished?: number;
};

export type LedgerEntry = {
  id: string;
  quoteId: string;
  name: string;
  price: number;
  material: number;
  labour: number;
  contribution: number;
  posted: string;
};

export type Role = "founder" | "staff" | "customer";

export type ShopUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  salt?: string;
  hash?: string;
};

export type Invoice = {
  id: string;
  quoteId: string;
  name: string;
  material: number;
  labour: number;
  contribution: number;
  tax: number;
  total: number;
  posted: string;
};

export type DeskEvent = {
  at: string;
  text: string;
};

type Switches = Record<RuleKey, boolean>;

export type PaymentNote = {
  id: string;
  amount: number;
  reference: string;
  note: string;
  at: string;
};

type DeskState = {
  quotes: Quote[];
  stock: StockRow[];
  switches: Switches;
  records: Partial<Record<RuleKey, EvidenceFile>>;
  payments: PaymentNote[];
  ledger: LedgerEntry[];
  events: DeskEvent[];
  tickets: Ticket[];
  buys: Buy[];
  cash: CashLine[];
  day: number;
  hands: number;
  taxPercent: number;
  priceScale: number;
  users: ShopUser[];
  sessionId: string | null;
  sessionToken: string | null;
  invoices: Invoice[];
  planInput: Record<string, unknown>;
  notice: string;
  setNotice: (notice: string) => void;
  setSwitch: (key: RuleKey, value: boolean) => void;
  setRecord: (key: RuleKey, file: EvidenceFile | null) => void;
  recordPayment: (amount: number, reference: string, note: string) => string;
  closePeriod: (note: string) => string;
  noteService: (quoteId: string, text: string) => string;
  addQuote: (input: Omit<Quote, "id" | "status" | "floor" | "created">) => string;
  acceptQuote: (id: string) => string;
  advanceFloor: (id: string) => string;
  dispatchQuote: (id: string) => string;
  markStock: (id: string) => string;
  settleQuote: (id: string) => string;
  closeQuote: (id: string) => void;
  receive: (code: PanelCode, qty: number) => void;
  alignReserved: () => void;
  runDay: () => string;
  receiveBuy: (id: string) => void;
  holdTicket: (id: string) => void;
  scrapTicket: (id: string) => string;
  takeDeposit: (quoteId: string, amount: number) => string;
  signIn: (email: string, password: string) => Promise<string>;
  signOut: () => void;
  createFounder: (name: string, email: string, password: string) => Promise<string>;
  openCustomer: (name: string, email: string, password: string) => Promise<string>;
  addUser: (name: string, email: string, password: string, role: "staff" | "customer") => Promise<string>;
  setHands: (hands: number) => string;
  setTaxPercent: (percent: number) => string;
  setPriceScale: (percent: number) => string;
  callBack: (id: string) => string;
  setPlanInput: (input: Record<string, unknown>) => string;
};

const seedStock: StockRow[] = [
  { code: "SO", received: 80, allocated: 18, finished: 4 },
  { code: "GL", received: 48, allocated: 10, finished: 2 },
  { code: "DR", received: 16, allocated: 4, finished: 1 },
  { code: "SV", received: 20, allocated: 4, finished: 0 },
  { code: "UP", received: 24, allocated: 6, finished: 0 },
  { code: "FL", received: 6, allocated: 0, finished: 2 },
  { code: "RF", received: 4, allocated: 0, finished: 1 },
];

const FLOOR: FloorStage[] = ["queued", "cutting", "assembled"];

function id() {
  return `Q-${Date.now().toString(36).toUpperCase()}`;
}

function stamp(text: string): DeskEvent {
  return { at: new Date().toISOString(), text };
}

export function floorOf(quote: Quote): FloorStage {
  return quote.floor ?? "queued";
}

export const useDesk = create<DeskState>()((set, get) => ({
      quotes: [
        {
          id: "Q-PILOT",
          name: "Hill plot, St Andrew",
          parish: "St Andrew",
          layoutId: "base",
          copies: 1,
          note: "First modelled dwelling on the pilot register.",
          slope: "mild",
          facing: "North, to the hill",
          access: "track",
          status: "open",
          floor: "queued",
          created: "2026-12-20T12:00:00.000Z",
        },
      ],
      stock: seedStock,
      switches: { ...DEFAULT_SWITCHES },
      records: {},
      payments: [],
      ledger: [],
      events: [
        {
          at: "2026-12-20T12:00:00.000Z",
          text: "Pilot request Q-PILOT opened for one Base house in St Andrew.",
        },
      ],
      tickets: [],
      buys: [],
      cash: [],
      day: 1,
      hands: 2,
      taxPercent: 15,
      priceScale: 100,
      users: [],
      sessionId: null,
      sessionToken: null,
      invoices: [],
      planInput: {},
      notice: "",
      setNotice: (notice) => set({ notice }),
      setSwitch: (key, value) => {
        if (requireFounder(get())) return;
        set((state) => ({
          switches: { ...DEFAULT_SWITCHES, ...state.switches, [key]: value },
          notice: "",
          events: [stamp(`${key} switched ${value ? "on" : "off"}.`), ...state.events].slice(0, 80),
        }));
      },
      setRecord: (key, file) => {
        if (requireFounder(get())) return;
        set((state) => {
          const records = { ...(state.records ?? {}) };
          if (file) records[key] = file;
          else delete records[key];
          return {
            records,
            events: [stamp(file ? `File stored for ${key}. Switch unchanged.` : `File removed for ${key}.`), ...state.events].slice(0, 80),
          };
        });
      },
      recordPayment: (amount, reference, note) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "payments")) return "Payments are switched off.";
        const take = Math.floor(amount);
        if (take <= 0 || !reference.trim()) return "Enter an amount and a reference.";
        if (/(?:\d[ -]*){13,}/.test(`${reference} ${note}`)) return "Do not enter a card number. Use a short reference.";
        const row: PaymentNote = {
          id: nid("P"),
          amount: take,
          reference: reference.trim().slice(0, 80),
          note: note.trim().slice(0, 240),
          at: new Date().toISOString(),
        };
        set((current) => ({
          payments: [row, ...(current.payments ?? [])].slice(0, 80),
          events: [stamp(`Payment instruction ${row.reference} for ${take}. Not a card charge.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      closePeriod: (note) => {
        const state = get();
        const denied = requireFounder(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "close")) return "Period close is switched off.";
        const text = note.trim().slice(0, 240) || "Period closed.";
        set((current) => ({
          events: [stamp(`Period closed. ${text}`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      addQuote: (input) => {
        const user = currentUser(get());
        if (!user) return "";
        const plan = quotePlan(input);
        const next: Quote = {
          ...input,
          asked: plan?.price,
          scale: scaleOrBase(readPlant().scale),
          owner: input.owner || user.email,
          id: id(),
          status: "open",
          floor: "queued",
          created: new Date().toISOString(),
        };
        set((state) => ({
          quotes: [next, ...state.quotes],
          notice: "",
          events: [stamp(`${next.id} requested: ${next.layoutId === "pieces" ? "cassettes, no house plan" : `${next.copies} × ${next.layoutId}`} for ${next.name}.`), ...state.events].slice(0, 40),
        }));
        return next.id;
      },
      acceptQuote: (quoteId) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "orders")) return "Orders are switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "open" && quote.status !== "conditional")) return "That request is not open.";
        const plan = quotePlan(quote);
        if (!plan) return "Unknown layout.";
        const short = (Object.keys(plan.byCode) as PanelCode[]).filter((code) => {
          const row = state.stock.find((item) => item.code === code);
          const free = (row?.received ?? 0) - (row?.allocated ?? 0);
          return plan.byCode[code] > 0 && free < plan.byCode[code];
        });
        const already = (state.tickets ?? []).some((item) => item.quoteId === quoteId);
        if (short.length) {
          const buys = raiseBuys(state.buys, quoteId, plan, state.stock);
          const opened = buys.length - state.buys.length;
          const tickets = already
            ? state.tickets
            : [
                ...(state.tickets ?? []),
                ...(Object.keys(plan.byCode) as PanelCode[])
                  .filter((code) => plan.byCode[code] > 0)
                  .map((code) => ({ id: nid("T"), quoteId, code, qty: plan.byCode[code], status: "queued" as const })),
              ];
          const at = new Date().toISOString();
          set((current) => ({
            buys,
            quotes: current.quotes.map((item) => (item.id === quoteId ? { ...item, status: "conditional", floor: "queued" } : item)),
            tickets,
            stock: already
              ? current.stock
              : current.stock.map((row) => ({ ...row, allocated: row.allocated + (plan.byCode[row.code] ?? 0) })),
            cash: already
              ? current.cash
              : [
                  { id: nid("C"), quoteId, kind: "receivable" as const, amount: plan.price, note: `${quoteId} receivable`, at },
                  { id: nid("C"), quoteId, kind: "material" as const, amount: plan.material, note: `${quoteId} material committed`, at },
                  ...(current.cash ?? []),
                ],
            events: [stamp(`${quoteId} conditional. Short of ${short.join(", ")}. Approved. It proceeds when the books are settled.`), ...current.events].slice(0, 80),
          }));
          return `Conditional. Short of ${short.join(", ")}. The order is approved. It proceeds when the books are settled. ${opened ? "A buy is open for the difference." : "A buy is already open."}`;
        }
        if (already) {
          set((current) => ({
            quotes: current.quotes.map((item) => (item.id === quoteId ? { ...item, status: "accepted" } : item)),
          }));
          return "";
        }
        const needed = (Object.keys(plan.byCode) as PanelCode[]).filter((code) => plan.byCode[code] > 0);
        const fromRack = needed.every((code) => (state.stock.find((item) => item.code === code)?.finished ?? 0) >= plan.byCode[code]);
        const tickets = [
          ...(state.tickets ?? []),
          ...needed.map((code) => ({ id: nid("T"), quoteId, code, qty: plan.byCode[code], status: (fromRack ? "assembled" : "queued") as "assembled" | "queued" })),
        ];
        const at = new Date().toISOString();
        set((current) => ({
          quotes: current.quotes.map((item) =>
            item.id === quoteId ? { ...item, status: "accepted", floor: fromRack ? "assembled" : "queued", stock: fromRack || undefined } : item,
          ),
          stock: current.stock.map((row) => ({
            ...row,
            allocated: row.allocated + (plan.byCode[row.code] ?? 0),
            finished: fromRack ? Math.max(0, (row.finished ?? 0) - (plan.byCode[row.code] ?? 0)) : row.finished,
          })),
          tickets,
          cash: [
            { id: nid("C"), quoteId, kind: "receivable", amount: plan.price, note: `${quoteId} receivable`, at },
            { id: nid("C"), quoteId, kind: "material", amount: plan.material, note: `${quoteId} material committed`, at },
            ...(current.cash ?? []),
          ],
          notice: "",
          events: [stamp(fromRack ? `${quoteId} accepted from the rack. It is not made again.` : `${quoteId} accepted. ${plan.panels} Neueklasse cassettes reserved on ${tickets.filter((item) => item.quoteId === quoteId).length} tickets.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      advanceFloor: (quoteId) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "production")) return "Production is switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "accepted" && quote.status !== "conditional")) return "Only an accepted order moves on the floor.";
        if ((state.tickets ?? []).some((item) => item.quoteId === quoteId)) return "This order moves when you run the day.";
        const stage = floorOf(quote);
        const index = FLOOR.indexOf(stage);
        if (index >= FLOOR.length - 1) return "It is assembled. The enterprise holds it until the books are settled and it is dispatched.";
        const next = FLOOR[index + 1];
        set((current) => ({
          quotes: current.quotes.map((item) => (item.id === quoteId ? { ...item, floor: next } : item)),
          events: [stamp(`${quoteId} moved to ${next}.`), ...current.events].slice(0, 40),
        }));
        return "";
      },
      dispatchQuote: (quoteId) => {
        const state = get();
        const denied = ruleOn(state.switches, "deputy") ? requireShop(state) : requireFounder(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "dispatch")) return "Dispatch is switched off.";
        if (!ruleOn(state.switches, "production")) return "Production is switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "accepted" && quote.status !== "conditional")) return "Only an accepted order can leave the floor.";
        if (!quote.funded) return "The books are still open. Settle before it leaves.";
        if (!quote.stock) {
          const mine = (state.tickets ?? []).filter((item) => item.quoteId === quoteId);
          if (!mine.length && floorOf(quote) !== "assembled") return "Assemble it before it leaves the floor.";
          if (mine.length && mine.some((item) => item.status !== "assembled" && item.status !== "issued")) {
            return "Every ticket has to be assembled first. Run the day.";
          }
        }
        set((current) => ({
          quotes: current.quotes.map((item) =>
            item.id === quoteId ? { ...item, status: "dispatched" } : item,
          ),
          tickets: current.tickets.map((item) =>
            item.quoteId === quoteId ? { ...item, status: "issued" } : item,
          ),
          events: [stamp(`${quoteId} dispatched. Stock stays issued.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      markStock: (quoteId) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || quote.status !== "accepted") return "Only an accepted order can be issued from stock.";
        set((current) => ({
          quotes: current.quotes.map((item) => (item.id === quoteId ? { ...item, stock: true, floor: "assembled" } : item)),
          tickets: (current.tickets ?? []).map((item) =>
            item.quoteId === quoteId ? { ...item, status: "assembled" } : item,
          ),
          events: [stamp(`${quoteId} is stock. It is not made again. It stays until the books are settled and it is dispatched.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      settleQuote: (quoteId) => {
        const state = get();
        const denied = ruleOn(state.switches, "deputy") ? requireShop(state) : requireFounder(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "finance")) return "Finance is switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "accepted" && quote.status !== "conditional")) return "Settle the books while the house is still here, before it is made.";
        if (quote.funded) return "The books are already settled.";
        const plan = quotePlan(quote);
        if (!plan) return "Unknown layout.";
        const entry: LedgerEntry = {
          id: `L-${Date.now().toString(36).toUpperCase()}`,
          quoteId,
          name: quote.name,
          price: plan.price,
          material: plan.material,
          labour: plan.labour,
          contribution: plan.contribution,
          posted: new Date().toISOString(),
        };
        const paid = cashIn(state.cash, quoteId);
        const balance = Math.max(0, plan.price - paid);
        const at = new Date().toISOString();
        const tax = ruleOn(state.switches, "tax") ? Math.round(plan.price * ((state.taxPercent ?? 0) / 100)) : 0;
        const invoice: Invoice = {
          id: nid("INV"),
          quoteId,
          name: quote.name,
          material: plan.material,
          labour: plan.labour,
          contribution: plan.contribution,
          tax,
          total: plan.price + tax,
          posted: at,
        };
        set((current) => ({
          quotes: current.quotes.map((item) =>
            item.id === quoteId ? { ...item, funded: true } : item,
          ),
          ledger: [entry, ...current.ledger],
          invoices: [invoice, ...(current.invoices ?? [])],
          cash: balance
            ? [{ id: nid("C"), quoteId, kind: "settlement" as const, amount: balance, note: `${quoteId} balance received`, at }, ...current.cash]
            : current.cash,
          events: [stamp(`${quoteId} settled before it is made. The books are closed. The house has not left.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      closeQuote: (quoteId) =>
        set((state) => ({
          quotes: state.quotes.map((item) =>
            item.id === quoteId && item.status === "open" ? { ...item, status: "closed" } : item,
          ),
          events: state.quotes.some((item) => item.id === quoteId && item.status === "open")
            ? [stamp(`${quoteId} closed without a reservation.`), ...state.events].slice(0, 40)
            : state.events,
        })),
      receive: (code, qty) => {
        const amount = Math.max(0, Math.floor(qty));
        if (!amount) return;
        set((state) => ({
          stock: state.stock.map((row) =>
            row.code === code ? { ...row, received: row.received + amount } : row,
          ),
          events: [stamp(`Received ${amount} ${code}.`), ...state.events].slice(0, 40),
        }));
      },
      alignReserved: () => {
        const expected = reservedByOrders(get().quotes);
        set((state) => ({
          stock: state.stock.map((row) => ({ ...row, allocated: expected[row.code] })),
          events: [stamp("Reserved stock aligned to the orders on this desk."), ...state.events].slice(0, 80),
        }));
      },
      runDay: () => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "production")) return "Production is switched off.";
        const cap = dayCapacity(state.hands ?? 2);
        const accepted = state.quotes
          .filter((item) => ((item.status === "accepted" || item.status === "conditional") && item.funded || item.status === "display" && !item.away) && !item.stock)
          .map((item) => item.id)
          .reverse();
        const tickets = (state.tickets ?? []).map((item) => ({ ...item }));
        const prior = tickets.map((item) => item.status);
        let left = cap.minutes;
        const assembledMove = moveTickets(tickets, accepted, "cut", left, "assembled");
        left = assembledMove.left;
        const cutMove = moveTickets(tickets, accepted, "queued", left, "cut");
        const assembled = assembledMove.moved;
        const cut = cutMove.moved;
        if (!assembled && !cut) {
          const held = state.quotes.some((item) => (item.status === "accepted" || item.status === "conditional") && !item.funded && !item.stock);
          return held ? "Settle the books before it is made." : "Nothing is waiting on the bench.";
        }
        let labour = 0;
        tickets.forEach((ticket, index) => {
          if (prior[index] === "queued" && ticket.status === "cut") labour += ticket.qty * readPlant().direct[ticket.code].labour;
        });
        let quotes = state.quotes;
        for (const quoteId of accepted) quotes = withFloor(quotes, tickets, quoteId);
        const day = state.day ?? 1;
        const note = `Day ${day}: cut ${cut}, assembled ${assembled}.`;
        set({
          tickets,
          quotes,
          day: day + 1,
          cash: [
            {
              id: nid("C"),
              quoteId: "",
              kind: "labour",
              amount: labour,
              note,
              at: new Date().toISOString(),
            },
            ... (state.cash ?? []),
          ],
          events: [stamp(note), ...state.events].slice(0, 80),
        });
        return "";
      },
      receiveBuy: (buyId) => {
        const buy = (get().buys ?? []).find((item) => item.id === buyId);
        if (!buy || buy.status !== "open") return;
        const cost = buy.qty * readPlant().direct[buy.code].material;
        set((state) => ({
          buys: (state.buys ?? []).map((item) => (item.id === buyId ? { ...item, status: "received" } : item)),
          stock: state.stock.map((row) => (row.code === buy.code ? { ...row, received: row.received + buy.qty } : row)),
          cash: [
            {
              id: nid("C"),
              quoteId: buy.quoteId,
              kind: "purchase" as const,
              amount: cost,
              note: `Paid ${buy.qty} ${buy.code} for ${buy.quoteId}`,
              at: new Date().toISOString(),
            },
            ...(state.cash ?? []),
          ],
          events: [stamp(`Received buy ${buy.qty} ${buy.code} for ${buy.quoteId}. Paid ${cost}.`), ...state.events].slice(0, 80),
        }));
      },
      holdTicket: (ticketId) => {
        set((state) => ({
          tickets: (state.tickets ?? []).map((item) =>
            item.id === ticketId && (item.status === "queued" || item.status === "held")
              ? { ...item, status: item.status === "held" ? "queued" : "held" }
              : item,
          ),
        }));
      },
      scrapTicket: (ticketId) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "production")) return "Production is switched off.";
        const ticket = (state.tickets ?? []).find((item) => item.id === ticketId);
        if (!ticket || ticket.status !== "cut") return "Only a cut ticket can be scrapped.";
        const tickets = (state.tickets ?? []).map((item) =>
          item.id === ticketId ? { ...item, status: "queued" as const } : { ...item },
        );
        const stock = state.stock.map((row) =>
          row.code === ticket.code ? { ...row, received: Math.max(0, row.received - ticket.qty) } : row,
        );
        const row = stock.find((item) => item.code === ticket.code);
        const gap = Math.max(0, (row?.allocated ?? 0) - (row?.received ?? 0));
        const open = (state.buys ?? [])
          .filter((item) => item.status === "open" && item.code === ticket.code)
          .reduce((sum, item) => sum + item.qty, 0);
        const need = gap - open;
        const buys =
          need > 0
            ? [...(state.buys ?? []), { id: nid("B"), quoteId: ticket.quoteId, code: ticket.code, qty: need, status: "open" as const }]
            : state.buys ?? [];
        set({
          tickets,
          stock,
          buys,
          quotes: withFloor(state.quotes, tickets, ticket.quoteId),
          events: [stamp(`Scrapped ${ticket.qty} ${ticket.code} on ${ticket.quoteId}.`), ...state.events].slice(0, 80),
        });
        return "";
      },
      takeDeposit: (quoteId, amount) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "finance") && !ruleOn(state.switches, "payments")) return "Finance and payments are switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "accepted" && quote.status !== "dispatched")) {
          return "A deposit sits on an accepted order.";
        }
        const plan = quotePlan(quote);
        if (!plan) return "Unknown layout.";
        const paid = cashIn(state.cash, quoteId);
        const take = Math.floor(amount);
        if (take <= 0) return "Enter an amount.";
        if (take > plan.price - paid) return "That is more than the balance.";
        set((current) => ({
          cash: [
            {
              id: nid("C"),
              quoteId,
              kind: "deposit",
              amount: take,
              note: `${quoteId} deposit`,
              at: new Date().toISOString(),
            },
            ...(current.cash ?? []),
          ],
          events: [stamp(`${quoteId} deposit ${take}.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      noteService: (quoteId, text) => {
        const state = get();
        const denied = requireShop(state);
        if (denied) return denied;
        if (!ruleOn(state.switches, "service")) return "Service is switched off.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "dispatched" && quote.status !== "settled")) {
          return "A service note belongs on an order that has left the floor.";
        }
        const body = text.trim().slice(0, 240);
        if (!body) return "Write the service note.";
        set((current) => ({
          events: [stamp(`${quoteId} service: ${body}`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      signIn: async (email, password) => {
        const result = await signInAccount({ data: { email, password } });
        if (result.error) return result.error;
        setApplyingBook(true);
        setBookVersion(result.version);
        set({ ...JSON.parse(result.bookJson), sessionId: result.userId, sessionToken: result.token });
        setApplyingBook(false);
        const { rememberSeat } = await import("./book-sync");
        rememberSeat(result.userId, result.token);
        return "";
      },
      signOut: () => {
        const token = get().sessionToken;
        set({ sessionId: null, sessionToken: null });
        void import("./book-sync").then((mod) => mod.rememberSeat(null, null));
        if (token) void endBookSession({ data: { token } });
      },
      createFounder: async (name, email, password) => {
        const result = await createFounderAccount({ data: { name, email, password } });
        if (result.error) return result.error;
        setApplyingBook(true);
        setBookVersion(result.version);
        set({ ...JSON.parse(result.bookJson), sessionId: result.userId, sessionToken: result.token });
        setApplyingBook(false);
        const { rememberSeat } = await import("./book-sync");
        rememberSeat(result.userId, result.token);
        return "";
      },
      openCustomer: async (name, email, password) => {
        const result = await openCustomerAccount({ data: { name, email, password } });
        if (result.error) return result.error;
        setApplyingBook(true);
        setBookVersion(result.version);
        set({ ...JSON.parse(result.bookJson), sessionId: result.userId, sessionToken: result.token });
        setApplyingBook(false);
        const { rememberSeat } = await import("./book-sync");
        rememberSeat(result.userId, result.token);
        return "";
      },
      addUser: async (name, email, password, role) => {
        const token = get().sessionToken;
        if (!token) return "Sign in again.";
        const result = await addSeat({ data: { token, name, email, password, role } });
        if (result.error) return result.error;
        setApplyingBook(true);
        setBookVersion(result.version);
        set({ ...JSON.parse(result.bookJson), sessionId: get().sessionId, sessionToken: token });
        setApplyingBook(false);
        return "";
      },
      setHands: (hands) => {
        const denied = requireFounder(get());
        if (denied) return denied;
        set({ hands: dayCapacity(hands).hands });
        return "";
      },
      setTaxPercent: (percent) => {
        const denied = requireFounder(get());
        if (denied) return denied;
        const next = Math.max(0, Math.min(30, Math.floor(percent)));
        set({ taxPercent: next });
        return "";
      },
      setPriceScale: (percent) => {
        const state = get();
        const role = currentUser(state)?.role;
        const allowed = role === "founder" || (role === "staff" && ruleOn(state.switches, "deputy"));
        if (!allowed) return "Only the founder, or staff while deputy is on.";
        const next = snapScale(percent);
        if (next === null) return "The scale is 50 to 200, in steps of 5.";
        set({ priceScale: next });
        savePlant({ ...readPlant(), scale: next });
        return "";
      },
      callBack: (quoteId) => {
        const state = get();
        const role = currentUser(state)?.role;
        const allowed = role === "founder" || (role === "staff" && ruleOn(state.switches, "deputy"));
        if (!allowed) return "Only the founder, or staff while deputy is on.";
        const quote = state.quotes.find((item) => item.id === quoteId);
        if (!quote || (quote.status !== "accepted" && quote.status !== "conditional" && quote.status !== "dispatched" && quote.status !== "display")) {
          return "Call stock back only after it has been reserved.";
        }
        const plan = quotePlan(quote);
        if (!plan) return "Unknown layout.";
        set((current) => ({
          quotes: current.quotes.map((item) => (item.id === quoteId ? { ...item, status: "recalled" as const, away: false } : item)),
          stock: current.stock.map((row) => ({
            ...row,
            allocated: Math.max(0, row.allocated - (plan.byCode[row.code] ?? 0)),
            finished: quote.stock ? (row.finished ?? 0) + (plan.byCode[row.code] ?? 0) : row.finished,
          })),
          tickets: (current.tickets ?? []).filter((item) => item.quoteId !== quoteId),
          buys: (current.buys ?? []).map((item) => (item.quoteId === quoteId && item.status === "open" ? { ...item, status: "cancelled" as const } : item)),
          events: [stamp(`${quoteId} back in inventory. ${plan.panels} cassettes are free.`), ...current.events].slice(0, 80),
        }));
        return "";
      },
      setPlanInput: (input) => {
        const denied = requireFounder(get());
        if (denied) return denied;
        if (!ruleOn(get().switches, "planning")) return "Planning release is switched off.";
        set({ planInput: input });
        return "";
      },
    }),
);

function moveTickets(tickets: Ticket[], accepted: string[], from: TicketStatus, minutes: number, to: TicketStatus) {
  let left = minutes;
  let moved = 0;
  const live = new Set(accepted);
  const ranked = tickets
    .filter((item) => item.status === from && live.has(item.quoteId))
    .sort((a, b) => accepted.indexOf(a.quoteId) - accepted.indexOf(b.quoteId));
  for (const ticket of [...ranked]) {
    const each = Math.ceil(readPlant().minutes[ticket.code] / 2);
    const affordable = Math.floor(left / each);
    if (affordable <= 0) break;
    const qty = Math.min(ticket.qty, affordable);
    if (qty === ticket.qty) ticket.status = to;
    else {
      ticket.qty -= qty;
      tickets.push({ id: nid("T"), quoteId: ticket.quoteId, code: ticket.code, qty, status: to });
    }
    left -= qty * each;
    moved += qty;
  }
  return { moved, left };
}

export function readyToLeave(tickets: Ticket[] | undefined, quoteId: string) {
  const mine = (tickets ?? []).filter((item) => item.quoteId === quoteId);
  return mine.length > 0 && mine.every((item) => item.status === "assembled" || item.status === "issued");
}

export type DayLine = { day: number; cut: number; assembled: number; leaving: string[] };

export function forecast(quotes: Quote[], tickets: Ticket[] | undefined, startDay: number, hands = 2, days = 6): DayLine[] {
  const cap = dayCapacity(hands);
  const list = (tickets ?? []).map((item) => ({ ...item }));
  const accepted = quotes
    .filter((item) => item.status === "accepted")
    .map((item) => item.id)
    .reverse();
  const lines: DayLine[] = [];
  for (let i = 0; i < days; i += 1) {
    const before = new Set(accepted.filter((id) => readyToLeave(list, id)));
    let left = cap.minutes;
    const assembledMove = moveTickets(list, accepted, "cut", left, "assembled");
    left = assembledMove.left;
    const cutMove = moveTickets(list, accepted, "queued", left, "cut");
    const assembled = assembledMove.moved;
    const cut = cutMove.moved;
    const leaving = accepted
      .filter((id) => !before.has(id) && readyToLeave(list, id))
      .map((id) => quotes.find((item) => item.id === id)?.name ?? id);
    if (!cut && !assembled && !leaving.length) break;
    lines.push({ day: startDay + i, cut, assembled, leaving });
  }
  return lines;
}

let seq = 0;
function nid(prefix: string) {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

function raiseBuys(buys: Buy[] | undefined, quoteId: string, plan: Plan, stock: StockRow[]) {
  const next = [...(buys ?? [])];
  for (const code of Object.keys(plan.byCode) as PanelCode[]) {
    const row = stock.find((item) => item.code === code);
    const free = Math.max(0, (row?.received ?? 0) - (row?.allocated ?? 0));
    const already = next
      .filter((item) => item.status === "open" && item.quoteId === quoteId && item.code === code)
      .reduce((sum, item) => sum + item.qty, 0);
    const need = plan.byCode[code] - free - already;
    if (need > 0) next.push({ id: nid("B"), quoteId, code, qty: need, status: "open" });
  }
  return next;
}

function withFloor(quotes: Quote[], tickets: Ticket[], quoteId: string) {
  const live = tickets.filter((item) => item.quoteId === quoteId && item.status !== "issued");
  if (!live.length) return quotes;
  const floor: FloorStage = live.every((item) => item.status === "queued" || item.status === "held")
    ? "queued"
    : live.every((item) => item.status === "assembled")
      ? "assembled"
      : "cutting";
  return quotes.map((item) =>
    item.id === quoteId && (item.status === "accepted" || item.status === "conditional" || item.status === "display") ? { ...item, floor } : item,
  );
}

export function cashIn(cash: CashLine[] | undefined, quoteId: string) {
  return (cash ?? [])
    .filter((item) => item.quoteId === quoteId && (item.kind === "deposit" || item.kind === "settlement" || item.kind === "card"))
    .reduce((sum, item) => sum + item.amount, 0);
}

export function daysOut(quotes: Quote[], tickets: Ticket[] | undefined, quoteId: string, hands = 2) {
  const cap = dayCapacity(hands);
  const ordered = quotes.filter((item) => item.status === "accepted").slice().reverse();
  const pos = ordered.findIndex((item) => item.id === quoteId);
  if (pos < 0) return 0;
  let minutes = 0;
  for (let i = 0; i <= pos; i += 1) {
    for (const ticket of tickets ?? []) {
      if (ticket.quoteId !== ordered[i].id) continue;
      const full = readPlant().minutes[ticket.code] * ticket.qty;
      if (ticket.status === "queued") minutes += full;
      if (ticket.status === "cut") minutes += Math.ceil(full / 2);
    }
  }
  return minutes ? Math.ceil(minutes / cap.minutes) : 0;
}

export function currentUser(state: { users?: ShopUser[]; sessionId?: string | null }) {
  return (state.users ?? []).find((item) => item.id === state.sessionId);
}

function requireFounder(state: { users?: ShopUser[]; sessionId?: string | null }) {
  return currentUser(state)?.role === "founder" ? "" : "Only the founder.";
}

function requireShop(state: { users?: ShopUser[]; sessionId?: string | null }) {
  const role = currentUser(state)?.role;
  return role === "founder" || role === "staff" ? "" : "Sign in as the shop.";
}

export function reservedByOrders(quotes: Quote[]): Record<PanelCode, number> {
  const totals: Record<PanelCode, number> = { SO: 0, GL: 0, DR: 0, SV: 0, UP: 0, FL: 0, RF: 0 };
  for (const quote of quotes) {
    if (quote.status !== "accepted" && quote.status !== "conditional" && quote.status !== "dispatched" && quote.status !== "settled" && quote.status !== "display") continue;
    const plan = quotePlan(quote);
    if (!plan) continue;
    (Object.keys(totals) as PanelCode[]).forEach((code) => {
      totals[code] += plan.byCode[code];
    });
  }
  return totals;
}

export function usePlanFor(quote: Quote | undefined): Plan | null {
  if (!quote) return null;
  return quotePlan(quote);
}

if (typeof window !== "undefined") {
  void import("./book-sync").then((mod) => mod.startBookSync());
}
