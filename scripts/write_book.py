"""Write the 177-page Jack's Hill book. Prices match the live register: twice material and labour. Tax is not inside the figure."""

from pathlib import Path
import math
import pymupdf

OUT = Path("/workspace/public/docs/Jacks_Hill_One_Book.pdf")
SCANS = Path("/workspace/public/docs/Jacks_Hill_One_Book_scans.pdf")
IMG = Path("/workspace/public/book")

SELL = {
    "SO": ("Solid wall", 10897.96, 1279.61, 162, "50 × 98 × 3½ in", "A wall, a fence, a deck wall. The material is two side rails, two cross rails, one ply sheet, four bolts, four washers, and four grade 8 nuts. The old J$17,731.02 allowance is not a part."),
    "GL": ("Glazed wall", 23571.96, 1895.72, 240, "50 × 98 × 3½ in", "Light, or the open side of a shower. The material is the open frame plus one 36 × 36 window at J$17,000. The old J$41,800 allowance is not a part."),
    "DR": ("Door", 23615.96, 2180.07, 276, "50 × 98 × 3½ in", "A way through. The material is the open frame, a pine door 36 × 80 at J$12,875, three 4 in hinges at J$600, and a Yale 8980 at J$2,369. The old J$48,500 allowance is not a part. The deadbolt is not required."),
    "SV": ("Service", 10897.96, 1611.36, 204, "50 × 98 × 3½ in", "A wet wall or a service face. Same counted bill as a solid. No extra bought part is on this face. The old J$25,000 allowance is not a part."),
    "UP": ("Upper", 5147.46, 710.89, 90, "50 × 26 × 3½ in", "A short bay above a line. The material is one short frame, a quarter sheet of ply, four bolts, four washers, and four grade 8 nuts. The old J$9,800 allowance is not a part."),
    "FL": ("Floor, ply", 10897.96, 1279.61, 162, "50 × 98, ply flush across the whole cassette", "A deck, when there is no slab. Same counted bill as a solid wall."),
    "RF": ("Roof, zinc", 9146.96, 1279.61, 162, "50 × 98, zinc, two-groove lap both sides", "A cover"),
}

LABOUR = "Labour is a HEART/NSTA carpentry apprentice employed on the bench. The wage is the national minimum from 1 July 2026, J$17,000 a week, because the 2025 apprenticeship stipend of J$13,500 to J$16,500 is below that legal floor and is not used. A registered trainee reduces the employer's HEART contribution by J$150 a week. The hour costs J$473.92875. It is not a finished carpenter's rate. Training costs the apprentice nothing. The programme runs 1 to 4 years and leads to NVQ-J."

def money(n):
    return f"J${n:,.0f}" if float(n) == int(n) else f"J${n:,.2f}"

def sell(code):
    name, material, labour, minutes, size, use = SELL[code]
    price = round((material + labour) * 2)
    return name, material, labour, minutes, size, use, price

LAYOUTS = [
    ("Mini", "20 × 20 ft inside the veranda line", {"SO": 9, "GL": 4, "DR": 1}, 12, 4),
    ("Base", "Nine bays by seven. The forty-foot span does not hold the earlier eighteen solids", {"SO": 14, "GL": 10, "DR": 4, "SV": 4, "UP": 6}, 63, 9),
    ("Front", "A 22 ft run in five bays", {"SO": 2, "GL": 2, "DR": 1, "UP": 5}, 5, 5),
    ("Hall", "Seven bays long and four bays deep. One long side is glass", {"SO": 13, "GL": 7, "DR": 1, "SV": 1, "UP": 7}, 28, 7),
    ("Mill", "Nine bays long and four bays deep. One door is a full cassette wide", {"SO": 19, "GL": 3, "DR": 1, "SV": 3, "UP": 9}, 36, 9),
]

GUTTER = 3195
JOINT = 695
END = 395
OUTLET = 1095
SUPPORT = 195
SPACING = 39.3701

def drop_for(upper):
    inches = 98 + (26 if upper else 0) + 6
    pipes = math.ceil(inches / 13)
    connectors = max(0, pipes - 1)
    clips = math.ceil(inches / 70.8661) + 1
    amount = pipes * 2995 + connectors * 495 + clips * 295 + 795 + 395
    return inches, pipes, connectors, clips, amount

def gutter_for(bays):
    edge = bays * 50 + max(0, bays - 1) * 0.125
    sticks = math.ceil(edge / 156) if edge else 0
    joints = max(0, sticks - 1)
    ends = 2 if sticks else 0
    outlets = 1 if sticks else 0
    supports = math.ceil(edge / SPACING) + 1 if edge else 0
    amount = sticks * GUTTER + joints * JOINT + ends * END + outlets * OUTLET + supports * SUPPORT
    return edge, sticks, joints, ends, outlets, supports, amount

def mix_price(mix, roof=0, floor=0):
    total = 0
    parts = []
    for code, qty in mix.items():
        price = sell(code)[6]
        total += qty * price
        parts.append(f"{qty} {sell(code)[0]} at {money(price)}")
    if roof:
        price = sell("RF")[6]
        total += roof * price
        parts.append(f"{roof} roof cassettes at {money(price)}")
    if floor:
        price = sell("FL")[6]
        total += floor * price
        parts.append(f"{floor} floor cassettes at {money(price)}")
    return total, parts

SECTIONS = [
    (1, 7, "The lesson"),
    (8, 83, "Company handbook"),
    (84, 92, "Adult field guide"),
    (93, 98, "Junior design lab"),
    (99, 100, "Pilot brief"),
    (101, 110, "Buyer guide"),
    (111, 118, "Homes"),
    (119, 128, "Cassette design"),
    (129, 139, "Workshop trial"),
    (140, 147, "Field journal"),
    (148, 170, "Evidence register"),
    (171, 177, "Request letters"),
]

def section_of(page):
    for start, end, name in SECTIONS:
        if start <= page <= end:
            return name, page - start + 1, end - start + 1
    return "The book", page, 177

