"use client";

import { useState } from "react";
import { countLoadedReplies, type SerializedComment } from "@/lib/comments";
import { Avatar } from "./Avatar";
import { CommentComposer } from "./CommentComposer";
import { HeartButton } from "./HeartButton";
import { useUserSession } from "./UserSession";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function relativeTime(iso: string) {
  const seconds = (Date.parse(iso) - Date.now()) / 1000;
  const magnitude = Math.abs(seconds);
  if (magnitude < 45) return "just now";
  for (const [unit, size] of UNITS) {
    if (magnitude >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(Math.round(seconds), "second");
}

export function CommentItem({
  comment,
  depth = 0,
  onReply,
  onToggleHeart,
  onLoadMoreReplies,
}: {
  comment: SerializedComment;
  depth?: number;
  onReply: (parentId: string, text: string) => Promise<boolean>;
  onToggleHeart: (commentId: string, nextHearted: boolean) => Promise<void>;
  onLoadMoreReplies: (commentId: string) => Promise<void>;
}) {
  const { user, openAuth } = useUserSession();
  const [replying, setReplying] = useState(false);
  const [heartBusy, setHeartBusy] = useState(false);
  const [repliesBusy, setRepliesBusy] = useState(false);

  const isReply = depth > 0;
  // replyCount covers the whole subtree, so the loaded replies have to be
  // counted the same way.
  const hiddenReplies = Math.max(0, comment.replyCount - countLoadedReplies(comment.replies));

  const toggleHeart = async () => {
    if (!user) {
      openAuth();
      return;
    }
    setHeartBusy(true);
    await onToggleHeart(comment.id, !comment.hearted);
    setHeartBusy(false);
  };

  const startReply = () => {
    if (!user) {
      openAuth();
      return;
    }
    setReplying(true);
  };

  const loadMore = async () => {
    setRepliesBusy(true);
    await onLoadMoreReplies(comment.id);
    setRepliesBusy(false);
  };

  return (
    <li className="comment-enter">
      <article className="flex gap-3">
        <Avatar user={comment.user} size={isReply ? 30 : 36} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[13px] font-bold">{comment.user.name}</span>
            <time dateTime={comment.createdAt} className="text-[12px] text-ebay-muted">
              {relativeTime(comment.createdAt)}
            </time>
            {comment.editedAt && <span className="text-[11px] text-ebay-muted">(edited)</span>}
          </div>

          {comment.deleted ? (
            <p className="mt-1 text-[13px] italic text-ebay-muted">
              This comment was removed.
            </p>
          ) : (
            <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed">{comment.text}</p>
          )}

          <div className="mt-1.5 flex items-center gap-1">
            <HeartButton
              hearts={comment.hearts}
              hearted={comment.hearted}
              busy={heartBusy}
              onToggle={toggleHeart}
            />
            <button
              onClick={startReply}
              className="rounded-full px-2 py-1 text-[12px] font-medium text-ebay-muted transition hover:text-ebay-blue"
            >
              Reply
            </button>
            {comment.replyCount > 0 && (
              <span className="text-[12px] text-ebay-muted">
                {comment.replyCount} {comment.replyCount === 1 ? "reply" : "replies"}
              </span>
            )}
          </div>

          {replying && (
            <div className="mt-3">
              <CommentComposer
                compact
                autoFocus
                placeholder={`Reply to ${comment.user.name}…`}
                submitLabel="Post reply"
                onCancel={() => setReplying(false)}
                onSubmit={async (text) => {
                  const ok = await onReply(comment.id, text);
                  if (ok) setReplying(false);
                  return ok;
                }}
              />
            </div>
          )}

          {(comment.replies.length > 0 || hiddenReplies > 0) && (
            <div className="mt-4 border-l-2 border-ebay-line pl-4">
              <ul className="flex flex-col gap-4">
                {comment.replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    depth={depth + 1}
                    onReply={onReply}
                    onToggleHeart={onToggleHeart}
                    onLoadMoreReplies={onLoadMoreReplies}
                  />
                ))}
              </ul>

              {(comment.repliesHasMore || hiddenReplies > 0) && (
                <button
                  onClick={loadMore}
                  disabled={repliesBusy}
                  className="mt-3 text-[12px] font-medium text-ebay-blue transition hover:underline disabled:opacity-60"
                >
                  {repliesBusy
                    ? "Loading…"
                    : hiddenReplies > 0
                      ? `Show ${hiddenReplies} more ${hiddenReplies === 1 ? "reply" : "replies"}`
                      : "Show more replies"}
                </button>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  );
}
