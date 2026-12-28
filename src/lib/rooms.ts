import { LABOUR_NOTE } from "@/lib/labour";

export type RoomId = "studio" | "design" | "enterprise" | "structure" | "tower" | "zone" | "line" | "operating" | "business" | "team" | "evidence";

type Room = { kicker: string; title: string; lede: string; sections: { title: string; body: string }[] };

const piece = "A Neueklasse cassette is plywood in a 2×4 frame. The bolts stay on the edge. They are never on the face.";

export const ROOMS: Record<RoomId, Room> = {
  studio: {
    kicker: "STUDIO",
    title: "The piece, before it is a wall.",
    lede: piece,
    sections: [
      { title: "The face", body: "The plywood is the face. It is inset in the frame. A fixing through that face is not this cassette." },
      { title: "The edge", body: "The bolt passes through the timber edge, or through the neighbouring stile. Two bolts in the height is the pattern." },
      { title: "Rates", body: LABOUR_NOTE },
    ],
  },
  design: {
    kicker: "DESIGN",
    title: "One bay is already the house.",
    lede: "Fifty inches, then fifty again. A straight run does not need a post. A turn does.",
    sections: [
      { title: "The joint", body: "Cassettes meet on the same joint. A short code is named. It does not stop an order that has been paid." },
      { title: "The roof", body: "The roof is added. It does not cut a cassette. Zinc covers the roof cassette, with two grooves for the lap on both sides." },
      { title: "The floor", body: "A slab needs no floor cassette. A floor cassette is one ply sheet, square-edged and flush, so the next one meets it level." },
    ],
  },
  enterprise: {
    kicker: "ENTERPRISE",
    title: "The same piece, at the size of a person.",
    lede: "One cassette is a load for a track. The house becomes large by adding pieces.",
    sections: [
      { title: "Money", body: `${LABOUR_NOTE} The selling price is twice the counted materials plus that labour.` },
      { title: "Tax", body: "GCT is the tax switch. 15% is added at settlement only when that switch is on. It is not inside the cassette price." },
      { title: "Suppliers", body: "Published prices stand as they are. They are not signed, and they are not fixed past 26 June 2027." },
    ],
  },
  structure: {
    kicker: "STRUCTURE",
    title: "Five Neueklasse codes and one joint.",
    lede: "Solid, glazed, door, service, and upper. The joint is shared. A layout is a mix of those cassettes, not a new construction each time.",
    sections: [
      { title: "Codes", body: "SO solid wall, GL glazed wall, DR door, SV service, UP upper. Floor and roof are the same idea, used when the customer chooses them." },
      { title: "The joint", body: "Cassettes meet on the same joint. A short code is named. It does not stop an order that has been paid." },
      { title: "Rates", body: LABOUR_NOTE },
    ],
  },
  tower: {
    kicker: "TOWER",
    title: "The short upper row.",
    lede: "The upper cassette is 50 by 26 by 3½. It sits on the lower row. It is not a cut in the roof.",
    sections: [
      { title: "Where it is used", body: "Where a layout names uppers, they are the short row. Mini names none. Do not invent an upper row to make that drawing taller." },
      { title: "The roof above it", body: "Roof cassettes go on after the walls. They bring their own side enclosures. The front is high. Water leaves along the back." },
      { title: "The corner", body: "The corner is a Greenwood 3 inch square tube, 10 gauge, 20 ft. It is not a wood post." },
    ],
  },
  zone: {
    kicker: "ZONE",
    title: "The piece the bench cuts.",
    lede: "The desk counts the codes. The bench cuts that count.",
    sections: [
      { title: "The day", body: "A cassette cut today waits until the next day to be assembled. The oldest accepted order is first." },
      { title: "A short code", body: "One short code makes the order conditional. It can still be settled. It is made after that." },
      { title: "Rates", body: LABOUR_NOTE },
    ],
  },
  line: {
    kicker: "LINE",
    title: "The same piece, through the shop.",
    lede: "Queued, then cut, then assembled. A ticket is not marked assembled because the wall looks done from across the yard.",
    sections: [
      { title: "Reserve", body: "Accepting a request reserves free stock. Cutting comes after the books are settled, unless the order is finished stock." },
      { title: "Dispatch", body: "Every ticket is assembled, or the order is stock. The books are already settled. Then it can leave." },
      { title: "The card", body: "The payment card stays off until you turn that switch on. The page does not take a card number." },
    ],
  },
  operating: {
    kicker: "OPERATING",
    title: "Tall enough to walk beside.",
    lede: "A solid cassette is 50 by 98 by 3½ inches. It is a load for a path, not a truck-sized panel.",
    sections: [
      { title: "Carry", body: "Road, track, or carry. The slope is a note to the desk. It does not change the cassette." },
      { title: "Repair", body: "Name the bay. Take the edge bolts out. Lift the cassette. Put the replacement in. Bolt the edge. The rest of the house stays." },
      { title: "Money", body: `${LABOUR_NOTE} The selling price is twice the counted materials plus that labour.` },
    ],
  },
  business: {
    kicker: "BUSINESS",
    title: "The price is the register.",
    lede: "Twice the counted materials and the labour, rounded to the dollar. Tax is not inside that figure.",
    sections: [
      { title: "Money", body: `${LABOUR_NOTE} The selling price is twice the counted materials plus that labour.` },
      { title: "What is not in it", body: "A slab is not inside a piece. The four corner tubes are not inside a piece. The site and the carry are not inside a piece." },
      { title: "Suppliers", body: "Supplier prices stand as published. Signing is still pending." },
    ],
  },
  team: {
    kicker: "TEAM",
    title: "Three seats.",
    lede: "A customer asks. Staff estimate, produce, dispatch, and verify. The founder keeps finance, technical release, and every rule.",
    sections: [
      { title: "A duty", body: "A duty is not a second login. The same door, a different seat." },
      { title: "The deputy", body: "If the deputy is off, settlement and dispatch stay with the founder. The day does not send the house by itself." },
      { title: "The apprentice", body: LABOUR_NOTE },
    ],
  },
  evidence: {
    kicker: "EVIDENCE",
    title: "The piece itself.",
    lede: "If a page names a price, it is the register, not a number copied from an old scan.",
    sections: [
      { title: "The wage", body: LABOUR_NOTE },
      { title: "The tax", body: "GCT is the tax switch. 15% since 1 April 2020. 16.5% is the old rate. 25% is not this timber. SCT on this wood is zero." },
      { title: "The offer", body: "Accepting the offer is not paying. The payment card stays off until you turn it on." },
    ],
  },
};