# Unique page bodies. Each entry is the page number and a list of paragraphs.
# Missing numbers are filled from the outline below so the count is exactly 177.

HAND = []

def add(title, *paragraphs):
    HAND.append((title, list(paragraphs)))

add(
    "The piece",
    "The cassette is the root. Everything else is a count of that piece. A house is a count. A fence is a count. A shower wall is a count. A few bays to add later are a count.",
    "A wall cassette is 50 inches wide, 98 inches tall, and 3½ inches thick. The frame is pine, picture-framed, the way a 2×4 frames a sheet. The plywood sits inset. It is not a skin with bolts driven through the face.",
    "The bolt goes through the edge. On a run, edge meets edge. At a corner, the bolt goes through a Greenwood 3 inch square tube into that same 3½ inch edge. The head is not on the plywood, and it is not on the outside face.",
    "This price is twice the material and the labour. Nothing is added on top of that. The site is not in the figure. General Consumption Tax at 15 percent, the rate since 1 April 2020, is not in the figure. The old 16.5 percent is not in the figure. Special Consumption Tax on this timber is zero. Telephone GCT at 25 percent is not this tax.",
)
add(
    "What a house is",
    "A house on this book is a lower row of cassettes, a shorter upper row, and a roof that sits on top. The roof is its own addition. It has its own side enclosures. It does not cut down into the upper row, and it does not cut into the lower row.",
    "The floor is a choice. A concrete slab, or floor cassettes. A floor cassette is one plywood sheet, square-edged and flush across the whole piece, so the next one meets it level. It bolts the way a wall bolts, through the edge.",
    "The roof cassette is zinc across the whole piece, with a two-groove lap on both sides so the next roof locks to it. The zinc is the cover. Bolts are not marched across the zinc.",
    "The corner is a 3 in × 3 in hollow section, 10 gauge, 20 ft, from Greenwood Plaza, SKU SEC-HOL-3X3-10G, at J$16,495. The page does not print whether GCT is inside that figure, so tax is not added again. A corner is 124 inches. Two corners are 248 inches. A 20 ft stick is 240 inches, so one stick is one corner. The offcut is not a second corner. K-Ban 2.5 in × 2.5 in remains J$12,852 and is not the corner, because that page still prints no length. Steel angle remains a supply line. It is not the corner a customer is offered.",
)
add(
    "Own it",
    "The piece is small enough to carry on a track, and plain enough to learn. A person who can change a part on a car can change a cassette: hold what it was holding, take the bolts out of the edge, lift the piece, put the next one in.",
    "That is the privilege the piece offers. Not a speech about anyone's hardship. A thing you can know, repair, and add to, on land you can reach.",
    "Adding is the same piece. One more bay in a fence. A shower. A deck wall. A room. You do not throw the first count away to make the next one.",
    "Nothing on these pages takes a card. A request is written. The founder settles the books before the house is made, unless the house is already stock. If the founder is away and the deputy is off, the cassettes stay. The books do not wait on the trail.",
)
add(
    "The seven pieces",
    "Solid wall. Glazed wall. Door. Service. Upper. Floor. Roof. Those are the pieces. A layout is only a mix of them.",
    f"A solid wall sells at {money(sell('SO')[6])}. Material {money(sell('SO')[1])}, labour {money(sell('SO')[2])}, times two. It takes {sell('SO')[3]} minutes on the bench.",
    f"A glazed wall sells at {money(sell('GL')[6])}. A door sells at {money(sell('DR')[6])}. A service face sells at {money(sell('SV')[6])}. An upper sells at {money(sell('UP')[6])}.",
    f"A floor cassette sells at {money(sell('FL')[6])}, the same build as a solid wall, with the plywood flush on top. A roof cassette sells at {money(sell('RF')[6])}.",
)
add(
    "One short code",
    "If every code in the count is free, the desk accepts the request and reserves the pieces. If one code is short, the whole order is conditional. It is still approved. It proceeds when the books are settled.",
    "The short code opens a buy for the difference. The other codes stay reserved. The house is not sent up the track while the invoice is open.",
    "Settlement is the money. It is not the gate that lets a half-built house leave. The house leaves when the tickets are assembled and the desk marks it dispatched.",
    "A loose count, with no house plan, follows the same rule. Fencing, a shower, a deck wall, a few bays for later.",
)
add(
    "What is not signed",
    "These figures are the register. They are not a contract that a supplier has signed for longer than the yard can hold. A 3/4 treated sheathing sheet is carried at J$30,029.66, a Home Depot price of US$63.08 times three. It is not a Jamaican quote. Greenwood dress ply at J$7,895 is a different sheet. The corner tube is Greenwood SEC-HOL-3X3-10G at J$16,495 for 20 ft. The page does not print whether GCT is inside that figure. K-Ban 2525-144 is J$12,852 and still has no printed length. It is not the corner. Where a number is missing, the page says so.",
    "A treated 2×4×16 is carried at J$2,317.50 a stick. A 10 ft zinc sheet is carried at J$2,575. Steel angle, 2×1/4 by 6 m, is carried at J$10,937.38, and it is not a corner.",
    "Do not read an older paper over these numbers and mix them. The older scans are kept, apart from this book, so the record is not thrown away. The price you are offered is the price in this book and on the desk.",
    "Edition of this writing: the same rules as the site. Twice material and labour. Tax outside the figure. Card off.",
)
add(
    "How to read the rest",
    "The lesson is these seven pages. Then the handbook, the field guides, the pilot, the buyer pages, the five homes, the design of the piece, the workshop, the journal, the evidence, and the request letters.",
    "One hundred and seventy-seven pages. Twelve papers. None of the twelve is dropped. Each page has a job. If a page names a price, it is the register above, not a number copied from an old scan.",
    "You can take this book without the site. The site can be read without this book. They are the same count, the same piece, and the same refusal to take a card.",
    "Start with one bay if the whole house is too much for the day. The bay is already the house, at the size of one piece.",
)

