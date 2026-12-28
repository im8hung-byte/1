import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { EDITION } from "@/lib/edition";

export const Route = createFileRoute("/evidence")({ component: Page });

const CHECKS = [
  ["Lumber", "Graham’s Hardware", `The released 2×4×16 treated stick is J$2,317.50. The 2×4×14 is J$2,129. Both may be cited through ${EDITION.pricesUntil}. They are not contractually fixed past that date. Charge each board once.`, "Confirm grade, dressed size, branch stock, lead time and freight before treating the price as a delivery."],
  ["Sheet material", "ARC Manufacturing", "The ⅜ in size appears under dress ply for furniture and cabinetry. That listing does not establish exterior suitability.", "Request the exact sheet size, exposure classification, bond and grade documentation, plus a delivered quote."],
  ["Verification", "Professional Engineers Registration Board", "The board maintains a searchable register of engineers in Jamaica.", "Verify the appointed professional’s current practising status, discipline and scope."],
  ["Site approval", "Kingston & St Andrew Municipal Corporation", "KSAMC describes building applications for sites in Kingston and St Andrew.", "Confirm the authority for the actual parish, then check the approved site, drawings, inspection stages and conditions."],
  ["Payment", "Scotiabank Jamaica", "Scotiabank describes internet merchant processing. No merchant approval is recorded here.", "Obtain a merchant agreement and approved host. Confirm JMD settlement, fees and refunds with the provider."],
  ["Insurance", "Key Insurance", "Contractor all risk cover is available for enquiry. Key asks for the full contract value.", "Obtain signed terms for the actual site and scope. Verify workshop, transit, liability and product cover separately."],
  ["Company", "Companies Office of Jamaica", "The official company search is the starting point. No company extract was verified in this review.", "Match the registered entity and authorized signers to the contract, bank and insurance records before accepting funds."],
  ["Market", "Modular Jamaica", "An existing Jamaican provider advertises locally made steel building systems. A national first is unsupported.", "The feature a customer can try here is a timber wall, a Neueklasse cassette estimate, and a numbered workshop list."],
];

function Page() {
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-xs tracking-[0.22em] text-sage">JAMAICA　 /　 {EDITION.label.toUpperCase()}</p>
        <h1 className="mt-2 max-w-3xl display text-pine">What we can verify.</h1>
        <p className="mt-4 max-w-2xl text-sage">A public listing can help you compare materials. A signed offer needs a supplier, a quantity and a delivery date you can rely on. These are the checks between the two. No supplier, bank or public body listed here has endorsed Bucht Werke through this page.</p>
        <ul className="mt-8 grid gap-4">
          {CHECKS.map(([kind, name, body, next]) => (
            <li key={kind} className="border border-line bg-paper p-5">
              <p className="text-xs tracking-[0.14em] text-sage">{kind}</p>
              <h2 className="mt-1 text-2xl text-pine">{name}</h2>
              <p className="mt-2 text-sm">{body}</p>
              <p className="mt-2 text-sm text-sage">Next check. {next}</p>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
