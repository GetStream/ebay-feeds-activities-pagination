"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, HeartIcon } from "./icons";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const step = (delta: number) =>
    setActive((i) => (i + delta + images.length) % images.length);

  return (
    <div className="flex gap-3">
      {/* Thumbnail rail */}
      <div className="flex w-[72px] shrink-0 flex-col gap-2">
        {images.map((src, i) => (
          <button
            key={src}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            aria-label={`Picture ${i + 1} of ${images.length}`}
            aria-current={i === active}
            className={`relative aspect-square overflow-hidden rounded border bg-white ${
              i === active ? "border-ebay-ink" : "border-ebay-line hover:border-ebay-muted"
            }`}
          >
            <Image src={src} alt="" fill sizes="72px" className="object-cover" />
          </button>
        ))}
      </div>

      {/* Main image */}
      <div className="min-w-0 flex-1">
        <div className="group relative aspect-square w-full overflow-hidden rounded border border-ebay-line bg-white">
          <Image
            key={images[active]}
            src={images[active]}
            alt={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 680px"
            className="object-contain transition-transform duration-300 group-hover:scale-105"
          />

          <button
            onClick={() => step(-1)}
            aria-label="Previous picture"
            className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-ebay-line bg-white/95 shadow-sm hover:bg-white group-hover:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => step(1)}
            aria-label="Next picture"
            className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-ebay-line bg-white/95 shadow-sm hover:bg-white group-hover:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            aria-label="Add to Watchlist"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-ebay-line bg-white/95 shadow-sm hover:bg-white"
          >
            <HeartIcon className="h-5 w-5" />
          </button>

          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-2.5 py-1 text-[11px] text-white">
            {active + 1} / {images.length}
          </span>
        </div>

        <p className="mt-2 text-center text-[12px] text-ebay-muted">
          Hover to zoom · click a thumbnail to change the picture
        </p>
      </div>
    </div>
  );
}
