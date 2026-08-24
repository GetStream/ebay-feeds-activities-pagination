"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  COMMENT_SORTS,
  countThread,
  DEFAULT_SORT,
  PAGE_SIZE,
  pageCount,
  type CommentSort,
  type SerializedComment,
} from "@/lib/comments";
import { CommentComposer } from "./CommentComposer";
import { CommentItem } from "./CommentItem";
import { CommentsPagination } from "./CommentsPagination";
import { EmptyComments } from "./EmptyComments";
import { useUserSession } from "./UserSession";

/** Find the node with `id`, anywhere in the reply tree. */
function findNode(
  comments: SerializedComment[],
  id: string,
): SerializedComment | undefined {
  for (const comment of comments) {
    if (comment.id === id) return comment;
    const found = findNode(comment.replies, id);
    if (found) return found;
  }
}

/** Apply `update` to the comment with `id`, anywhere in the reply tree. */
function mapTree(
  comments: SerializedComment[],
  id: string,
  update: (comment: SerializedComment) => SerializedComment,
): SerializedComment[] {
  return comments.map((comment) => {
    if (comment.id === id) return update(comment);
    if (comment.replies.length === 0) return comment;
    return { ...comment, replies: mapTree(comment.replies, id, update) };
  });
}

/**
 * Add `reply` under the comment with `id` and bump `replyCount` on every node
 * on the way down to it: a reply counts towards the thread total of each of its
 * ancestors, not just its direct parent.
 */
function addReply(
  comments: SerializedComment[],
  id: string,
  reply: SerializedComment,
): SerializedComment[] {
  return comments.map((comment) => {
    if (comment.id === id) {
      return {
        ...comment,
        replyCount: comment.replyCount + 1,
        replies: [...comment.replies, reply],
      };
    }
    if (!findNode(comment.replies, id)) return comment;
    return {
      ...comment,
      replyCount: comment.replyCount + 1,
      replies: addReply(comment.replies, id, reply),
    };
  });
}


/**
 * Slot a freshly posted comment into the pages the client holds.
 *
 * A reply changes nothing about the pages. A new top level comment does: it
 * shifts the offsets every page after it is read at. Oldest-first puts it at
 * the very end, so earlier pages are untouched; every other order surfaces it
 * at the top, which moves one comment onto each following page - so those are
 * dropped and read again.
 */
function withNewComment(
  current: Paged,
  created: SerializedComment,
  sort: CommentSort,
  targetId?: string,
): Paged {
  const counted = {
    ...current,
    total: current.total === null ? null : current.total + 1,
  };

  if (targetId) {
    return {
      ...counted,
      pages: {
        ...current.pages,
        [current.page]: addReply(current.pages[current.page] ?? [], targetId, created),
      },
    };
  }

  const activityCount = counted.activityCount === null ? null : counted.activityCount + 1;

  if (sort === "first") {
    const last = Math.max(0, pageCount(current.activityCount) - 1);
    const lastPage = current.pages[last];
    // Only the tail of the feed moves, and only if that page is loaded and has
    // room; otherwise the comment starts a page of its own.
    const fits = lastPage && lastPage.length < PAGE_SIZE;
    return {
      ...counted,
      activityCount,
      pages: fits ? { ...current.pages, [last]: [...lastPage, created] } : current.pages,
      end: fits ? current.end : null,
    };
  }

  return {
    ...counted,
    activityCount,
    page: 0,
    pages: { 0: [created, ...(current.pages[0] ?? [])].slice(0, PAGE_SIZE) },
    end: null,
  };
}

/**
 * One record per (sort, viewer) pair: the pages of top level comments this
 * client has read, and what it knows about the ones it hasn't.
 *
 * A ranked feed pages by offset, so no page has to be walked to and no cursor
 * reaches the client: it asks for a page number and the API mints the cursor for
 * `page * PAGE_SIZE` (see `lib/feed-cursor.ts`). The numbers come from the
 * feed's own `activity_count`, which every read carries, and what a read says
 * about the end of the feed corrects them.
 */
type Paged = {
  key: string;
  /** Zero based index of the page on screen. */
  page: number;
  pages: Record<number, SerializedComment[]>;
  /** The last page that exists, once a read has proved where the feed ends. */
  end: number | null;
  /** Whole-thread total from Stream; null when the count was unavailable. */
  total: number | null;
  /** Top level comments as counted by Stream - what the pages divide. */
  activityCount: number | null;
};

