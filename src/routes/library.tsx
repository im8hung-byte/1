import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { EDITION } from "@/lib/edition";
import { PAPERS } from "@/lib/papers";

export const Route = createFileRoute("/library")({ component: LibraryPage });

function LibraryPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-sm text-[#6d645b]">To read</p>
        <h1 className="mt-3 text-[clamp(40px,5vw,56px)]">The papers a customer can take.</h1>
        <p className="mt-4 text-lg leading-8">Edition {EDITION.label}. Twelve papers, 177 written pages. The earlier scans are kept separately. The shop’s own records stay behind the door.</p>
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {PAPERS.map((paper) => (
            <li key={paper.id}>
              <a href={`/book?page=${paper.from}`} className="grid gap-4 py-6 md:grid-cols-[180px_1fr] md:items-start">
                <img
                  src={`/book/p-${String(paper.from).padStart(3, "0")}.jpg`}
                  alt={`${paper.title}, page ${paper.from}`}
                  className="w-full border border-[#e4ddd2] bg-white"
                />
                <span>
                  <h2 className="text-2xl text-pine">{paper.title}</h2>
                  <p className="mt-2 text-sage">{paper.to - paper.from + 1} pages, starting at page {paper.from}.</p>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