# Handbook: 76 pages, built as a course that does not repeat the lesson word for word.
CODES = ["SO", "GL", "DR", "SV", "UP", "FL", "RF"]
for code in CODES:
    name, material, labour, minutes, size, use, price = sell(code)
    add(
        f"Handbook — {name}, the piece",
        f"Code {code}. {name}. Size {size}. Use: {use}.",
        f"Material: {money(material)}. Labour: {money(labour)}. {LABOUR} The sell price is twice that sum: {money(price)}.",
        f"The bench allows {minutes} minutes for one. Two hands share 720 productive minutes in a shop day when the bench is the limit. A day cuts what is queued. What was cut is assembled on a later day. The ticket says which.",
        "The bolts stay on the edge. If you are looking at a face full of bolt heads, you are not looking at this piece.",
    )
    add(
        f"Handbook — {name}, in a count",
        f"A {name.lower()} can be bought with a house or without one. Without a house it is still a Neueklasse cassette. It can go into a fence, an outdoor shower, a deck wall, or a run you will add to later.",
        f"On a house, this code is reserved with the rest of the mix. If the yard is short of {code} and long of the others, the order is conditional. One short code holds that rule. The order is not refused.",
        "The founder settles before it is made, unless the piece is already finished stock. Stock is not made again. It still does not leave until the books are settled and the desk dispatches it.",
        f"Do not add tax in your head and call it the price. The desk shows {money(price)} before tax. Tax is a switch.",
    )

