import { pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { DEFAULT_SWITCHES, isLegacySwitches } from "@/lib/rules";
import { scaleOrBase } from "@/lib/scale";
import { getSql } from "@/lib/db";

const pbkdf2Async = promisify(pbkdf2);

type Role = "founder" | "staff" | "customer";

type UserRow = { id: string; email: string; name: string; role: Role; salt: string; hash: string };

export type ShopBook = {
  quotes: unknown[];
  stock: unknown[];
  switches: Record<string, boolean>;
  records?: Record<string, unknown>;
  payments?: unknown[];
  ledger: unknown[];
  events: unknown[];
  tickets: unknown[];
  buys: unknown[];
  cash: unknown[];
  day: number;
  hands: number;
  taxPercent: number;
  priceScale: number;
  users: UserRow[];
  invoices: unknown[];
  notice: string;
  planInput?: Record<string, unknown>;
};

const seed = (): ShopBook => ({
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
  stock: [
    { code: "SO", received: 80, allocated: 18 },
    { code: "GL", received: 48, allocated: 10 },
    { code: "DR", received: 16, allocated: 4 },
    { code: "SV", received: 20, allocated: 4 },
    { code: "UP", received: 24, allocated: 6 },
    { code: "FL", received: 6, allocated: 0 },
    { code: "RF", received: 4, allocated: 0 },
  ],
  switches: { ...DEFAULT_SWITCHES },
  ledger: [],
  events: [{ at: "2026-12-20T12:00:00.000Z", text: "Pilot request Q-PILOT opened for one Base house in St Andrew." }],
  tickets: [],
  buys: [],
  cash: [],
  day: 1,
  hands: 2,
  taxPercent: 15,
  priceScale: 100,
  users: [],
  invoices: [],
  notice: "",
});

function asBook(value: unknown): ShopBook {
  const body = value && typeof value === "object" ? (value as ShopBook) : seed();
  const recorded = body.switches ?? {};
  const keys = Object.keys(recorded);
  const untouched = keys.length <= 5 && recorded.showroom === false && recorded.finance === false && recorded.production !== false;
  const legacy = isLegacySwitches(recorded);
  const switches = untouched || legacy ? { ...DEFAULT_SWITCHES } : { ...DEFAULT_SWITCHES, ...recorded };
  const taxPercent = legacy && (body.taxPercent ?? 0) === 0 ? 15 : (body.taxPercent ?? 15);
  const priceScale = scaleOrBase(body.priceScale);
  const { rewards: _removed, ...kept } = body as ShopBook & { rewards?: unknown };
  return { ...seed(), ...kept, users: Array.isArray(body.users) ? body.users : [], switches, taxPercent, priceScale };
}

function publicBook(book: ShopBook) {
  return { ...book, users: book.users.map(({ salt: _salt, hash: _hash, ...user }) => user) };
}

async function hashPassword(password: string, saltHex?: string) {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : randomBytes(16);
  const bits = (await pbkdf2Async(password.slice(0, 256), salt, 60000, 32, "sha256")) as Buffer;
  return { salt: salt.toString("hex"), hash: bits.toString("hex") };
}

function sameHash(left: string, right: string) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

async function read() {
  const sql = await getSql();
  const rows = await sql<{ version: number; body: ShopBook }>`select version, body from shop_book where id = 1`;
  if (!rows[0]) {
    const body = seed();
    await sql`insert into shop_book (id, version, body) values (1, 1, ${JSON.stringify(body)}::jsonb)`;
    return { version: 1, book: body };
  }
  return { version: Number(rows[0].version), book: asBook(rows[0].body) };
}

async function write(version: number, book: ShopBook) {
  const sql = await getSql();
  const next = version + 1;
  await sql`update shop_book set version = ${next}, body = ${JSON.stringify(book)}::jsonb, updated_at = now() where id = 1`;
  return next;
}

async function userFor(token: string) {
  const sql = await getSql();
  const rows = await sql<{ user_id: string }>`select user_id from shop_session where token = ${token} and until > now()`;
  if (!rows[0]) return undefined;
  const { book } = await read();
  return book.users.find((item) => item.id === rows[0].user_id);
}

async function openSession(userId: string) {
  const sql = await getSql();
  const token = randomBytes(32).toString("hex");
  await sql`insert into shop_session (token, user_id, until) values (${token}, ${userId}, now() + interval '8 hours')`;
  return token;
}

export async function pullBookRecord() {
  const row = await read();
  return { version: row.version, book: publicBook(row.book) };
}

export async function createFounderRecord(name: string, email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!name.trim() || !cleanEmail.includes("@") || password.length < 8) return { error: "Name, email, and a password of 8 characters." };
  const row = await read();
  if (row.book.users.some((item) => item.role === "founder")) return { error: "A founder already exists." };
  const hashed = await hashPassword(password);
  const user: UserRow = { id: `U-${Date.now().toString(36)}`, email: cleanEmail, name: name.trim(), role: "founder", ...hashed };
  const book = { ...row.book, users: [...row.book.users, user], events: [{ at: new Date().toISOString(), text: "Founder account opened." }, ...row.book.events].slice(0, 80) };
  const version = await write(row.version, book);
  const token = await openSession(user.id);
  return { version, token, user: { id: user.id, email: user.email, name: user.name, role: user.role }, book: publicBook(book) };
}

