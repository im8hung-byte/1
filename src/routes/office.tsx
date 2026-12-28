import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/office")({ component: OfficePage });

const GROUPS = [
  { title: "Design", items: [
    { to: "/showroom", label: "Showroom" },
    { to: "/studio", label: "Garage" },
    { to: "/layouts", label: "Layouts" },
    { to: "/practice", label: "Practice" },
  ]},
  { title: "Make", items: [
    { to: "/line", label: "Line" },
    { to: "/operations21", label: "Factory" },
    { to: "/mill", label: "Bench" },
    { to: "/planning", label: "Planning register" },
    { to: "/tower", label: "Panel control" },
  ]},
  { title: "Run", items: [
    { to: "/desk", label: "Desk" },
    { to: "/account", label: "Orders" },
    { to: "/checkout", label: "Checkout" },
    { to: "/capital", label: "Cash" },
    { to: "/simulator", label: "Thirty-six months" },
  ]},
  { title: "Firm", items: [
    { to: "/founder", label: "Founder" },
    { to: "/controls", label: "Decisions" },
    { to: "/connections", label: "Connections" },
    { to: "/enterprise", label: "Enterprise" },
    { to: "/business", label: "Rules" },
    { to: "/team", label: "Seats" },
  ]},
] as const;

function OfficePage() {
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">HEAD OFFICE</p>
        <h1 className="display mt-3 max-w-3xl text-pine">One place to review the work.</h1>
        <p className="mt-4 max-w-2xl text-sage">The founder can open any rule, including checkout, without a file. Off returns that step at once. A missing paper is still missing. It does not block the switch.</p>
        <div className="mt-12 grid gap-12 md:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="text-sm tracking-[0.16em] text-sage">{group.title}</h2>
              <ul className="mt-2 divide-y divide-line">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="block py-4 text-3xl text-pine">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Shell>
  );
}
