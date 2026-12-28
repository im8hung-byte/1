export const ROOM_IDS = [
  "studio",
  "team",
  "design",
  "development",
  "digital",
  "enterprise",
  "evidence",
  "operating",
  "structure",
  "tower",
  "zone",
  "line",
  "help",
  "business",
] as const;

export type RoomId = (typeof ROOM_IDS)[number];

export type RoomCopy = {
  kicker: string;
  title: string;
  lede: string;
  sections: { title: string; body: string }[];
};

export const ROOMS: Record<RoomId, RoomCopy> = {
  studio: {
    kicker: "STUDIO",
    title: "Nothing is drawn once the mix is fixed.",
    lede: "The studio names a layout. It does not redraw a wall for one plot. Mini, Base, Front, Hall, and Mill are the drawings the mill is allowed to cut. Each is a mix of Neueklasse cassettes.",
    sections: [
      { title: "Fixed mix", body: "Each layout has a count of solid, glazed, door, service, and upper Neueklasse cassettes. Copies multiply that count. They do not add a window." },
      { title: "The brief", body: "Slope, facing, and access are recorded on the request. They tell the shop how the house meets the ground. They do not change the cassette mix." },
      { title: "What is not drawn", body: "There is no custom elevation on this site. A plot that needs a different wall is a different layout, and that layout does not exist until the founder adds it." },
    ],
  },
  team: {
    kicker: "TEAM",
    title: "Three seats, and no fourth.",
    lede: "The founder opens the day and settles it. The shop runs the work. A customer can ask for a layout and follow it. Nobody else has a seat.",
    sections: [
      { title: "Founder", body: "Creates the first account, adds staff and customers, sets the hands on the bench, the tax percent, and the five switches. Only the founder settles an order." },
      { title: "Staff", body: "Accepts, buys, cuts, assembles, scraps, dispatches, and takes a deposit. Staff cannot change a switch or post a settlement." },
      { title: "Customer", body: "Signs in, sends a request, and reads their own orders. The desk does not open for a customer." },
    ],
  },
  design: {
    kicker: "DESIGN",
    title: "A house is Neueklasse cassettes, assembled.",
    lede: "Design here means the choice of a layout and the site note that travels with it. The joint, the cassette, and the rate stay the same from one parish to the next.",
    sections: [
      { title: "Choose", body: "The visitor picks Mini, Base, Front, Hall, or Mill, and how many copies. The modelled price is that layout’s price times the copies." },
      { title: "Hold", body: "A short code is named and a buy is opened. The order is conditionally approved. It proceeds once the books are settled." },
      { title: "Leave", body: "The enterprise holds the house until the books are settled and it is dispatched. Assembly alone does not let it leave. If the founder is away, and deputy is off, the cassettes stay." },
    ],
  },
  development: {
    kicker: "DEVELOPMENT",
    title: "What this site runs, and what it does not.",
    lede: "The shop day, the tickets, the buys, the roles, and the invoice are here. The original host and the recovery archive are not.",
    sections: [
      { title: "In the site", body: "Five layouts, the Neueklasse cassette codes, a 25-line operation register, a day sized by the hands on the bench, and accounts that post only when an order is settled." },
      { title: "Modelled", body: "Rates, minutes, and contribution are shop models in Jamaican dollars. They are not supplier quotations and they are not a filed tax return." },
      { title: "Not on the site", body: "The recovery archive is still not loaded. The shop record itself is shared: a second signed-in seat sees the same orders." },
    ],
  },
  digital: {
    kicker: "DIGITAL",
    title: "This site is the practice. It is not the archive.",
    lede: "The public rooms and the desk are the working site. Signing in keeps a seat in this browser. It does not publish the recovery volumes.",
    sections: [
      { title: "One record", body: "Quotes, stock, tickets, cash, users, and invoices stay together. The founder can add a person. A customer sees only the requests they sent." },
      { title: "The seats", body: "Founder, staff, and customer are different seats. A switch still stops the shop even when the right person is signed in." },
      { title: "The archive", body: "The old volumes remain the archive behind the practice. They are not pages on this site." },
    ],
  },
  enterprise: {
    kicker: "ENTERPRISE",
    title: "Showroom, desk, mill, record.",
    lede: "Bucht Werke at Jack’s Hill is one practice. The showroom is read. The desk decides. The mill cuts Neueklasse cassettes. The record remembers. Assembled, the cassettes make the house.",
    sections: [
      { title: "Showroom", body: "Layouts, the mill, the cassette mix, the company, and a request. No payment is taken in the showroom." },
      { title: "Desk and mill", body: "The desk reserves stock, opens buys, and runs the day. The mill’s capacity is twelve Neueklasse cassettes cut and eight assembled for each hand." },
      { title: "Record", body: "Settlement writes a ledger line and an invoice. Contribution is price minus material minus the labour allowance. Tax is added only if the founder sets a percent." },
    ],
  },
  evidence: {
    kicker: "EVIDENCE",
    title: "A settled order has a trail.",
    lede: "An open request is a note. An accepted order has tickets and reserved stock. When the books are settled there is a ledger line and an invoice, and the house is still here.",
    sections: [
      { title: "Before acceptance", body: "The request records the person, the parish, the layout, the copies, and the site: slope, facing, access." },
      { title: "On the floor", body: "Each Neueklasse cassette code is a ticket. A day cuts and assembles within the capacity of the hands. A scrap destroys cut cassettes and can open a buy." },
      { title: "After settlement", body: "The invoice lists material, labour allowance, contribution, and tax if a percent is set. The ledger keeps the contribution. The cassettes stay until the enterprise dispatches them." },
    ],
  },
  operating: {
    kicker: "OPERATING",
    title: "The day, in the order the shop uses.",
    lede: "Read the week. Receive what was bought. The books are settled before a house is made. Then cut what is queued, and assemble what was already cut. The enterprise dispatches only after the invoice is closed.",
    sections: [
      { title: "Morning", body: "Today shows the next days before they are spent. The oldest accepted order is first. A held ticket is skipped." },
      { title: "The bench", body: "A day has 360 productive minutes a hand. Two hands have 720. Assembly uses them first, then cutting uses what is left. A solid cassette takes 162 minutes. The founder can change the hands." },
      { title: "Leaving", body: "When the books are settled and every ticket is assembled, the enterprise can dispatch. Until then the cassettes stay. The invoice is already written." },
    ],
  },
  structure: {
    kicker: "STRUCTURE",
    title: "Five Neueklasse codes and one joint.",
    lede: "Solid, glazed, door, service, and upper. The joint is shared. A layout is a mix of those cassettes, not a new construction each time.",
    sections: [
      { title: "Codes", body: "SO solid wall, GL glazed wall, DR door, SV service, UP upper. The rack, the buy, and the ticket all use the same five Neueklasse codes." },
      { title: "The joint", body: "Cassettes meet on the same joint. A short code is named. It does not stop an order that has been paid." },
      { title: "Rates", body: "Each code has a modelled material rate. Labour is an allowance per Neueklasse cassette, split across mark, cut, machine, finish, and fit." },
    ],
  },
  tower: {
    kicker: "TOWER",
    title: "Upper is a Neueklasse code, not a second house.",
    lede: "UP is the upper cassette in the mix. A layout that carries more of them is a taller count of the same system. There is no separate tower product.",
    sections: [
      { title: "In the mix", body: "Base carries six upper cassettes. Front carries eight. Mill carries eight. Mini carries two. Copies multiply them with the rest of the set." },
      { title: "On the ticket", body: "Upper cassettes are reserved, cut, and assembled with the other codes. They do not jump the queue." },
      { title: "Not a type", body: "Asking for a tower does not create a layout. The request has to name Mini, Base, Front, Hall, or Mill." },
    ],
  },
  zone: {
    kicker: "ZONE",
    title: "Yard, rack, and bench.",
    lede: "The hill is the place. The practice divides it into the yard a house leaves across, the rack where Neueklasse cassettes are free or reserved, and the bench where a day is cut.",
    sections: [
      { title: "Yard", body: "A request names the parish and the access: road, track, or carry. That is the yard note. It does not change the cassette count." },
      { title: "Rack", body: "Received minus reserved is free. Accepting reserves the whole mix or it does not accept. A buy adds to received when it is paid for and taken in." },
      { title: "Bench", body: "Queued, held, cut, assembled, issued. The floor shows those columns. Today is where the day is run." },
    ],
  },
  line: {
    kicker: "LINE",
    title: "The register is a list of operations.",
    lede: "Each code in a layout is marked, cut, machined, finished, and fitted. Five codes and five operations make twenty-five lines when every code is used. The minutes sum to the labour allowance.",
    sections: [
      { title: "Minutes", body: "Mark 6, cut 18, machine 12, finish 10, fit 14. Sixty minutes of modelled work on one Neueklasse cassette. These are not a time study." },
      { title: "Money", body: "Labour is the register for that cassette: J$5,900 for a solid, more for a glazed bay or a door, J$3,700 for an upper. The selling price is twice material plus that labour." },
      { title: "Quantity", body: "The older quantity lines still group Neueklasse cassettes by code. The operation lines say what the bench does to each of them." },
    ],
  },
  help: {
    kicker: "HELP",
    title: "How to use the site.",
    lede: "Read the showroom without an account. Sign in to send a request or to open the desk. The first person to open an account is the founder.",
    sections: [
      { title: "A visitor", body: "Layouts, the mill, and the library can be read freely. Follow looks up a request number without an account." },
      { title: "An account", body: "Open Enter. If there is no founder yet, create that account. The founder then adds staff and customers from People. A password needs 8 characters. It is kept as a hash." },
      { title: "A request", body: "Sign in, choose a layout, name the plot, and send it. The customer sees it on Account. The shop sees it on Quotes." },
    ],
  },
  business: {
    kicker: "BUSINESS",
    title: "What is sold is a layout of Neueklasse cassettes.",
    lede: "The shop sells the cassettes on the drawing, at one price. A house can carry a ply floor, a zinc roof, and extra cassettes for a fence or a shower. If a code is short, the order is conditionally approved and proceeds once it is paid. The founder settles the books before a house is made. If the founder is away, and deputy is off, the cassettes stay.",
    sections: [
      { title: "The offer", body: "The modelled price is the layout price times the copies. Material and labour are costs inside that price. Contribution is what remains." },
      { title: "Cash", body: "A deposit can be taken after acceptance, up to the balance. Settlement collects what is still unpaid. A buy is paid at the modelled cassette rate when it is received." },
      { title: "Tax", body: "Tax is off until the founder sets a percent, from 0 to 30. It is added on the invoice. It does not change the contribution line." },
    ],
  },
};