STEPS = [
    ("Set the tube", "Stand the Greenwood 3 inch square tube. Plumb it. The tube is the corner. The cassette does not invent a corner by overlapping its face onto the next face. One 20 ft stick is one corner."),
    ("Bolt the edge", "The bolt passes through the post, or through the neighbouring stile, into the 3½ inch edge. Two bolts in the height is the pattern used on the piece. Not a field of bolts on the plywood."),
    ("Keep the face clean", "The plywood is the face you live with. It is inset in the frame. You do not drive a fixing through it to hang the structure. A picture, a shelf, a hook, later, is a different and smaller fixing."),
    ("Meet the next bay", "Fifty inches, then fifty again. The stiles touch. The bolts are between them. A straight run does not need a post. A turn does."),
    ("Hang the upper row", "The upper cassette is the short one, 50 by 26 by 3½. It sits on the lower row. It is the same idea, a frame and a face, at a height that closes the wall under the roof."),
    ("Choose the floor", "A slab needs no floor cassette. Floor cassettes are for when the customer does not choose a slab. The plywood is one sheet, flush, square-edged. The next sheet meets it with no step."),
    ("Set the roof on", "Roof cassettes go on after the walls. They cover themselves with zinc and a small overhang. The lap is two grooves, both sides. The roof brings its own side enclosures. It is not cut into the wall."),
    ("Leave a door as a door", "A door cassette is the way through. It is 50 by 98, like a solid wall, with the leaf in the frame. You do not cut a hole in a solid cassette and call it a door."),
    ("Glaze where you want light", "A glazed cassette is the light. It is also the open side of a shower if that is the count. The glass is in the frame. The bolts are still on the edge."),
    ("Service where water is", "A service cassette is the wet face. It is not a second kind of wall. It is the same edge, with the face prepared for a basin, a tap, or a stack."),
    ("Count before you cut", "The desk counts the codes. The bench cuts that count. If the count and the tickets disagree, stop and reconcile. Do not invent a cassette to make the wall look finished."),
    ("Reserve, then cut", "Accepting a request reserves free stock. Cutting comes after the books are settled, unless the order is stock already finished. A conditional order can be settled. It is made after that, not before."),
    ("Run the day", "Run the day once. Queued tickets are cut, up to the minutes. Cut tickets are assembled on a following day. Do not mark a ticket assembled because the wall looks done from across the yard."),
    ("Dispatch", "Dispatch is a mark on the book. Every ticket on the order is assembled, or the order is stock. The books are already settled. Then it can leave. The site does not book a carrier and does not take a card."),
    ("Repair a bay", "Name the bay. Hold the load it was holding. Take the edge bolts out. Lift the cassette. Put the replacement in. Bolt the edge. The rest of the house stays."),
    ("Add a bay", "Stop the run at a stile, not in the middle of a sheet. The next cassette uses the same edge. If the run turns, the post is there first."),
    ("Carry it", "One cassette is a load for a track, a stair, a narrow path. That is why the piece is 50 inches and not a whole wall. The house becomes large by adding pieces, not by arriving large."),
    ("Store it", "A finished cassette can sit as stock. It is allocated when an order needs that code. It is not a second product. It is the same piece, made when the bench was not full."),
    ("The buy", "A short code opens a buy for the difference. Receiving the buy puts the pieces into stock. The order does not become free of the short code by wishing. The ticket waits, the books can still be settled."),
    ("The seats", "A customer asks. Staff estimate, produce, dispatch, and verify. The founder keeps finance, technical release, and every rule. A duty is not a second login. The same door, a different seat."),
    ("The switches", "The founder can turn a rule on or off and turn it back. Showroom, intake, orders, production, dispatch, finance, payments, tax, and the deputy are switches. Payments start off. The card stays off until that switch is on, and even then the page does not take a card number."),
    ("The deputy", "If the deputy is off, dispatch and settlement stay with the founder. The day does not send the house by itself. The company does not. The book does not. A person with the seat does, or the cassettes stay."),
    ("Tax, stated", "GCT in force is 15 percent, since 1 April 2020. The old rate was 16.5 percent, and it is not applied. SCT on this timber is zero. Telephone GCT at 25 percent is a different tax. None of them is inside the cassette price. GCT is the tax switch. It is added at settlement only when that switch is on."),
    ("What the yard has priced", "Treated 2×4×16 at J$2,317.50. Zinc, 10 ft, at J$2,575. Steel angle at J$10,937.38. The corner tube is Greenwood SEC-HOL-3X3-10G, 3 in × 3 in, 10 gauge, 20 ft, at J$16,495. The page does not print whether GCT is inside that figure. K-Ban 2525-144 is J$12,852 and is not the corner. A 3/4 treated sheathing sheet is J$30,029.66, from US$63.08 times three. Greenwood dress ply, 3/4, is J$7,895 and is not that sheet. The front of the roof is high. Water leaves along the back on a Greenwood PVC gutter, 6 in by 13 ft, at J$3,195. The drop is a stack of Greenwood downpipes, 3 in by 13 in, at J$2,995, joined by a connector at J$495, turned by a 92° bend at J$795, and kicked off the wall by a shoe at J$395. The Graham’s valley piece is J$481 and has no printed length, so it is not used."),
    ("What a customer sees", "The house, the showroom, the builder, the shop, the homes, the book, the papers, the lesson, and a request. The desk, the costs, and the switches stay behind the door."),
    ("A worked Mini", "Mini on a slab, roof on: 9 solid, 4 glazed, 1 door, 12 roof. No upper in the wall mix. No floor cassettes."),
    ("A worked Base", "Base on a slab, roof on: 14 solid, 10 glazed, 4 door, 4 service, 6 upper on the front, and 63 roof. Nine bays by seven is what a forty-foot span holds. Four solids from the earlier list do not fit, so they are not in the price."),
    ("Loose pieces", "A customer can ask for a quantity and no plan. The price is the sum of the pieces. Copies do not apply. The same conditional rule applies if a code is short."),
    ("Follow the request", "The public follow page shows the request number, the price, and the step: received, reserved, books settled, on the bench, assembled, released. It is not a payment page."),
    ("The offer", "The customer accepts the offer in writing on the request. The price holds to the date the edition names. Accepting the offer is not paying. Paying is settlement, by the founder, on the book."),
    ("Parish", "The request names a parish. Kingston, St Andrew, St Thomas, Portland, St Mary, St Ann, Trelawny, St James, Hanover, Westmoreland, St Elizabeth, Manchester, Clarendon, St Catherine. The parish is where it will stand. It does not change the cassette."),
    ("Slope and access", "Level, mild, or steep. Road, track, or carry. A carry path is why the piece is a cassette and not a truck-sized panel. The slope is a note to the desk, not a different product."),
    ("Copies", "A house request can ask for more than one of the same layout, up to twelve. Each copy is a full count. A loose request is one list, not copies."),
    ("The upper row on a house", "Where a layout names uppers, they are the short row. Where it names none, as Mini does, do not invent an upper row to make the drawing look taller. The roof still sits on the wall, with its own sides."),
    ("Floor cassettes on a house", "If the customer chooses ply instead of a slab, the cover count of that layout is added as floor cassettes. Mini's cover is 12. Base's cover is 63. Those numbers are the plan, not a decoration."),
    ("Do not double the roof", "The roof is added once, as the cover. It is not also hidden inside the wall mix. A page that adds the roof twice is wrong."),
    ("Labour is inside the twice", f"{LABOUR} It is already inside the times-two price. Do not add the labour again after the sell price."),
    ("Contribution", "The difference between the sell price and the material and the labour is the contribution. It is not a tax and it is not a card fee. There is no card fee, because there is no card."),
    ("A quiet showroom", "If the showroom switch is off, the house can still be read and a person can still ask, unless intake is also off. A quiet showroom is not a closed book."),
    ("Reconcile", "Reserved stock is the sum of the orders that hold it. If the rack and the orders disagree, align the reserved count to the orders. Do not align the orders to a hopeful rack."),
    ("A split ticket", "If the day has minutes for part of a ticket, the ticket splits. The part the day could take moves. The rest stays queued or cut. The quantities still add to the order."),
    ("Receiving", "A buy is received into stock. The code's received count rises. The order that was short can then be cleared, if the free count now covers it. Receiving is not dispatch."),
    ("The invoice", "Settlement writes an invoice. Material, labour, contribution, tax if the tax switch is on, and the total. The house has not left because an invoice exists."),
    ("The ledger", "The ledger line names the request, the price, the material, the labour, and the contribution. It is the books. It is not a bank message."),
    ("A deposit", "A deposit can be written against an accepted order. It reduces what is still to collect. It does not by itself dispatch the house. The balance is still settlement if the books are not yet closed."),
    ("Service after it leaves", "A service note belongs on an order that has left. It records a repair or a question. It does not reopen the price and it does not take a card."),
    ("Closing without a reservation", "An open request can be closed. A conditional request can be closed. Closing writes that nothing was reserved. An accepted order is not closed by that button."),
    ("People", "The founder adds a staff seat or a customer seat. A customer may also open their own seat once a founder exists. Staff do not become the founder by asking."),
    ("The password", "A password is at least eight characters. It is stored as a hash. Changing it needs the current one. No page in this book prints a password."),
    ("A copy of the book", "The founder can keep a copy of the book, clear the trading records, or put a copy back. Accounts are kept when the book is cleared. This is the founder's seat, not a customer's."),
    ("The edition", "The edition date is the date the offer holds to. This writing uses the register as it stands. When the edition moves, the sell prices move with it, still by the same rule: twice material and labour."),
    ("Two on one request", "Copies are the way to ask for two of the same layout. Do not write two layouts into one note and hope the desk splits them. Send a second request."),
    ("Glass is a cassette", "You do not cut a hole in a solid cassette and call it a window. You count a glazed cassette. The bolts remain on the edge of that frame."),
    ("The door leaf", "The leaf, the lock, and the hinges are inside the door's material figure. They are not a separate line a supplier has signed. The page does not invent that contract."),
    ("Lines with no signed price", "Washers, nuts, gutter, flashing, and the screen are not given a pretend price here. If they are not on the register, they are not in the total."),
    ("Conditional on the bench", "A conditional order that has been settled is allowed onto the bench. The short code's ticket still has to be made, which means the buy has to be received. The day does not invent the missing pieces."),
    ("The six steps", "Received. Reserved. Books settled. On the bench. Assembled. Released. The follow page uses those words. Skipping one in the yard does not skip it on the book."),
    ("What stays behind the door", "Cost, switches, stock, the ledger, and the people on the book are the shop. A customer who asks does not need them. The house, the price, and the request are enough."),
    ("The same joint everywhere", "Wall to wall, wall to post, floor to floor. The bolt is in the edge. Learn it once. The roof adds a lap of zinc on top of that discipline, and it does not replace it."),
    ("A number you can recompute", "Add material and labour. Multiply by two. Round to the nearest dollar. That is the sell price. Anyone can recompute a line in this book. A line that fails that test is a mistake."),
    ("Hold the offer to the edition", "The price a customer accepts is the price of the edition, held to the date the edition names. A later change of the register does not rewrite a request already accepted."),
    ("Write the count, then stop", "When the codes are written, stop. Do not add a percentage for luck, a fee for the page, or a second labour. The register is complete when the codes are complete."),
]