export function CommentsSection({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const { user, openAuth } = useUserSession();
  const [sort, setSort] = useState<CommentSort>(DEFAULT_SORT);
  /**
   * The page the reader asked for and is still waiting on, tagged with the view
   * it belongs to - a change of sort or viewer retires it without a reset.
   */
  const [waiting, setWaiting] = useState<{ key: string; page: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Loading is derived from whether the record we hold matches the view we want
  // - no setState inside the effect.
  const viewKey = `${sort}|${user?.id ?? "anon"}`;
  const [paged, setPaged] = useState<Paged | null>(null);

  const fresh = paged?.key === viewKey ? paged : null;
  const pending = waiting?.key === viewKey ? waiting.page : null;
  const page = fresh?.page ?? 0;
  const comments = fresh?.pages[page] ?? [];
  const loading = fresh === null;

  // Stream's activity count draws the numbers; the reads correct it. A count
  // that runs behind is widened by what a read proved to exist (`reach`), and a
  // count that runs ahead is cut back to where a read found the feed ending.
  const pages =
    fresh && fresh.end !== null ? fresh.end + 1 : pageCount(fresh?.activityCount ?? null);

  const section = useRef<HTMLElement>(null);

  // Only the newest navigation may write to state: a reader clicking through
  // pages faster than the feed answers would otherwise land on whichever
  // request finished last.
  const navigation = useRef(0);

  const setComments = useCallback(
    (update: (current: SerializedComment[]) => SerializedComment[]) =>
      setPaged((current) =>
        current
          ? {
              ...current,
              pages: {
                ...current.pages,
                [current.page]: update(current.pages[current.page] ?? []),
              },
            }
          : current,
      ),
    [],
  );

  const load = useCallback(
    async (nextSort: CommentSort, page = 0) => {
      const params = new URLSearchParams({
        productId,
        sort: nextSort,
        page: String(page),
      });
      if (user) params.set("userId", user.id);

      const response = await fetch(`/api/comments?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load comments.");
      return data as {
        comments: SerializedComment[];
        page: number;
        hasMore: boolean;
        total: number | null;
        activityCount: number | null;
      };
    },
    [productId, user],
  );

  // Reload whenever the listing, the sort order, or the viewer changes
  // (the viewer matters - it decides which hearts render as "yours").
  useEffect(() => {
    let active = true;
    const token = ++navigation.current;

    load(sort)
      .then((data) => {
        if (!active) return;
        setError(null);
        setPaged({
          key: viewKey,
          page: 0,
          pages: { 0: data.comments },
          end: data.hasMore ? null : 0,
          total: data.total,
          activityCount: data.activityCount,
        });
      })
      .catch((err: Error) => {
        if (!active || token !== navigation.current) return;
        setError(err.message);
        setPaged({
          key: viewKey,
          page: 0,
          pages: { 0: [] },
          end: 0,
          total: null,
          activityCount: null,
        });
      });

    return () => {
      active = false;
    };
  }, [load, sort, viewKey]);

  /**
   * A new page starts at the top of the list, not wherever the last one was
   * scrolled to.
   */
  const showPage = () =>
    section.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const goToPage = async (target: number) => {
    if (!fresh || target === fresh.page || target < 0 || target >= pages) return;

    const token = ++navigation.current;
    setWaiting({ key: viewKey, page: target });

    // Pages already read stay read: hearts, replies and all.
    if (fresh.pages[target]) {
      setPaged((current) =>
        current && current.key === viewKey ? { ...current, page: target } : current,
      );
      setWaiting(null);
      showPage();
      return;
    }

    try {
      // One read, whatever the page number: the API mints the offset cursor.
      const data = await load(sort, target);
      if (token !== navigation.current) return;

      // An empty page means the count promised more than the feed holds, so
      // stay put and drop the numbers that turned out not to be there.
      if (data.comments.length === 0) {
        setPaged((current) =>
          current && current.key === viewKey
            ? {
                ...current,
                end: Math.max(0, target - 1),
                activityCount: data.activityCount ?? current.activityCount,
              }
            : current,
        );
        return;
      }

      setError(null);
      setPaged((current) =>
        current && current.key === viewKey
          ? {
              ...current,
              page: target,
              pages: { ...current.pages, [target]: data.comments },
              end: data.hasMore ? current.end : target,
              // Every read carries the count, so the numbers stay current.
              activityCount: data.activityCount ?? current.activityCount,
            }
          : current,
      );
      showPage();
    } catch (err) {
      if (token === navigation.current) setError((err as Error).message);
    } finally {
      if (token === navigation.current) setWaiting(null);
    }
  };

  // `target` is the node being replied to: a top level comment is an activity,
  // so its replies are comments on it, while a reply's replies hang off the
  // comment itself.
  const post = async (text: string, targetId?: string) => {
    if (!user) {
      openAuth();
      return false;
    }
    const target = targetId ? findNode(comments, targetId) : undefined;
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          text,
          userId: user.id,
          ...(target?.kind === "activity" ? { objectId: target.id } : {}),
          ...(target?.kind === "comment" ? { parentId: target.id } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not post that comment.");

      const created: SerializedComment = data.comment;
      // The header total is bumped here rather than re-read: one comment is one
      // more comment, whether it landed at the top level or inside a thread.
      setPaged((current) =>
        current && current.key === viewKey
          ? withNewComment(current, created, sort, targetId)
          : current,
      );
      setError(null);
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    }
  };
  // `nextHearted` is passed in by the caller: reading it out of a setState
  // updater would be stale here, since React defers the updater past this line.
  const toggleHeart = async (commentId: string, nextHearted: boolean) => {
    if (!user) {
      openAuth();
      return;
    }

    const target = findNode(comments, commentId);
    if (!target) return;

    // Optimistic flip so the animation fires immediately.
    setComments((current) =>
      mapTree(current, commentId, (comment) => ({
        ...comment,
        hearted: nextHearted,
        hearts: Math.max(0, comment.hearts + (nextHearted ? 1 : -1)),
      })),
    );

    try {
      const response = await fetch("/api/comments/reactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: commentId,
          targetType: target.kind,
          userId: user.id,
          hearted: nextHearted,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save that reaction.");

      // Reconcile with the server-confirmed count.
      setComments((current) =>
        mapTree(current, commentId, (comment) => ({
          ...comment,
          hearts: data.hearts,
          hearted: data.hearted,
        })),
      );
    } catch (err) {
      // Roll the optimistic update back.
      setComments((current) =>
        mapTree(current, commentId, (comment) => ({
          ...comment,
          hearted: !nextHearted,
          hearts: Math.max(0, comment.hearts + (nextHearted ? -1 : 1)),
        })),
      );
      setError((err as Error).message);
    }
  };

  const loadMoreReplies = async (commentId: string) => {
    const target = findNode(comments, commentId);
    if (!target) return;

    const params = new URLSearchParams(
      target.kind === "activity" ? { activityId: commentId } : { commentId },
    );
    // Replies that arrived inline with their parent have no cursor yet, so the
    // first "show more" re-reads that page instead of appending to it.
    const cursor = target.repliesNext;
    if (cursor) params.set("next", cursor);
    if (user) params.set("userId", user.id);

    try {
      const response = await fetch(`/api/comments/replies?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load replies.");

      setComments((current) =>
        mapTree(current, commentId, (comment) => ({
          ...comment,
          replies: cursor ? [...comment.replies, ...data.replies] : data.replies,
          repliesNext: data.next ?? null,
          repliesHasMore: Boolean(data.next),
        })),
      );
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const onPage = comments.length;
  // The whole discussion - top level comments plus every nested reply - as
  // counted by Stream's feed counts endpoint, so it covers comments this client
  // never loaded. If that count didn't come back, fall back to what is loaded.
  const threadTotal = fresh?.total ?? countThread(comments);
  const isEmpty = !loading && onPage === 0;

  // Signed out with nothing to show: the empty state already carries the
  // sign-in call to action, so the composer prompt would just repeat it.
  const showComposer = !(isEmpty && !user);

  return (
    <section ref={section} className="mt-8 scroll-mt-4" aria-label={`Comments on ${productTitle}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ebay-line pb-3">
        <h2 className="text-[18px] font-bold">
          Questions &amp; comments
          {threadTotal > 0 && (
            <span className="ml-2 font-normal text-ebay-muted">
              {threadTotal.toLocaleString("en-US")}
            </span>
          )}
        </h2>

        <label className="flex items-center gap-2 text-[13px]">
          <span className="text-ebay-muted">Sort by</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as CommentSort)}
            onKeyDown={(event) => event.stopPropagation()}
            className="h-9 rounded-lg border border-ebay-line bg-white px-2.5 text-[13px] outline-none transition focus:border-ebay-blue"
          >
            {COMMENT_SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {showComposer && (
        <div className="mb-6">
          <CommentComposer onSubmit={(text) => post(text)} />
        </div>
      )}

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-[#fdf0ed] px-3 py-2 text-[13px] text-ebay-red">
          {error}
        </p>
      )}

      {loading ? (
        <ul className="flex flex-col gap-5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex animate-pulse gap-3">
              <span className="h-9 w-9 shrink-0 rounded-full bg-[#eeeeee]" />
              <div className="flex-1 space-y-2 pt-1">
                <span className="block h-3 w-32 rounded bg-[#eeeeee]" />
                <span className="block h-3 w-full rounded bg-[#f2f2f2]" />
                <span className="block h-3 w-3/5 rounded bg-[#f2f2f2]" />
              </div>
            </li>
          ))}
        </ul>
      ) : onPage === 0 ? (
        <EmptyComments
          {...(user ? {} : { onAction: openAuth, actionLabel: "Sign in to comment" })}
        />
      ) : (
        <>
          {/* The page being fetched stays readable rather than blanking out -
              the pager marks where the reader is heading. */}
          <ul
            className={`flex flex-col gap-6 transition-opacity ${
              pending === null ? "" : "opacity-50"
            }`}
            aria-busy={pending !== null}
          >
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReply={(parentId, text) => post(text, parentId)}
                onToggleHeart={toggleHeart}
                onLoadMoreReplies={loadMoreReplies}
              />
            ))}
          </ul>

          <CommentsPagination
            page={page}
            count={pages}
            pending={pending}
            onSelect={goToPage}
          />
        </>
      )}
    </section>
  );
}
