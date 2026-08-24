import type { ActivityResponse, ThreadedCommentResponse } from "@stream-io/node-sdk";

/**
 * Each entry maps 1:1 to a feed view on the product feed - the ranking that
 * decides the order lives on Stream, see `COMMENT_FEED_VIEWS`.
 */
export const COMMENT_SORTS = [
  { value: "best", label: "Most relevant" },
  { value: "top", label: "Top rated" },
  { value: "last", label: "Newest first" },
  { value: "first", label: "Oldest first" },
  { value: "controversial", label: "Most debated" },
] as const;

export type CommentSort = (typeof COMMENT_SORTS)[number]["value"];

export const DEFAULT_SORT: CommentSort = "best";
export const PAGE_SIZE = 8;
export const REPLIES_PAGE_SIZE = 5;

/**
 * How many pages the numbered pager can reach at most, so a runaway activity
 * count can't draw an endless strip of numbers.
 */
export const MAX_PAGES = 100;

/**
 * How many numbered pages the pager holds, from the top level comment count
 * that Stream reports (`activity_count`) - replies live inside a page, so they
 * don't add pages of their own.
 */
export function pageCount(activityCount: number | null): number {
  if (activityCount === null) return 0;
  return Math.min(MAX_PAGES, Math.max(1, Math.ceil(activityCount / PAGE_SIZE)));
}

/** The reaction type used for comment likes. */
export const HEART = "heart";

export function isCommentSort(value: string | null): value is CommentSort {
  return !!value && COMMENT_SORTS.some((s) => s.value === value);
}

export type CommentUser = {
  id: string;
  name: string;
  image?: string;
};

/**
 * One node in the thread. Top level comments are activities on the product
 * feed, everything below them is a Stream comment - `kind` tells the client
 * which API to talk to when it reacts, replies, or paginates.
 */
export type SerializedComment = {
  id: string;
  kind: "activity" | "comment";
  text: string;
  createdAt: string;
  editedAt?: string;
  user: CommentUser;
  hearts: number;
  hearted: boolean;
  /** Replies in this node's whole subtree, not just the loaded ones. */
  replyCount: number;
  parentId?: string;
  replies: SerializedComment[];
  repliesNext: string | null;
  repliesHasMore: boolean;
  deleted: boolean;
};

/** Trim the SDK's threaded comment down to what the UI actually renders. */
export function serializeComment(
  comment: ThreadedCommentResponse,
): SerializedComment {
  return {
    id: comment.id,
    kind: "comment",
    text: comment.text ?? "",
    createdAt: new Date(comment.created_at).toISOString(),
    editedAt: comment.edited_at ? new Date(comment.edited_at).toISOString() : undefined,
    user: {
      id: comment.user.id,
      name: comment.user.name ?? comment.user.id,
      image: comment.user.image,
    },
    hearts: comment.reaction_groups?.[HEART]?.count ?? 0,
    hearted: (comment.own_reactions ?? []).some((r) => r.type === HEART),
    replyCount: comment.reply_count,
    parentId: comment.parent_id,
    replies: (comment.replies ?? []).map(serializeComment),
    repliesNext: null,
    repliesHasMore: comment.meta?.has_more ?? false,
    deleted: comment.status !== "active",
  };
}

/**
 * A top level comment is an activity on the product feed; its replies are the
 * comments of that activity. Both render through the same component, so they
 * are flattened into the same shape.
 */
export function serializeActivity(
  activity: ActivityResponse,
  replies: ThreadedCommentResponse[] = [],
  repliesNext: string | null = null,
): SerializedComment {
  return {
    id: activity.id,
    kind: "activity",
    text: activity.text ?? "",
    createdAt: new Date(activity.created_at).toISOString(),
    editedAt: activity.edited_at ? new Date(activity.edited_at).toISOString() : undefined,
    user: {
      id: activity.user.id,
      name: activity.user.name ?? activity.user.id,
      image: activity.user.image,
    },
    hearts: activity.reaction_groups?.[HEART]?.count ?? 0,
    hearted: (activity.own_reactions ?? []).some((r) => r.type === HEART),
    // comment_count covers the whole thread below this activity.
    replyCount: activity.comment_count,
    replies: replies.map(serializeComment),
    repliesNext,
    repliesHasMore: Boolean(repliesNext),
    deleted: Boolean(activity.deleted_at),
  };
}

/** How many replies of this subtree the client already holds. */
export function countLoadedReplies(replies: SerializedComment[]): number {
  return replies.reduce((total, reply) => total + 1 + countLoadedReplies(reply.replies), 0);
}

/**
 * Everything in the thread: every top level comment plus every reply below it.
 * `replyCount` already covers a node's whole subtree, so only the top level is
 * walked - recursing would count the same replies twice.
 */
export function countThread(comments: SerializedComment[]): number {
  return comments.reduce((total, comment) => total + 1 + comment.replyCount, 0);
}
