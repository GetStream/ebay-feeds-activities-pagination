/**
 * Illustration + copy shown when a listing has no comments yet. The action is
 * optional: when the composer is already on screen it would just duplicate it.
 */
export function EmptyComments({
  onAction,
  actionLabel,
}: {
  onAction?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-ebay-line bg-[#fafbfc] px-6 py-12 text-center">
      <svg viewBox="0 0 220 150" className="h-[132px] w-[196px]" role="img" aria-label="No comments yet">
        <defs>
          <linearGradient id="ec-bubble" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#eef2fb" />
          </linearGradient>
        </defs>

        <ellipse cx="110" cy="132" rx="72" ry="8" fill="#e9edf5" />

        {/* big bubble */}
        <g>
          <rect x="26" y="26" width="118" height="64" rx="14" fill="url(#ec-bubble)" stroke="#c9d4ea" strokeWidth="2" />
          <path d="M52 90v16l19-16Z" fill="#eef2fb" stroke="#c9d4ea" strokeWidth="2" strokeLinejoin="round" />
          <rect x="44" y="45" width="70" height="7" rx="3.5" fill="#cfd9ec" />
          <rect x="44" y="60" width="52" height="7" rx="3.5" fill="#dde5f3" />
        </g>

        {/* small bubble */}
        <g>
          <rect x="120" y="60" width="76" height="46" rx="12" fill="#ffffff" stroke="#c9d4ea" strokeWidth="2" />
          <path d="M172 106v12l-15-12Z" fill="#ffffff" stroke="#c9d4ea" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="139" cy="83" r="4" fill="#3665f3" opacity="0.55" />
          <circle cx="157" cy="83" r="4" fill="#3665f3" opacity="0.35" />
          <circle cx="175" cy="83" r="4" fill="#3665f3" opacity="0.2" />
        </g>

        {/* heart accent */}
        <path
          d="M176 30c-3.2-3.2-8.4-3.2-11.6 0-3.2-3.2-8.4-3.2-11.6 0-3.2 3.2-3.2 8.4 0 11.6L164.4 53l11.6-11.4c3.2-3.2 3.2-8.4 0-11.6Z"
          fill="#e0245e"
          opacity="0.85"
        />
      </svg>

      <h3 className="mt-5 text-[17px] font-bold">No comments on this listing yet</h3>
      <p className="mt-1.5 max-w-[380px] text-[13px] leading-relaxed text-ebay-muted">
        Ask the seller about condition, shipping or authenticity — or share what you
        know about this item. Be the first to get the conversation going.
      </p>

      {onAction && actionLabel && (
        <button
          onClick={onAction}
          className="mt-5 h-10 rounded-full bg-ebay-blue px-6 text-[14px] font-medium text-white transition hover:bg-ebay-blue-dark"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