# The loop above plus STEPS may not land on 76. We trim or extend in the assembler.

ADULT = [
    ("Start with one wall", "Choose a length in fifties. Assign a purpose to each bay: solid, glass, door, service. Price the bays before you price a feeling. The picture is not the quote."),
    ("No finished myth", "These pages do not claim a completed estate, a tested prototype in every parish, or a mortgage replaced. They claim a piece with a size, a joint, and a price."),
    ("The wall comes first", "Roof and floor are options on the same joint. If you cannot say how two stiles bolt, you cannot say how the house stands. Learn the edge before the zinc."),
    ("A bay you can lift", "If it takes a crane, it is not this piece. Fifty inches is the width a path can take. Ninety-eight inches is the height of the wall cassette. Three and a half is the thickness the bolt passes through."),
    ("Budget by code", "Write the codes in a column. Write the sell price beside each. Multiply. Add. That number is the offer. Do not start from a round sum and force the pieces to fit it."),
    ("Light and the open side", "Glass is a cassette, not a hole saw. If you want a shower open to the yard, that bay is a glazed cassette, counted and priced."),
    ("The door you mean", "One door cassette is one way through. Four door cassettes are four. The leaf, the lock, and the hinges are inside the door's material figure as a lump, not as a signed hardware contract."),
    ("A room, then another", "The first count can be one room. The next count can be the room beside it. The joint between them is the same edge. You do not buy a second system to extend the first."),
    ("Read the price twice", "Once as the list of pieces. Once as twice material and labour. If those two readings disagree, the page is wrong. Send it back."),
]

JUNIOR = [
    ("Count in fifties", "A wall of three bays is 150 inches in the clear of the posts, 12 feet 6 inches of cassette, before the posts take their own thickness. Draw the bays as boxes. Do not draw a smooth wall and hope."),
    ("The face is empty", "Draw the plywood as a clean rectangle. Draw the bolts on the side of the timber, in the edge. If your drawing shows black dots on the plywood, rub them out."),
    ("A corner is a tube", "Two cassettes do not make a corner by themselves. A Greenwood 3 inch square tube does. It is steel, 20 ft, and it sits inside the 3½ inch edge. Draw it at the corner, not across a face."),
    ("Roof on top", "Draw the walls first, full height. Draw the upper row if the plan has one. Then draw the roof above that line, with a little overhang. Do not let the roof slice the wall."),
    ("Floor or slab", "Write the choice on the drawing. Slab, or flush ply cassettes. A floor cassette is drawn as a flat sheet meeting the next flat sheet. No step."),
    ("One bay, named", "Pick one bay and name its code. Say what it costs. Say how long it takes on the bench. A drawing without a code is a picture. A drawing with a code is a count."),
]

PILOT = [
    ("The pilot count", "The pilot on the desk is a Base, one copy, opened as a request named Hill plot, St Andrew. Its wall mix is the Base mix. It is not a promise that a house has been stood there."),
    ("What the pilot is for", "The pilot is a count the desk can accept, settle, make, and dispatch. It proves the book can hold an order. It does not prove a parish has a finished street of them."),
]

BUYER = [
    ("Before you ask", "Read the mix. Read the sell price of each code. Add the roof if you want a roof. Add floor cassettes only if you are not pouring a slab. The total is the offer."),
    ("What you are buying", "You are buying a count of cassettes, and the right to learn them. You are not buying a mortgage, a plot, or a crew that arrives unasked."),
    ("What you can do yourself", "You can replace a bay. You can add a bay. You can choose slab or ply, glass or solid, one door or more. The book shows the joint so the choice is not a mystery held in the yard."),
    ("What the yard does", "The yard cuts, assembles, and releases the count after the books are settled. If a code is short, you are told, and the order stays conditional until the pieces and the money are both true."),
    ("The date on the price", "The offer names the date it holds to. After that date the register can move. The page you are reading is the register at this writing, not a price frozen for a year."),
    ("No card on this page", "Do not look for a pay button. A request is the step. Settlement is a record the founder writes. A card number is not collected."),
    ("Carrying it home", "Ask yourself how the piece arrives: road, track, or carry. If the last of the way is a path, the cassette is the reason the house can still be built there."),
    ("Repair is part of the price", "The price includes a piece you can take out. It does not include a lifetime crew. The lesson is the other half of what you are buying."),
    ("Loose, if you are not ready for a house", "You can buy the pieces and no plan. A fence this year. A room when you are ready. The pieces you already have stay in the system."),
    ("Write the request in your own name", "The seat is yours. The request is in your name, in a parish, with a slope and a way in. That is enough for the desk to hold it."),
]

# Homes filled from LAYOUTS in the assembler.

