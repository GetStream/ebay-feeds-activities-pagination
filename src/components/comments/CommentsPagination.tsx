"use client";

import { ChevronLeft, ChevronRight } from "@/components/icons";

/**
 * The numbers to render: always the first and last page, the current one with a
 * neighbour on each side, and `null` wherever pages were skipped.
 */
function pageWindow(current: number, count: number): (number | null)[] {
  const shown = new Set([0, count - 1, current - 1, current, current + 1]);
  // A single skipped page reads better as the number itself than as an ellipsis
  // standing in for it.
  if (current <= 3) [1, 2, 3].forEach((page) => shown.add(page));
  if (current >= count - 4) [count - 2, count - 3, count - 4].forEach((page) => shown.add(page));

  const pages = [...shown].filter((page) => page >= 0 && page < count).sort((a, b) => a - b);

  return pages.flatMap((page, i) =>
    i > 0 && page - pages[i - 1] > 1 ? [null, page] : [page],
  );
}

const cell =
  "flex h-9 min-w-9 items-center justify-center rounded-full px-2.5 text-[13px] tabular-nums transition";

export function CommentsPagination({
  page,
  count,
  pending,
  onSelect,
}: {
  /** Zero based, like the pages the client holds. */
  page: number;
  count: number;
  /** The page being fetched right now, if the reader is waiting on one. */
  pending: number | null;
  onSelect: (page: number) => void;
}) {
  if (count < 2) return null;

  const step = (delta: number) => () => onSelect(page + delta);

  return (
    <nav
      aria-label="Comment pages"
      className="mt-6 flex flex-wrap items-center justify-center gap-1 border-t border-ebay-line pt-5"
    >
      <button
        onClick={step(-1)}
        disabled={page === 0}
        aria-label="Previous page of comments"
        className={`${cell} text-ebay-ink hover:bg-[#f2f2f2] disabled:pointer-events-none disabled:opacity-35`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pageWindow(page, count).map((entry, i) =>
        entry === null ? (
          <span key={`gap-${i}`} aria-hidden="true" className={`${cell} text-ebay-muted`}>
            …
          </span>
        ) : (
          <button
            key={entry}
            onClick={() => onSelect(entry)}
            aria-label={`Page ${entry + 1} of comments`}
            aria-current={entry === page ? "page" : undefined}
            className={`${cell} ${
              entry === page
                ? "bg-ebay-blue font-bold text-white"
                : entry === pending
                  ? "bg-[#eef2ff] font-medium text-ebay-blue"
                  : "text-ebay-ink hover:bg-[#f2f2f2]"
            }`}
          >
            {entry + 1}
          </button>
        ),
      )}

      <button
        onClick={step(1)}
        disabled={page === count - 1}
        aria-label="Next page of comments"
        className={`${cell} text-ebay-ink hover:bg-[#f2f2f2] disabled:pointer-events-none disabled:opacity-35`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