export async function openCustomerRecord(name: string, email: string, password: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!name.trim() || !cleanEmail.includes("@") || password.length < 8 || password.length > 256) return { error: "Name, email, and a password of 8 characters." };
  const row = await read();
  if (!row.book.users.some((item) => item.role === "founder")) return { error: "The founder opens the book first." };
  if (row.book.users.some((item) => item.email === cleanEmail)) return { error: "That email is already on the book." };
  const hashed = await hashPassword(password);
  const user: UserRow = { id: `U-${Date.now().toString(36)}`, email: cleanEmail, name: name.trim(), role: "customer", ...hashed };
  const book = { ...row.book, users: [...row.book.users, user], events: [{ at: new Date().toISOString(), text: `Customer ${cleanEmail} opened a seat.` }, ...row.book.events].slice(0, 80) };
  const version = await write(row.version, book);
  const token = await openSession(user.id);
  return { version, token, user: { id: user.id, email: user.email, name: user.name, role: user.role }, book: publicBook(book) };
}

export async function signInRecord(email: string, password: string) {
  const row = await read();
  const user = row.book.users.find((item) => item.email === email.trim().toLowerCase());
  if (!user) return { error: "No such account." };
  const hashed = await hashPassword(password, user.salt);
  if (!sameHash(hashed.hash, user.hash)) return { error: "Check the password." };
  const token = await openSession(user.id);
  return { version: row.version, token, user: { id: user.id, email: user.email, name: user.name, role: user.role }, book: publicBook(row.book) };
}

export async function changePasswordRecord(token: string, current: string, next: string) {
  const actor = await userFor(token);
  if (!actor) return { error: "Sign in again." };
  if (next.length < 8 || next.length > 256) return { error: "A password of 8 characters." };
  const check = await hashPassword(current, actor.salt);
  if (!sameHash(check.hash, actor.hash)) return { error: "Check the current password." };
  const hashed = await hashPassword(next);
  const row = await read();
  const users = row.book.users.map((item) => (item.id === actor.id ? { ...item, ...hashed } : item));
  const book = {
    ...row.book,
    users,
    events: [{ at: new Date().toISOString(), text: `Password changed for ${actor.email}.` }, ...row.book.events].slice(0, 80),
  };
  const version = await write(row.version, book);
  return { version, book: publicBook(book) };
}

export async function addSeatRecord(token: string, name: string, email: string, password: string, role: "staff" | "customer") {
  const actor = await userFor(token);
  if (actor?.role !== "founder") return { error: "Only the founder." };
  const cleanEmail = email.trim().toLowerCase();
  if (!name.trim() || !cleanEmail.includes("@") || password.length < 8) return { error: "Name, email, and a password of 8 characters." };
  const row = await read();
  if (row.book.users.some((item) => item.email === cleanEmail)) return { error: "That email is already on the book." };
  const hashed = await hashPassword(password);
  const user: UserRow = { id: `U-${Date.now().toString(36)}`, email: cleanEmail, name: name.trim(), role, ...hashed };
  const book = { ...row.book, users: [...row.book.users, user], events: [{ at: new Date().toISOString(), text: `${role} ${cleanEmail} added.` }, ...row.book.events].slice(0, 80) };
  const version = await write(row.version, book);
  return { version, book: publicBook(book) };
}