DESIGN = [
    ("The root dimension", "50 inches wide. 98 inches tall for a full cassette. 26 inches tall for an upper. 3½ inches thick. Those four numbers are the design. A drawing that changes them is a different product."),
    ("The frame", "The timber pictures the plywood. Stiles left and right, rails top and bottom. The sheet is inset, not flush to the weather on a wall cassette. On a floor cassette the sheet is flush, because the floor must be level."),
    ("The edge joint", "The bolt is in the stile. Two in the height. The neighbouring piece, or the post, receives it. This is the joint for a wall, a floor, and the idea of the roof's meeting, though the roof also laps its zinc."),
    ("The roof lap", "Two grooves, both long sides. One cassette covers the next. The overhang is slight, enough to meet the next cassette and to throw water. The zinc is continuous over that cassette. It is not a patch."),
    ("The roof's own sides", "The roof addition brings side enclosures. They are not made by cutting the upper cassette into a triangle. The wall stays rectangular. The roof starts above it."),
    ("Tubes", "The corner is Greenwood SKU SEC-HOL-3X3-10G, 3 in × 3 in, 10 gauge, 20 ft, at J$16,495. One stick is one corner, because two corners are 248 inches and the stick is 240. The K-Ban hollow sections are priced and they are not the corner."),
    ("What was rejected", "Bolts on the face. A steel beam as the corner. A roof that cuts the wall. A floor with a step between cassettes. A price that hides tax. A card button."),
    ("Glass and the door leaf", "Glass, the door leaf, the lock, and the hinges sit inside the material lump for that code. They are not a separate signed catalogue in this book. If a supplier is not signed, the page does not invent a contract."),
    ("Minutes", "Solid, floor, and roof: 162 minutes. Glazed: 240. Door: 276. Service: 204. Upper: 90. These are bench minutes, not a promise about the weather on the hill."),
    ("The mark", "Each cassette is one code. The code is what the ticket, the stock line, and the price share. A pretty panel with no code cannot be reserved, cut, or repaired from the book."),
]

WORKSHOP = [
    ("The bench limit", "One bench, 720 minutes. Two makers, 360 each. The day is the smaller of the people and the bench. Today that number is 720."),
    ("A day in order", "Settle the books. Then the day may cut. Assembly follows a cut, on a later day. Dispatch follows assembly. The order of those words is the order of the work."),
    ("Tickets", "Every code with a quantity gets a ticket. The ticket moves: queued, cut, assembled, issued. Held is a stop. Scrapped is a loss, written, not hidden."),
    ("Stock", "Received, allocated, finished. Free is received minus allocated. A request can take free stock. It cannot take stock another order has already reserved."),
    ("From the rack", "If the finished count already covers the order, the order is stock. It is not cut again. It still waits for settlement and for dispatch."),
    ("A short roof", "Mini with its roof needs 12 roof cassettes. The yard in the seed book does not hold 12 free. That order goes conditional, a buy opens, and the work waits on settlement and on the buy. This has been walked."),
    ("Nine days", "A Mini that is short of roof, once settled, still has tickets. The bench runs until every ticket is assembled. On the walked order that took nine shop days, and then the desk dispatched it."),
    ("Do not skip the buy", "If the buy is open, the zinc is not in the yard. Marking the roof ticket assembled does not create a sheet. Receive the buy first."),
    ("Hands", "The founder can set the hands on the bench, from one to eight. More hands raise the minutes only up to the bench. The bench is still 720."),
    ("Scrap and hold", "A bad piece is scrapped in writing. A piece that must wait is held. Neither is the same as assembled."),
    ("The close of a day", "The day writes a line: how many cut, how many assembled, the labour booked. If the line says nothing is waiting, there is nothing to cut and nothing to assemble."),
]

JOURNAL = [
    ("The hill path", "The path is narrow. The piece is sized for it. A journal note that forgets the path will specify a panel that cannot arrive."),
    ("Rain on zinc", "The lap faces the weather. Two grooves, both sides. A journal that draws a flat sheet with screws in a grid is drawing a different roof."),
    ("A bay replaced", "Note the code, the bay, and the day. The house did not come apart. One piece did."),
    ("A bay added", "Note where the run stopped, and that the post was stood before the turn. The addition uses the same price list."),
    ("What the customer carried", "If the last length was a carry, write that. The next order to that yard should expect the same."),
    ("What was not priced", "The corner tube is priced: Greenwood 3 in × 3 in, 20 ft, at J$16,495. The page does not print whether GCT is inside that figure. K-Ban 2525-144 is J$12,852 and its length is still not printed, so it is not the corner. The Graham’s valley piece is J$481, and its length is not printed. This roof is one slope, high at the front and low at the back, so that piece is not used. The gutter set and the stacked downpipe are in the house figure. Greenwood does not print a spacing for the support brackets or the pipe clips. Those counts use FloPlast’s published maxima, 1 metre and 1.8 metres. The 3/4 sheet is J$30,029.66, a foreign allowance, not a Jamaican quote."),
    ("The offer accepted", "The customer marked the offer. No money moved on the site. The founder settled later, on the book, before the bench."),
    ("After dispatch", "The follow page can show released. The cassettes are no longer the yard's to cut. Service after that is a note on the order, not a new house."),
]

# Evidence: 23 pages of what is verified and what is not.
EVIDENCE_TRUE = [
    "The cassette sizes used on the site and in this book are 50 × 98 × 3½ for a full piece and 50 × 26 × 3½ for an upper.",
    "The sell price is twice material plus labour, and the figures in this book were computed from the register, not typed in as a round guess.",
    "A Mini on a slab with its roof was requested, found short of roof cassettes, marked conditional, settled, made across nine shop days, and dispatched. That walk happened on this book.",
    "The order page had crashed on an unstable list. That crash was fixed before the walk. A conditional order had refused to move on the floor. That was fixed before the walk.",
    "Payments are switched off. The checkout page shows a card button that does not press.",
    "A customer can open a seat after a founder exists. The founder is a different seat. The desk does not open for a customer.",
    "The roof rule, the floor rule, the edge bolt, and the square tube are the rules in the builder and in this book.",
    "Twelve papers are in the contents. This file is 177 pages.",
    "Tax rates are stated and are not inside the cassette price.",
    "The older scans were not deleted. They sit beside this file under their own name.",
]
EVIDENCE_NOT = [
    "No supplier has signed these prices for longer than a season. Do not read them as a locked contract.",
    "The 3/4 treated sheet is J$30,029.66, a foreign shelf price times three. Greenwood dress ply at J$7,895 is not that sheet. The corner tube is J$16,495 for a 20 ft length. The page does not print whether GCT is inside that figure.",
    "The roof photograph and the house photograph were looked at and were not true enough to put on the shop. The solid wall and the flush floor were. The others were left.",
    "This book does not show a stood house in a parish as a finished fact.",
    "The simulator can close a month on its own model. That month is not a year of trading.",
    "GCT and SCT are not a legal opinion. They are the rates the book is built to show.",
    "A card payment is not available. Anyone who adds a checkout and calls it live is ahead of the switch.",
    "The post price, the glass contract, the lock, and the hinge are not signed lines.",
    "Deployment to a public host has not been done from this writing.",
    "Not every staff page was opened on the day of the walk. Stock, the bench, the accounts, the plant, the supplies, and the simulator were.",
    "The nine shop days were for one Mini that was short of roof. They are not a promise for a Base.",
    "Steel angle has a price and is still not the corner.",
    "The original scans contain older numbers. They are a record of what was written then. They are not the offer.",
]

