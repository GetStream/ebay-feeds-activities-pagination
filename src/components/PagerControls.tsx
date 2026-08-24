"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { getNeighbours, products } from "@/data/products";
import { ChevronLeft, ChevronRight } from "./icons";

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.isContentEditable);

const arrowClasses =
  "fixed top-1/2 z-50 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-ebay-line bg-white/95 shadow-[0_2px_12px_rgba(0,0,0,0.18)] backdrop-blur transition hover:bg-ebay-blue hover:text-white active:scale-95 md:h-14 md:w-14";

export function PagerControls({ itemId }: { itemId: string }) {
  const router = useRouter();
  const neighbours = getNeighbours(itemId);
  const previousItemId = useRef(itemId);

  // Scroll back to the top when the listing changes, but not on first paint —
  // a fresh page load (or a shared link) should land wherever the browser puts it.
  useEffect(() => {
    if (previousItemId.current === itemId) return;
    previousItemId.current = itemId;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [itemId]);

  useEffect(() => {
    if (!neighbours) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target) || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        router.push(`/itm/${neighbours.previous.itemNumber}`, { scroll: false });
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        router.push(`/itm/${neighbours.next.itemNumber}`, { scroll: false });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [neighbours, router]);

  if (!neighbours) return null;

  const { index, previous, next } = neighbours;
  const label = products[index].breadcrumbs.at(-1);

  return (
    <>
      <Link
        href={`/itm/${previous.itemNumber}`}
        scroll={false}
        aria-label={`Previous listing: ${previous.title}`}
        title={`Previous listing — ${previous.breadcrumbs.at(-1)}`}
        className={`${arrowClasses} left-3 md:left-6`}
      >
        <ChevronLeft className="h-6 w-6 md:h-7 md:w-7" />
      </Link>

      <Link
        href={`/itm/${next.itemNumber}`}
        scroll={false}
        aria-label={`Next listing: ${next.title}`}
        title={`Next listing — ${next.breadcrumbs.at(-1)}`}
        className={`${arrowClasses} right-3 md:right-6`}
      >
        <ChevronRight className="h-6 w-6 md:h-7 md:w-7" />
      </Link>

      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-ebay-line bg-white/95 px-4 py-2 shadow-[0_2px_12px_rgba(0,0,0,0.18)] backdrop-blur">
        <span className="text-[12px] font-bold tabular-nums">
          {index + 1} / {products.length}
        </span>
        <span className="hidden max-w-[180px] truncate text-[12px] text-ebay-muted sm:block">
          {label}
        </span>
        <span className="flex items-center gap-1.5">
          {products.map((product, i) => (
            <Link
              key={product.id}
              href={`/itm/${product.itemNumber}`}
              scroll={false}
              aria-label={`Go to listing ${i + 1}: ${product.breadcrumbs.at(-1)}`}
              aria-current={i === index}
              className={`h-2 w-2 rounded-full transition ${
                i === index ? "scale-125 bg-ebay-blue" : "bg-[#cfcfcf] hover:bg-ebay-muted"
              }`}
            />
          ))}
        </span>
        <span className="hidden text-[11px] text-ebay-muted lg:block">Use &larr; &rarr;</span>
      </div>
    </>
  );
}
