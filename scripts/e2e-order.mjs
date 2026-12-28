import { useDesk } from "../src/lib/desk.ts";

const desk = useDesk;
const founder = { id: "U-F", email: "founder@test", name: "Founder", role: "founder", hash: "x", salt: "y" };
const staff = { id: "U-S", email: "staff@test", name: "Staff", role: "staff", hash: "x", salt: "y" };

function as(user) {
  desk.setState({ sessionId: user.id, users: [founder, staff] });
}

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
}

desk.setState({
  quotes: [],
  tickets: [],
  buys: [],
  cash: [],
  ledger: [],
  invoices: [],
  events: [],
  day: 1,
  hands: 2,
  switches: { ...desk.getState().switches, deputy: false, finance: true, orders: true, production: true, dispatch: true },
  stock: [
    { code: "SO", received: 40, allocated: 0 },
    { code: "GL", received: 20, allocated: 0 },
    { code: "DR", received: 8, allocated: 0 },
    { code: "SV", received: 8, allocated: 0 },
    { code: "UP", received: 8, allocated: 0 },
  ],
});
as(founder);

const id = desk.getState().addQuote({
  name: "Track house",
  parish: "St Andrew",
  layoutId: "mini",
  copies: 1,
  note: "End to end",
  access: "track",
  owner: founder.email,
});
check("quote", Boolean(id), id);

const accepted = desk.getState().acceptQuote(id);
const quote = () => desk.getState().quotes.find((item) => item.id === id);
check("accept", accepted === "" && quote().status === "accepted" && !quote().funded, accepted || quote().status);

const blocked = desk.getState().runDay();
const stillQueued = desk.getState().tickets.filter((item) => item.quoteId === id).every((item) => item.status === "queued");
check("books hold the make", blocked.includes("Settle") && stillQueued, blocked);

const settled = desk.getState().settleQuote(id);
check("settle before make", settled === "" && quote().funded && quote().status === "accepted" && desk.getState().invoices.length === 1, settled || quote().status);

const day1 = desk.getState().runDay();
const cut = desk.getState().tickets.filter((item) => item.quoteId === id && item.status === "cut").reduce((sum, item) => sum + item.qty, 0);
check("enterprise makes after the books", day1 === "" && cut > 0, `cut ${cut}`);

desk.getState().runDay();
let guard = 0;
while (guard < 12 && !desk.getState().tickets.filter((item) => item.quoteId === id).every((item) => item.status === "assembled")) {
  desk.getState().runDay();
  guard += 1;
}
const assembled = desk.getState().tickets.filter((item) => item.quoteId === id).every((item) => item.status === "assembled");
check("assembled and still here", assembled && quote().status === "accepted", quote().status);

as(staff);
const staffGate = desk.getState().dispatchQuote(id);
check("enterprise holds for the founder", staffGate.includes("founder") && quote().status === "accepted", staffGate);

as(founder);
const left = desk.getState().dispatchQuote(id);
check("dispatch after the books", left === "" && quote().status === "dispatched", left || quote().status);

const stockId = desk.getState().addQuote({
  name: "Stock bay",
  parish: "St Andrew",
  layoutId: "mini",
  copies: 1,
  note: "Already made",
  access: "carry",
  owner: founder.email,
});
desk.getState().acceptQuote(stockId);
desk.getState().markStock(stockId);
const stockQuote = () => desk.getState().quotes.find((item) => item.id === stockId);
const before = desk.getState().day;
desk.getState().runDay();
check("stock is not made again", stockQuote().stock && desk.getState().day === before, `day ${desk.getState().day}`);
const early = desk.getState().dispatchQuote(stockId);
check("stock cannot leave on an open invoice", early.includes("books") && stockQuote().status === "accepted", early);
desk.getState().settleQuote(stockId);
const stockLeft = desk.getState().dispatchQuote(stockId);
check("stock leaves only after the books", stockLeft === "" && stockQuote().status === "dispatched", stockLeft || stockQuote().status);

const looseId = desk.getState().addQuote({
  name: "Fence run",
  parish: "St Andrew",
  layoutId: "pieces",
  copies: 1,
  pieces: { SO: 2 },
  note: "Deck wall, no house",
  access: "carry",
  owner: founder.email,
});
const looseAccept = desk.getState().acceptQuote(looseId);
const loose = desk.getState().quotes.find((item) => item.id === looseId);
check("cassettes without a house", looseAccept === "" && loose.status === "accepted", looseAccept || loose.status);

desk.setState({
  stock: [
    { code: "SO", received: 0, allocated: 0 },
    { code: "GL", received: 0, allocated: 0 },
    { code: "DR", received: 0, allocated: 0 },
    { code: "SV", received: 0, allocated: 0 },
    { code: "UP", received: 0, allocated: 0 },
  ],
});
const shortId = desk.getState().addQuote({
  name: "Short house",
  parish: "Portland",
  layoutId: "mini",
  copies: 1,
  note: "One code short",
  access: "track",
  owner: founder.email,
});
const conditional = desk.getState().acceptQuote(shortId);
const short = desk.getState().quotes.find((item) => item.id === shortId);
check("short order is conditional", short.status === "conditional" && conditional.includes("Conditional"), `${short.status} ${conditional}`);

const failed = results.filter((item) => !item.ok);
for (const item of results) console.log(`${item.ok ? "PASS" : "FAIL"}  ${item.name}  ${item.detail}`);
process.exit(failed.length ? 1 : 0);