LETTERS = [
    ("A request for a Mini", "Name, parish, Mini, one copy, slab, roof on. I have read the offer. I am not paying by card. I understand a short code makes the order conditional and that the books are settled before it is made."),
    ("A request for pieces", "No house plan. State the codes and the quantities. A fence, a shower, a deck wall, or bays to add later. The price is the sum of the pieces."),
    ("A request for a Base", "Name the floor: slab or ply. The ply choice adds the cover count as floor cassettes. The roof, if wanted, adds the cover count as roof cassettes. Do not add either twice."),
    ("A request that names the path", "Road, track, or carry. Steep, mild, or level. Facing, if you know it. These do not change the price. They change how the count arrives."),
    ("A request while a code is short", "I still ask. I understand the desk may mark the order conditional, open a buy, and wait. I understand settlement can happen before the short code arrives, and the pieces stay until they are assembled and dispatched."),
    ("A request to add to a house I have", "Name the bays and the codes. Do not send a new house if you mean three more solid cassettes and a door. The loose count is the right form."),
    ("What the desk writes back", "The request number. The price. Whether it is open or conditional. When the books are settled. When the tickets are assembled. When it is dispatched. Nothing in that reply is a card receipt."),
]


def handbook_pages():
    pages = []
    for code in CODES:
        name, material, labour, minutes, size, use, price = sell(code)
        pages.append((
            f"{name}",
            [
                f"Code {code}. {name}. {size}.",
                f"It is used as {use.lower()}.",
                f"Material {money(material)}. Labour {money(labour)}. Sell price {money(price)}, which is twice the sum. Bench time {minutes} minutes.",
                "Bolts stay in the edge. The face of a wall cassette is clean plywood in a timber frame. A floor cassette of this family, where the code is FL, is the exception on the face: the plywood is flush so the floor is level. A roof cassette is zinc, lapped, not a field of screws.",
            ],
        ))
        pages.append((
            f"{name}, in and out of a house",
            [
                f"A {name.lower()} can be one line of a house or a line with no house behind it.",
                "If the yard is short of this code, the order that needs it is conditional. The rest of the count stays reserved. A buy opens for the difference.",
                "The founder settles the books before this piece is made, unless it is already finished stock. Stock is not made a second time. It still does not leave until dispatch.",
                f"Tax is not inside {money(price)}.",
            ],
        ))
    for title, text in STEPS:
        pages.append((title, [text, "This step is the same piece as the lesson. It does not invent a second joint.", "If the step names a price, the price is the register in the lesson. If it names no price, do not invent one."]))
    return pages


def home_pages():
    pages = []
    for name, span, mix, cover, front in LAYOUTS:
        wall, wall_parts = mix_price(mix)
        with_roof, roof_parts = mix_price(mix, roof=cover)
        with_both, both_parts = mix_price(mix, roof=cover, floor=cover)
        edge, sticks, joints, ends, outlets, supports, gutter = gutter_for(front)
        upper = mix.get("UP", 0) > 0
        dinches, pipes, connectors, clips, drop = drop_for(upper)
        tubes = 0 if name == "Front" else 65980
        shown = with_roof + tubes + gutter + drop
        corner = " Front is an open run, so it has no corner tubes." if name == "Front" else f" Four Greenwood corner tubes, 3 in × 3 in, 10 gauge, 20 ft, at J$16,495 each, add J$65,980. One stick is one corner. The page does not print whether GCT is inside the tube price, so it is not added."
        pages.append((
            name,
            [
                f"{name}. {span}.",
                "Wall mix, no roof and no floor cassettes: " + "; ".join(wall_parts) + f". Total {money(wall)}.",
                f"The same walls on a slab, with the roof added once, cover {cover}: " + "; ".join(roof_parts) + f". Cassette total {money(with_roof)}."
                + corner
                + f" The front is high. Water leaves along the back, {front} bays, {edge:.3f} inches. That edge takes {sticks} gutter sticks at J$3,195, {joints} joint {'bracket' if joints == 1 else 'brackets'} at J$695, {ends} stop ends at J$395, {outlets} outlet at J$1,095, and {supports} support brackets at J$195. The supports are one at each end and no more than 1 metre apart. Greenwood does not print that spacing. It is FloPlast’s published maximum for standard PVC gutter. The gutter set is {money(gutter)}. The drop is {dinches:.0f} inches. The printed downpipe is 13 inches at J$2,995, so the drop takes {pipes} pipes, {connectors} connectors at J$495, {clips} clips at J$295, one 92° bend at J$795, and one shoe at J$395. The 112° bend is the same price and is not this piece. That drop is {money(drop)}. The figure a customer is shown is {money(shown)}.",
                f"The same walls with ply floor cassettes and the roof, each added once: cassette total {money(with_both)}. The tubes, the gutter set, and the drop stay as above. Do not add the cover a third time.",
                "The upper row is in the mix only where the mix names uppers. The roof still sits on top, high at the front and low at the back, with its own sides, and does not cut the wall.",
            ],
        ))
    pages.append((
        "Choosing among them",
        [
            "Mini is the small count. Base is the dwelling. Front is a long glazed run. Hall is the tall room. Mill is the working room.",
            "Pick the mix before you pick the mood. The price is the mix, plus roof if you want a roof, plus floor cassettes if you do not want a slab.",
            "A second copy is the same mix again. The desk allows up to twelve copies of a house. A loose count is not a copy. It is a list.",
        ],
    ))
    pages.append((
        "What none of them include",
        [
            "None of these cassette totals include the plot, the slab pour, the carry up the last path, or a tax the tube page did not print. A closed house adds four Greenwood tubes at J$16,495 each. A roof adds the gutter on the back and a drop made of 13 inch downpipes stacked until they reach the ground. The front is the high side. The tubes, the gutter set, and the drop are in the figure the site shows.",
            "The corner tube is Greenwood SKU SEC-HOL-3X3-10G, 20 ft. Two corners are longer than one stick, so one listed tube is one corner.",
            "The card is not included because the card is off.",
        ],
    ))
    pages.append((
        "A house you can add to",
        [
            "Any of the five can be stood as the first count and extended by loose cassettes later. The joint does not change.",
            "Stop on a stile. Stand a post if you turn. Bolt the edge. The new bay is the same code list as the first.",
            "That is the whole of the homes paper: five mixes, a roof you add once, a floor you choose, and a piece you can keep adding.",
        ],
    ))
    return pages


