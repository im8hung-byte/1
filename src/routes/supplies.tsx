import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { EDITION } from "@/lib/edition";
import { BIN, CEMENT_RANGE, KBAN_TUBES, MARKET, MARKET_FX, OFFERS, PENDING, RELEASE, TAX, TIMBER, gctOn, money, skus, takeFromBin, timberPerPanel } from "@/lib/supplies";

export const Route = createFileRoute("/supplies")({ component: Page });

function Page() {
  const pack = timberPerPanel();
  const gct = gctOn(pack);
  const old = gctOn(pack, TAX.gctBefore);
  const phone = gctOn(pack, TAX.telephoneGct);
  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-xs tracking-[0.18em] text-sage">SUPPLIES · {EDITION.label.toUpperCase()}</p>
        <h1 className="display mt-3 text-pine">Prices for the works. Not the house.</h1>
        <p className="mt-4 max-w-2xl text-sage">
          Timber, glass, zinc and hinges are bought. Neueklasse cassettes are made from them, then assembled into the house. Graham’s Hardware, Greenwood Plaza, and Hardware & Lumber. {RELEASE.status} Read on {RELEASE.asOf}. Cite them through {RELEASE.until}. After that date they come off unless a new price is read. GCT is added only where the seller’s page said it is added.
        </p>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-sage">
              <tr>
                <th className="py-2 font-normal">Piece</th>
                <th className="py-2 font-normal">Graham’s</th>
                <th className="py-2 font-normal">Greenwood</th>
                <th className="py-2 font-normal">Gap</th>
              </tr>
            </thead>
            <tbody>
              {skus().map((sku) => {
                const graham = OFFERS.find((offer) => offer.sku === sku && offer.seller === "Graham's Hardware");
                const green = OFFERS.find((offer) => offer.sku === sku && offer.seller === "Greenwood Plaza");
                const gap = graham && green ? green.price - graham.price : null;
                return (
                  <tr key={sku}>
                    <td className="border-t border-line py-2 text-pine">{sku}</td>
                    <td className="border-t border-line py-2">{graham ? money(graham.price) : "—"}</td>
                    <td className="border-t border-line py-2">{green ? money(green.price) : "—"}</td>
                    <td className="border-t border-line py-2 text-sage">{gap === null ? "One source" : money(gap)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-sage">Graham’s and Greenwood are on the same release as Hardware & Lumber. {RELEASE.status} Through {RELEASE.until}.</p>
        <section className="mt-12">
          <h2 className="text-3xl text-pine">Hardware & Lumber. Same release.</h2>
          <ul className="mt-4 divide-y divide-line text-sm">
            {PENDING.map((row) => (
              <li key={row.sku} className="grid gap-1 py-3 md:grid-cols-[1.4fr_auto]">
                <span className="text-pine">{row.sku}</span>
                <span>{money(row.price)}</span>
                <span className="text-sage md:col-span-2">{row.ref} Signing pending.</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-sage">{CEMENT_RANGE.note} {money(CEMENT_RANGE.low)} to {money(CEMENT_RANGE.high)} a {CEMENT_RANGE.bag} bag. The Hardware & Lumber Carib bag above is the only named price.</p>
        </section>
        <section className="mt-12">
          <h2 className="text-3xl text-pine">K-Ban hollow section.</h2>
          <p className="mt-3 max-w-2xl text-sm text-sage">These are the K-Ban prices. None of them is the corner. The corner is Greenwood Plaza SEC-HOL-3X3-10G, a 3 in × 3 in tube, 10 gauge, 20 ft, at J$16,495. That page does not print whether GCT is inside the figure, so tax is not added. A corner is 124 inches. Two corners are 248 inches. The 20 ft stick is 240 inches, so one stick is one corner.</p>
          <ul className="mt-4 divide-y divide-line text-sm">
            {KBAN_TUBES.map((row) => (
              <li key={row.sku} className="grid gap-1 py-3 md:grid-cols-[1.4fr_auto]">
                <span className="text-pine">{row.sku}</span>
                <span>{money(row.price)}</span>
                <span className="text-sage md:col-span-2">{row.ref}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-12">
          <h2 className="text-3xl text-pine">Windows, glass, zinc. Not yet signed.</h2>
          <p className="mt-3 max-w-2xl text-sage">
            Windows, glass, zinc and hinges are bought. They are not Neueklasse cassettes. Each is made to order. A small number is kept on hand and is cut when the line is quiet. An order takes the pieces on hand first. The rest is made for that order. Signing is pending through {RELEASE.until}.
          </p>
          <ul className="mt-4 divide-y divide-line text-sm">
            {BIN.map((row) => {
              const draw = takeFromBin(row.onHand, row.onHand + 2);
              return (
                <li key={row.sku} className="grid gap-1 py-3 md:grid-cols-[1.4fr_auto]">
                  <span className="text-pine">{row.sku}</span>
                  <span>{money(row.price)}</span>
                  <span className="text-sage md:col-span-2">{row.seller}. {row.ref} {row.onHand} on hand. An order for {row.onHand + 2} takes {draw.fromBin} from the bin and makes {draw.toOrder}. Not signed.</span>
                </li>
              );
            })}
          </ul>
          <h2 className="mt-12 text-3xl text-pine">Home Depot, times three</h2>
          <p className="mt-3 max-w-2xl text-sm text-sage">
            A shelf price from Home Depot, or from Uline where Home Depot did not print one, times {MARKET_FX.factor}, at the Bank of Jamaica {MARKET_FX.side} rate of {MARKET_FX.usd} on {MARKET_FX.asOf}. The three covers import duty and tax. It is not a Jamaican quote, and it is not signed. A price already on a Jamaican shelf is not multiplied.
          </p>
          <ul className="mt-4 divide-y divide-line text-sm">
            {MARKET.map((row) => (
              <li key={row.code} className="grid gap-1 py-3 md:grid-cols-[1.4fr_auto]">
                <span className="text-pine">{row.code} · {row.sku}</span>
                <span>{money(row.price)} / {row.unit}</span>
                <span className="text-sage md:col-span-2">{row.seller ?? "Home Depot"}. US${row.usd} × {MARKET_FX.factor} × {MARKET_FX.usd}. {row.ref}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-12 text-3xl text-pine">Still no printed price</h2>
          <ul className="mt-4 list-disc pl-5 text-sm text-sage">
            <li>The corner is Greenwood SEC-HOL-3X3-10G, 3 in × 3 in, 10 gauge, 20 ft, at J$16,495. The page does not print whether GCT is inside that figure, so it is not added.</li>
            <li>K-Ban 2525-144 is still J$12,852 and still has no printed length. It is not the corner.</li>
            <li>This roof is one slope, so it has no valley. The Graham’s valley piece is J$481. A search listing showed J$495.43. Neither printed a length, so it is not used.</li>
            <li>Water leaves along the back. The front is high. A Greenwood PVC gutter is 6 in × 13 ft at J$3,195. Two sticks meet on a joint bracket at J$695. A run takes two stop ends at J$395 and one outlet at J$1,095. Mini’s back is four bays, the same length as the front.</li>
            <li>Support brackets are J$195. Greenwood does not print a spacing. The count uses FloPlast’s published maximum of 1 metre for standard PVC gutter, with one bracket at each end. It is not a Greenwood instruction.</li>
            <li>The downpipe is printed as 3 in × 13 in at J$2,995. One piece does not reach the ground. Mini’s drop is 104 inches, so the figure takes eight pipes and seven connectors at J$495. A house with an upper row drops 130 inches and takes ten pipes. A 92° bend at J$795 turns the water out of the outlet. A shoe at J$395 turns it off the wall. The 112° bend is also J$795 and is not in the figure. Clips are J$295, at FloPlast’s published maximum of 1.8 metres.</li>
          </ul>
        </section>
        <section className="mt-12 max-w-3xl">
          <h2 className="text-3xl text-pine">Tax on one timber pack</h2>
          <p className="mt-3 text-sage">{TIMBER.why} Pack price uses {TIMBER.sticksPerPanel} × {money(TIMBER.each)} from {TIMBER.seller}.</p>
          <ul className="mt-6 divide-y divide-line text-sm">
            <li className="flex justify-between py-3"><span>Price, as published</span><span>{money(pack)}</span></li>
            <li className="flex justify-between py-3"><span>GCT {TAX.gct * 100}% in force since {TAX.gctSince}, if the price is before tax</span><span>{money(gct)}</span></li>
            <li className="flex justify-between py-3"><span>Price plus that GCT</span><span>{money(pack + gct)}</span></li>
            <li className="flex justify-between py-3"><span>16.5% GCT, the rate until {TAX.gctBeforeUntil}. Not applied.</span><span>{money(old)}</span></li>
            <li className="flex justify-between py-3"><span>25% is GCT on telephone services, not on timber. Not applied.</span><span>{money(phone)}</span></li>
            <li className="flex justify-between py-3"><span>SCT on this timber. It is not a prescribed SCT good.</span><span>{money(TAX.sctOnTimber)}</span></li>
          </ul>
          <p className="mt-6 text-sm text-sage">
            Do not add GCT a second time if the published price already includes it. GCT registration is required above {money(TAX.registrationThreshold)} a year from {TAX.thresholdSince}. Cement is only a published range, {money(1450)} to {money(1600)} a 50 kg bag, so it is not a line in the table. A tax invoice and the monthly return are still yours to file.
          </p>
          <Link to="/development" className="mt-8 inline-block text-sm text-pine">Use this pack on the lot screen</Link>
        </section>
      </div>
    </Shell>
  );
}
