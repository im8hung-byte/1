import { Link, useRouterState } from "@tanstack/react-router";
import { currentUser, useDesk } from "@/lib/desk";
import { EDITION } from "@/lib/edition";

const CUSTOMER = [
  { to: "/", label: "House" },
  { to: "/showroom", label: "Showroom" },
  { to: "/build", label: "Build" },
  { to: "/book", label: "Book" },
  { to: "/library", label: "Papers" },
  { to: "/housing", label: "Shop" },
  { to: "/homes", label: "Homes" },
  { to: "/request", label: "Ask" },
  { to: "/help", label: "Read" },
  { to: "/practice", label: "Learn" },
] as const;

const SHOP = [
  { to: "/desk", label: "Desk" },
  { to: "/plant", label: "Plant" },
  { to: "/founder", label: "Rules" },
  { to: "/supplies", label: "Supplies" },
  { to: "/planning", label: "Planning" },
  { to: "/floor", label: "Floor" },
] as const;

const OPEN_TO_A_CUSTOMER = ["/", "/build", "/book", "/practice", "/housing", "/homes", "/layouts", "/showroom", "/request", "/help", "/follow", "/library", "/enter", "/login", "/account", "/change-password", "/closed", "/guide"];

function isCustomerPath(path: string) {
  return OPEN_TO_A_CUSTOMER.some((item) => path === item || (item !== "/" && path.startsWith(`${item}/`)));
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const showroom = useDesk((state) => state.switches.showroom);
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const role = currentUser({ users, sessionId })?.role;
  const shop = role === "founder" || role === "staff";
  const closed = !isCustomerPath(path) && !shop;

  return (
    <div className="min-h-screen bg-[#f7f4ef] text-[#2a241e]">
      <header className="sticky top-0 z-40 border-b border-[#e4ddd2] bg-[#f7f4ef]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
          <Link to="/" className="font-serif text-lg text-[#2a241e]">Jack’s Hill</Link>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            {CUSTOMER.map((item) => {
              const active = item.to === "/" ? path === "/" : path === item.to || path.startsWith(`${item.to}/`);
              return (
                <Link key={item.label} to={item.to} className={active ? "text-[#2a241e]" : "text-[#6d645b]"} aria-current={active ? "page" : undefined}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <Link to={role ? "/account" : "/enter"} className="text-[#6d645b]">{role ? "Yours" : "Sign in"}</Link>
          </div>
        </div>
        {shop ? (
          <nav className="mx-auto flex max-w-5xl gap-4 overflow-x-auto px-5 pb-3 text-xs text-[#6d645b]">
            {SHOP.map((item) => (
              <Link key={item.to} to={item.to} className={path.startsWith(item.to) ? "text-[#2a241e]" : ""}>{item.label}</Link>
            ))}
          </nav>
        ) : null}
      </header>
      {!showroom && isCustomerPath(path) ? (
        <p className="px-5 py-2 text-center text-sm text-[#6d645b]">The showroom is quiet today. You can still read, and you can still ask.</p>
      ) : null}
      <main>
        {closed ? (
          <div className="mx-auto max-w-xl px-6 py-24">
            <h1 className="text-4xl">This room is the shop.</h1>
            <p className="mt-4 text-lg leading-8 text-[#4a433c]">A customer does not need it. The house, the price, and a request are on the open pages. The desk, the rules, and the costs stay with the founder and the staff.</p>
            <div className="mt-8 flex gap-4 text-sm">
              <Link to="/enter" className="bg-[#2a241e] px-4 py-3 text-[#f7f4ef]">Sign in</Link>
              <Link to="/" className="px-4 py-3 underline">Back to the house</Link>
            </div>
          </div>
        ) : children}
      </main>
      <footer className="mt-20 border-t border-[#e4ddd2]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-5 py-8 text-sm text-[#6d645b]">
          <p>Bucht Werke, Jack’s Hill. The privilege of a piece you can carry, know, repair, and add to.</p>
          <p className="flex gap-4">
            <Link to="/book" search={{ page: 1 }}>Book</Link>
            <Link to="/library">Papers</Link>
            <Link to="/guide">Path</Link>
            <Link to="/practice">Learn</Link>
            <Link to="/help">Read</Link>
            <span>Edition {EDITION.label}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

export function DeskNav() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const users = useDesk((state) => state.users ?? []);
  const sessionId = useDesk((state) => state.sessionId);
  const founder = currentUser({ users, sessionId })?.role === "founder";
  const links = [
    { to: "/desk", label: "Today" },
    { to: "/desk/quotes", label: "Quotes" },
    { to: "/desk/planning", label: "Planning" },
    { to: "/desk/stock", label: "Stock" },
    { to: "/desk/reconcile", label: "Reconcile" },
    { to: "/desk/production", label: "Floor" },
    { to: "/desk/accounts", label: "Accounts" },
    { to: "/desk/journal", label: "Journal" },
    { to: "/desk/switches", label: "Rules" },
    ...(founder ? [{ to: "/desk/people" as const, label: "People" }] : []),
  ] as const;
  return (
    <nav className="sticky top-[57px] z-30 -mx-1 mb-8 flex gap-2 overflow-x-auto bg-cream/90 py-2 backdrop-blur-md">
      {links.map((item) => {
        const active = item.to === "/desk/quotes" ? path === item.to || path.startsWith("/desk/quote/") : path === item.to;
        return (
          <Link key={item.to} to={item.to} className={`shrink-0 px-3 py-2 text-sm ${active ? "bg-pine text-cream" : "text-sage"}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm text-sage">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export const controlClass = "w-full border border-line bg-paper px-3 py-3 text-base text-ink outline-none focus:border-pine";