def evidence_pages():
    pages = []
    for index, text in enumerate(EVIDENCE_TRUE, start=1):
        pages.append((f"Verified {index}", [text, "This line is something that was checked against the register or against a walk of the desk. It is not a hope."]))
    for index, text in enumerate(EVIDENCE_NOT, start=1):
        pages.append((f"Not claimed {index}", [text, "This line is a limit. A later page that contradicts it is the page that is wrong."]))
    return pages


def letters_pages():
    return [(title, [body, "Send this as a request, in your own name, from your seat. The desk writes the number. You follow that number. You do not pay a card."]) for title, body in LETTERS]


def assemble():
    lesson = HAND[:7]
    handbook = handbook_pages()
    # Force exact lengths by chapter.
    chapters = [
        (7, lesson, "The lesson"),
        (76, handbook, "Company handbook"),
        (9, [(t, [a, "The adult guide is a way to budget a wall before a house. It uses the same codes and the same prices."]) for t, a in ADULT], "Adult field guide"),
        (6, [(t, [a, "The junior lab is a drawing test. The drawing is wrong if the bolts are on the face or the roof cuts the wall."]) for t, a in JUNIOR], "Junior design lab"),
        (2, [(t, [a]) for t, a in PILOT], "Pilot brief"),
        (10, [(t, [a, "The buyer guide does not add a price that the register does not have."]) for t, a in BUYER], "Buyer guide"),
        (8, home_pages(), "Homes"),
        (10, [(t, [a, "Design pages describe the piece. They do not authorise a new size."]) for t, a in DESIGN], "Cassette design"),
        (11, [(t, [a]) for t, a in WORKSHOP], "Workshop trial"),
        (8, [(t, [a]) for t, a in JOURNAL], "Field journal"),
        (23, evidence_pages(), "Evidence register"),
        (7, letters_pages(), "Request letters"),
    ]
    pages = []
    for count, items, name in chapters:
        if len(items) != count:
            raise SystemExit(f"{name} has {len(items)} pages, needs {count}")
        for title, paragraphs in items:
            pages.append((name, title, paragraphs))
    if len(pages) != 177:
        raise SystemExit(f"book has {len(pages)} pages")
    return pages


def draw(doc, pages):
    width, height = 612, 792
    margin = 54
    for index, (section, title, paragraphs) in enumerate(pages, start=1):
        page = doc.new_page(width=width, height=height)
        shape = page.new_shape()
        shape.draw_rect(pymupdf.Rect(0, 0, width, height))
        shape.finish(color=None, fill=(0.97, 0.96, 0.94))
        shape.commit()
        y = 48
        page.insert_text((margin, y), "JACK'S HILL", fontsize=9, fontname="times-bold", color=(0.16, 0.14, 0.12))
        page.insert_text((width - margin - 80, y), f"Page {index} of 177", fontsize=9, fontname="times-roman", color=(0.42, 0.39, 0.36))
        y = 78
        page.insert_text((margin, y), section.upper(), fontsize=10, fontname="times-italic", color=(0.42, 0.39, 0.36))
        y = 112
        page.insert_text((margin, y), title, fontsize=22, fontname="times-bold", color=(0.09, 0.23, 0.19))
        y = 150
        box_width = width - margin * 2
        for paragraph in paragraphs:
            rect = pymupdf.Rect(margin, y, margin + box_width, height - 60)
            spare = page.insert_textbox(rect, paragraph, fontsize=12, fontname="times-roman", color=(0.16, 0.14, 0.12), align=0)
            if spare < 0:
                raise SystemExit(f"overflow on page {index}: {title}")
            used = rect.height - spare
            y += used + 16
        page.insert_text((margin, height - 36), "Bucht Werke  ·  Neueklasse  ·  twice material and labour  ·  tax not in the figure  ·  no card", fontsize=8, fontname="times-italic", color=(0.42, 0.39, 0.36))


def main():
    pages = assemble()
    if OUT.exists() and not SCANS.exists():
        OUT.replace(SCANS)
    doc = pymupdf.open()
    draw(doc, pages)
    doc.save(OUT, garbage=4, deflate=True)
    doc.close()
    saved = pymupdf.open(OUT)
    if saved.page_count != 177:
        raise SystemExit(f"pdf pages {saved.page_count}")
    IMG.mkdir(parents=True, exist_ok=True)
    for number, page in enumerate(saved, start=1):
        pix = page.get_pixmap(dpi=110, colorspace=pymupdf.csRGB)
        pix.save(str(IMG / f"p-{number:03d}.jpg"), jpg_quality=82)
    text = saved[0].get_text()
    print("pages", saved.page_count)
    print(text[:400])
    print("pdf", OUT.stat().st_size)
    print("scans kept", SCANS.exists(), SCANS.stat().st_size if SCANS.exists() else 0)

if __name__ == "__main__":
    main()
