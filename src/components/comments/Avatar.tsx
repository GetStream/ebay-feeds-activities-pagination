import Image from "next/image";
import type { CommentUser } from "@/lib/comments";

// Muted, eBay-adjacent palette - picked deterministically so a user keeps the
// same avatar colour everywhere.
const PALETTES = [
  ["#3665f3", "#6b8dff"],
  ["#067d62", "#3aa88a"],
  ["#c7511f", "#e8834f"],
  ["#7a3ea1", "#a874c9"],
  ["#0b6ea8", "#3fa3d4"],
  ["#a81c48", "#d4557f"],
  ["#5b6770", "#8b979f"],
  ["#b8860b", "#dcae3f"],
];

function paletteFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

function initialsOf(name: string) {
  const parts = name.trim().split(/[\s_-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function Avatar({
  user,
  size = 36,
  className = "",
}: {
  user: CommentUser;
  size?: number;
  className?: string;
}) {
  const label = user.name || user.id;

  if (user.image) {
    return (
      <span
        className={`relative shrink-0 overflow-hidden rounded-full ${className}`}
        style={{ width: size, height: size }}
      >
        <Image src={user.image} alt="" fill sizes={`${size}px`} className="object-cover" />
      </span>
    );
  }

  const [from, to] = paletteFor(user.id);
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        background: `linear-gradient(135deg, ${from}, ${to})`,
      }}
    >
      {initialsOf(label)}
    </span>
  );
}
