import { bookVersion, isApplyingBook, setApplyingBook, setBookVersion } from "@/lib/book-channel";
import { pullBook, pushBook } from "@/lib/book";
import { useDesk } from "@/lib/desk";
import { readPlant, savePlant } from "@/lib/plant";
import { scaleOrBase } from "@/lib/scale";

const fields = ["quotes", "stock", "switches", "records", "payments", "ledger", "events", "tickets", "buys", "cash", "day", "hands", "taxPercent", "priceScale", "users", "invoices", "notice", "planInput"] as const;

function snapshot() {
  const state = useDesk.getState() as unknown as Record<string, unknown>;
  const book: Record<string, unknown> = {};
  for (const key of fields) book[key] = state[key];
  book.users = ((state.users as { salt?: string; hash?: string }[]) ?? []).map(({ salt: _salt, hash: _hash, ...user }) => user);
  return book;
}

function read(result: { error: string; version: number; bookJson: string; conflict: boolean }) {
  if (result.error) return null;
  return { version: result.version, book: JSON.parse(result.bookJson) as Record<string, unknown>, conflict: result.conflict };
}

export function applySharedBook(version: number, book: Record<string, unknown>, session?: { id: string; token: string }) {
  setApplyingBook(true);
  setBookVersion(version);
  const current = useDesk.getState();
  useDesk.setState({
    ...(book as object),
    sessionId: session?.id ?? current.sessionId,
    sessionToken: session?.token ?? current.sessionToken,
  });
  const scale = scaleOrBase(book.priceScale);
  const plant = readPlant();
  if (plant.scale !== scale) savePlant({ ...plant, scale });
  setApplyingBook(false);
}

const seatKey = "jacks-hill-seat";

export function rememberSeat(sessionId: string | null, sessionToken: string | null) {
  if (sessionId && sessionToken) sessionStorage.setItem(seatKey, JSON.stringify({ sessionId, sessionToken }));
  else sessionStorage.removeItem(seatKey);
}

export function startBookSync() {
  let timer = 0;
  const pull = async () => {
    try {
      const remote = read(await pullBook());
      if (remote?.book) applySharedBook(remote.version, remote.book);
    } catch {
      /* no shared book on a host that only serves the files */
    }
  };
  const push = async () => {
    const token = useDesk.getState().sessionToken;
    if (!token || isApplyingBook()) return;
    const result = read(await pushBook({ data: { token, version: bookVersion(), bookJson: JSON.stringify(snapshot()) } }));
    if (!result) return;
    if (result.conflict) {
      applySharedBook(result.version, result.book);
      return;
    }
    setBookVersion(result.version);
  };
  const saved = sessionStorage.getItem(seatKey);
  if (saved) {
    const seat = JSON.parse(saved) as { sessionId?: string; sessionToken?: string };
    setApplyingBook(true);
    useDesk.setState({ sessionId: seat.sessionId ?? null, sessionToken: seat.sessionToken ?? null });
    setApplyingBook(false);
  }
  void pull().then(() => {
    useDesk.subscribe(() => {
      if (isApplyingBook() || !useDesk.getState().sessionToken) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void push(), 400);
    });
  });
}
