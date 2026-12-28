import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shell } from "@/components/shell";
import { BOOK_PAGES, PAPERS, paperAt } from "@/lib/papers";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>) => ({
    page: Math.min(BOOK_PAGES, Math.max(1, Math.floor(Number(search.page) || 1))),
  }),
  component: BookPage,
});

function BookPage() {
  const { page } = Route.useSearch();
  const navigate = useNavigate();
  const paper = paperAt(page);
  const src = `/book/p-${String(page).padStart(3, "0")}.jpg`;
  const [typed, setTyped] = useState(String(page));

  useEffect(() => {
    setTyped(String(page));
  }, [page]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowRight") go(page + 1);
      if (event.key === "ArrowLeft") go(page - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page]);

  function go(next: number) {
    const pageNo = Math.min(BOOK_PAGES, Math.max(1, next));
    void navigate({ to: "/book", search: { page: pageNo } });
  }

  return (
    <Shell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[240px_1fr]">
        <nav className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto">
          <p className="text-sm text-[#6d645b]">The book</p>
          <h1 className="mt-1 text-2xl">All of the papers.</h1>
          <p className="mt-2 text-sm leading-6 text-[#6d645b]">{BOOK_PAGES} written pages. The earlier scans are kept beside this book, not thrown away.</p>
          <ol className="mt-4 space-y-1 text-sm">
            {PAPERS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(item.from)}
                  className={`w-full px-2 py-2 text-left ${item.id === paper.id ? "bg-[#2a241e] text-[#f7f4ef]" : "text-[#4a433c]"}`}
                >
                  {item.title}
                  <span className="mt-0.5 block text-xs opacity-70">{item.to - item.from + 1} pages</span>
                </button>
              </li>
            ))}
          </ol>
          <a href="/docs/Jacks_Hill_One_Book.pdf" className="mt-4 inline-block text-sm underline">Download these pages</a>
          <a href="/docs/Jacks_Hill_One_Book_scans.pdf" className="mt-2 block text-sm underline">The earlier scans, kept</a>
        </nav>
        <article>
          <p className="text-sm text-[#6d645b]">{paper.title} · page {page} of {BOOK_PAGES}</p>
          <img src={src} alt={`${paper.title}, page ${page}`} className="mt-3 w-full border border-[#e4ddd2] bg-white" />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="border border-[#2a241e] px-4 py-3 text-sm" onClick={() => go(page - 1)} disabled={page <= 1}>Previous</button>
            <form
              className="flex items-center gap-2 text-sm"
              onSubmit={(event) => {
                event.preventDefault();
                go(Number(typed));
              }}
            >
              <label>
                Page
                <input
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  inputMode="numeric"
                  className="ml-2 w-16 border border-[#2a241e] bg-white px-2 py-3"
                />
              </label>
              <button type="submit" className="border border-[#2a241e] px-4 py-3">Go</button>
            </form>
            <button type="button" className="bg-[#1d1d1f] px-4 py-3 text-sm text-white" onClick={() => go(page + 1)} disabled={page >= BOOK_PAGES}>Next</button>
            <Link to="/library" className="px-4 py-3 text-sm underline">All the papers</Link>
            <Link to="/help" className="px-4 py-3 text-sm underline">The short lesson</Link>
          </div>
        </article>
      </div>
    </Shell>
  );
}