export async function pushBookRecord(token: string, version: number, incoming: ShopBook) {
  const actor = await userFor(token);
  if (!actor) return { error: "Sign in again." };
  const row = await read();
  if (row.version !== version) return { conflict: true, version: row.version, book: publicBook(row.book) };
  const book = merge(row.book, incoming, actor);
  const next = await write(row.version, book);
  return { version: next, book: publicBook(book) };
}

function merge(current: ShopBook, incoming: ShopBook, actor: UserRow): ShopBook {
  if (actor.role === "customer") {
    const quotes = [...current.quotes] as { id?: string; owner?: string; status?: string }[];
    const known = new Set(quotes.map((item) => item.id));
    for (const quote of (incoming.quotes ?? []) as { id?: string; owner?: string; status?: string }[]) {
      if (!known.has(quote.id) && quote.owner === actor.email && quote.status === "open") quotes.unshift(quote);
    }
    return { ...current, quotes };
  }
  const next: ShopBook = {
    ...current,
    quotes: incoming.quotes ?? current.quotes,
    stock: incoming.stock ?? current.stock,
    events: incoming.events ?? current.events,
    tickets: incoming.tickets ?? current.tickets,
    buys: incoming.buys ?? current.buys,
    cash: incoming.cash ?? current.cash,
    day: incoming.day ?? current.day,
    invoices: actor.role === "founder" ? (incoming.invoices ?? current.invoices) : current.invoices,
    ledger: actor.role === "founder" ? (incoming.ledger ?? current.ledger) : current.ledger,
    switches: actor.role === "founder" ? (incoming.switches ?? current.switches) : current.switches,
    records: actor.role === "founder" ? (incoming.records ?? current.records ?? {}) : (current.records ?? {}),
    payments: incoming.payments ?? current.payments ?? [],
    hands: actor.role === "founder" ? (incoming.hands ?? current.hands) : current.hands,
    taxPercent: actor.role === "founder" ? (incoming.taxPercent ?? current.taxPercent) : current.taxPercent,
    priceScale: actor.role === "founder" || (actor.role === "staff" && Boolean(current.switches?.deputy))
      ? scaleOrBase(incoming.priceScale ?? current.priceScale)
      : scaleOrBase(current.priceScale),
    notice: incoming.notice ?? "",
    planInput: actor.role === "founder" ? (incoming.planInput ?? current.planInput ?? {}) : (current.planInput ?? {}),
    users: current.users,
  };
  return next;
}

export async function shopRole(token: string) {
  const user = await userFor(token);
  return user?.role ?? "";
}

export async function endSession(token: string) {
  const sql = await getSql();
  await sql`delete from shop_session where token = ${token}`;
}

export async function importBookRecord(token: string, bookJson: string) {
  const actor = await userFor(token);
  if (actor?.role !== "founder") return { error: "Only the founder." };
  if (bookJson.length > 8_000_000) return { error: "That file is larger than 8 MB." };
  let parsed: unknown;
  try { parsed = JSON.parse(bookJson); } catch { return { error: "That file is not the book." }; }
  const incoming = asBook(parsed);
  const row = await read();
  const book = { ...incoming, users: row.book.users, notice: "" };
  const version = await write(row.version, book);
  return { version, book: publicBook(book) };
}

export async function clearBookRecord(token: string) {
  const actor = await userFor(token);
  if (actor?.role !== "founder") return { error: "Only the founder." };
  const row = await read();
  const book = { ...seed(), users: row.book.users, events: [{ at: new Date().toISOString(), text: "The book was cleared by the founder. Accounts were kept." }] };
  const version = await write(row.version, book);
  return { version, book: publicBook(book) };
}
