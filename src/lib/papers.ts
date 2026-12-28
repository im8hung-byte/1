/** Every paper in Jacks_Hill_One_Book.pdf, in order. Page numbers are the book’s own. None are dropped. */
export const BOOK_PAGES = 177;

export const PAPERS = [
  { id: "lesson", title: "The lesson", from: 1, to: 7 },
  { id: "handbook", title: "Company handbook", from: 8, to: 83 },
  { id: "adult", title: "Adult field guide", from: 84, to: 92 },
  { id: "junior", title: "Junior design lab", from: 93, to: 98 },
  { id: "pilot", title: "Pilot brief", from: 99, to: 100 },
  { id: "buyer", title: "Buyer guide", from: 101, to: 110 },
  { id: "homes", title: "Homes", from: 111, to: 118 },
  { id: "design", title: "Cassette design", from: 119, to: 128 },
  { id: "workshop", title: "Workshop trial", from: 129, to: 139 },
  { id: "journal", title: "Field journal", from: 140, to: 147 },
  { id: "records", title: "Evidence register", from: 148, to: 170 },
  { id: "requests", title: "Request letters", from: 171, to: 177 },
] as const;

export function paperAt(page: number) {
  return PAPERS.find((paper) => page >= paper.from && page <= paper.to) ?? PAPERS[0];
}
