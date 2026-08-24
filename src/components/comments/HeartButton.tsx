"use client";

import { useEffect, useState } from "react";

const SPARKS = [0, 45, 90, 135, 180, 225, 270, 315];

export function HeartButton({
  hearts,
  hearted,
  busy,
  onToggle,
}: {
  hearts: number;
  hearted: boolean;
  busy?: boolean;
  onToggle: () => void;
}) {
  const [burst, setBurst] = useState(0);

  // Clear the burst markup once the animation has finished.
  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(0), 560);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const click = () => {
    if (!hearted) setBurst((n) => n + 1);
    onToggle();
  };

  return (
    <button
      onClick={click}
      disabled={busy}
      aria-pressed={hearted}
      aria-label={hearted ? "Remove your like" : "Like this comment"}
      className={`group relative inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[12px] transition disabled:opacity-60 ${
        hearted ? "text-[#e0245e]" : "text-ebay-muted hover:text-[#e0245e]"
      }`}
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        {burst > 0 && (
          <>
            <span
              key={`ring-${burst}`}
              className="heart-ring pointer-events-none absolute h-5 w-5 rounded-full bg-[#e0245e]/35"
            />
            {SPARKS.map((angle) => (
              <span
                key={`${burst}-${angle}`}
                className="heart-spark pointer-events-none absolute h-1 w-1 rounded-full bg-[#e0245e]"
                style={{ ["--angle" as string]: `${angle}deg` }}
              />
            ))}
          </>
        )}
        <svg
          viewBox="0 0 24 24"
          className={`relative h-[17px] w-[17px] transition-transform group-hover:scale-110 ${
            burst > 0 ? "heart-pop" : ""
          }`}
          fill={hearted ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path
            d="M12 20.2s-7.4-4.6-7.4-9.7A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.4 2.8c0 5.1-7.4 9.7-7.4 9.7Z"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {hearts > 0 && <span className="tabular-nums font-medium">{hearts}</span>}
    </button>
  );
}
