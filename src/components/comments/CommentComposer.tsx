"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { useUserSession } from "./UserSession";

export function CommentComposer({
  onSubmit,
  placeholder = "Add a comment…",
  submitLabel = "Post comment",
  autoFocus = false,
  compact = false,
  onCancel,
}: {
  onSubmit: (text: string) => Promise<boolean>;
  placeholder?: string;
  submitLabel?: string;
  autoFocus?: boolean;
  compact?: boolean;
  onCancel?: () => void;
}) {
  const { user, openAuth } = useUserSession();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) areaRef.current?.focus();
  }, [autoFocus]);

  if (!user) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ebay-line bg-[#fafbfc] px-4 py-3.5">
        <span className="flex-1 text-[13px] text-ebay-muted">
          Join the conversation on this listing.
        </span>
        <button
          onClick={openAuth}
          className="h-10 rounded-full bg-ebay-blue px-5 text-[14px] font-medium text-white transition hover:bg-ebay-blue-dark"
        >
          Sign in to comment
        </button>
      </div>
    );
  }

  const send = async () => {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    const ok = await onSubmit(value);
    setBusy(false);
    if (ok) setText("");
  };

  return (
    <div className="flex gap-3">
      <Avatar user={user} size={compact ? 30 : 36} />
      <div className="min-w-0 flex-1">
        <textarea
          ref={areaRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Arrow keys must not reach the listing pager while typing.
            event.stopPropagation();
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send();
          }}
          rows={compact ? 2 : 3}
          maxLength={1000}
          placeholder={placeholder}
          className="w-full resize-y rounded-lg border border-ebay-line bg-white px-3 py-2.5 text-[14px] leading-relaxed outline-none transition focus:border-ebay-blue focus:ring-2 focus:ring-ebay-blue/20"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-ebay-muted">
            Commenting as <span className="font-bold text-ebay-ink">{user.name}</span>
            <span className="hidden sm:inline"> · ⌘↵ to post</span>
          </span>
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                onClick={onCancel}
                className="h-9 rounded-full border border-ebay-line bg-white px-4 text-[13px] font-medium transition hover:bg-[#f7f7f7]"
              >
                Cancel
              </button>
            )}
            <button
              onClick={send}
              disabled={!text.trim() || busy}
              className="h-9 rounded-full bg-ebay-blue px-5 text-[13px] font-medium text-white transition hover:bg-ebay-blue-dark disabled:opacity-50"
            >
              {busy ? "Posting…" : submitLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
