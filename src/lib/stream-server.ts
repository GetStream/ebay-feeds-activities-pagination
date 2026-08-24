import type {
  ActivityResponse,
  CommentResponse,
  GetFeedCountsResponse,
  RankingConfig,
  ThreadedCommentResponse,
} from "@stream-io/node-sdk";
import { StreamClient } from "@stream-io/node-sdk";
import { getProductByItemNumber } from "@/data/products";
import { type CommentSort, REPLIES_PAGE_SIZE } from "./comments";
import { cursorForOffset, pinsSnapshot } from "./feed-cursor";

/** Every product owns a feed of its own: `product:<item number>`. */
export const PRODUCT_FEED_GROUP = "product";
export const productFid = (itemNumber: string) => `${PRODUCT_FEED_GROUP}:${itemNumber}`;

/** Top level comments are activities of this type on the product feed. */
export const COMMENT_ACTIVITY_TYPE = "comment";

/** Owner of the product feeds (not a commenter). */
export const CATALOG_USER_ID = "ebay-catalog";

/**
 * `getOrCreateFeed` returns the newest top level comments of every activity
 * inline, which saves one `getComments` call per activity on the page. The
 * field is being renamed to `latest_comments`; the deployed API still sends
 * `comments`, and neither name is in the SDK's `ActivityResponse` yet, so both
 * are read and whichever arrives wins.
 *
 * Only direct comments come inline - nested replies do not - so a thread is
 * paged from `getComments` once the reader asks for it.
 */
export type ActivityWithLatestComments = ActivityResponse & {
  latest_comments?: CommentResponse[];
  comments?: CommentResponse[];
};

/**
 * An activity's inline comments, oldest first.
 *
 * The API sends the newest handful first, while `getComments` is read with
 * `sort: "first"`. Flipping them here means a thread reads in one chronological
 * order whether it arrived inline or from the replies endpoint.
 */
export const latestComments = (activity: ActivityWithLatestComments): CommentResponse[] =>
  [...(activity.latest_comments ?? activity.comments ?? [])].reverse();

/**
 * Feed wide totals, counted by Stream: `activity_count` is the top level
 * comments, `comment_count` every reply below them (nested ones included), and
 * `total_count` the two added together - the size of the whole discussion.
 *
 * `total_count` is the only one of the three worth a request: it covers replies
 * the client never loaded, and no feed read carries it. `activity_count` is not
 * read from here - it rides along on every feed read (see
 * `readCommentActivities`).
 */
export async function readFeedCounts(
  itemNumber: string,
): Promise<GetFeedCountsResponse> {
  return getStreamClient().feeds.getFeedCounts({
    feed_group_id: PRODUCT_FEED_GROUP,
    feed_id: itemNumber,
  });
}

/**
 * One feed view per entry in the sort dropdown. A view overrides the feed
 * group's ranking, so the same feed can be read newest-first, by hearts, or by
 * how much a comment is being argued about - the ordering is done by Stream,
 * not by us.
 *
 * `time` is the activity's unix timestamp, so `x * 10000000000 + time` reads as
 * "order by x, newest first within the same x".
 */
export const COMMENT_FEED_VIEWS: Record<CommentSort, { id: string; ranking: RankingConfig }> = {
  // Hearts and replies, decayed by age: a busy thread from today outranks a
  // busier one from last month.
  best: {
    id: "ebay_comments_best",
    ranking: {
      type: "expression",
      score: "(popularity + 1) * freshness(time)",
      functions: {
        freshness: {
          base: "decay_gauss",
          offset: "1h",
          scale: "7d",
          decay: "0.3",
          direction: "right",
        },
      },
    },
  },
  top: {
    id: "ebay_comments_top",
    ranking: { type: "expression", score: "reaction_count * 10000000000 + time" },
  },
  last: {
    id: "ebay_comments_last",
    ranking: { type: "expression", score: "time" },
  },
  first: {
    id: "ebay_comments_first",
    ranking: { type: "expression", score: "-1 * time" },
  },
  // Most replied to, with hearts working against it: agreement is not a debate.
  controversial: {
    id: "ebay_comments_controversial",
    ranking: {
      type: "expression",
      score: "comment_count * 10000000000 - reaction_count * 100000 + time",
    },
  },
};

let client: StreamClient | undefined;

/** Server-only Stream client. The secret never leaves this module. */
export function getStreamClient(): StreamClient {
  if (client) return client;

  const apiKey = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const secret = process.env.STREAM_API_SECRET;
  if (!apiKey || !secret) {
    throw new Error(
      "Stream credentials are missing. Run `getstream env --target next` and restart the dev server.",
    );
  }
  client = new StreamClient(apiKey, secret);
  return client;
}

// The feed group, the feeds and the views are created lazily on first use;
// remember what this process has already confirmed so we don't re-check on
// every request.
const ensuredFeeds = new Set<string>();
let ensuredGroup: Promise<void> | undefined;
let ensuredViews: Promise<boolean> | undefined;

/**
 * `product` is not one of Stream's built-in feed groups, so point the app at a
 * fresh Stream app and it provisions the group itself.
 */
function ensureProductFeedGroup(): Promise<void> {
  ensuredGroup ??= getStreamClient()
    .feeds.getOrCreateFeedGroup({
      id: PRODUCT_FEED_GROUP,
      default_visibility: "visible",
      activity_selectors: [{ type: "current_feed" }],
    })
    .then(() => undefined)
    .catch((error) => {
      ensuredGroup = undefined;
      throw error;
    });

  return ensuredGroup;
}

/**
 * Guarantee that the feed for this product exists, keyed by the item number
 * (the URL segment). Idempotent.
 */
export async function ensureProductFeed(itemNumber: string): Promise<boolean> {
  const product = getProductByItemNumber(itemNumber);
  if (!product) return false;
  if (ensuredFeeds.has(itemNumber)) return true;

  const stream = getStreamClient();
  await ensureProductFeedGroup();
  await stream.upsertUsers([
    { id: CATALOG_USER_ID, name: "eBay Listings", role: "user" },
  ]);
  await stream.feeds.getOrCreateFeed({
    feed_group_id: PRODUCT_FEED_GROUP,
    feed_id: itemNumber,
    user_id: CATALOG_USER_ID,
    data: {
      name: product.title,
      description: product.highlights[0],
      visibility: "public",
      custom: {
        item_number: product.itemNumber,
        slug: product.id,
        price: product.price,
        image: product.images[0],
        url: `/itm/${product.itemNumber}`,
      },
    },
  });

  ensuredFeeds.add(itemNumber);
  return true;
}

/**
 * Create the sort views once per process. They are app wide, so this is a no-op
 * after the first run; if the app can't rank (or the call fails) we fall back
 * to the feed's default chronological order rather than failing the request.
 */
function ensureCommentFeedViews(): Promise<boolean> {
  ensuredViews ??= Promise.all(
    Object.values(COMMENT_FEED_VIEWS).map((view) =>
      getStreamClient().feeds.getOrCreateFeedView({
        id: view.id,
        activity_selectors: [{ type: "current_feed" }],
        ranking: view.ranking,
      }),
    ),
  )
    .then(() => true)
    .catch((error) => {
      console.error("could not create comment feed views", error);
      ensuredViews = undefined;
      return false;
    });

  return ensuredViews;
}

/** Feed view writes take a moment to reach every API node. */
const isMissingView = (error: unknown) =>
  error instanceof Error && error.message.includes("Feed view");

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Read one page of top level comments (activities) for a product, ordered by
 * the feed view that matches the requested sort.
 *
 * Every read carries the feed's own `activity_count`, which is the number the
 * pager divides into pages - so knowing how many pages there are costs nothing
 * beyond the page itself.
 */
export async function readCommentActivities({
  itemNumber,
  sort,
  limit,
  next,
  userId,
}: {
  itemNumber: string;
  sort: CommentSort;
  limit: number;
  next?: string;
  userId?: string;
}): Promise<{
  activities: ActivityWithLatestComments[];
  next: string | null;
  activityCount: number;
}> {
  const hasViews = await ensureCommentFeedViews();
  const view = hasViews ? COMMENT_FEED_VIEWS[sort].id : undefined;

  const read = (viewId: string | undefined, cursor?: string) =>
    getStreamClient().feeds.getOrCreateFeed({
      feed_group_id: PRODUCT_FEED_GROUP,
      feed_id: itemNumber,
      limit,
      ...(viewId ? { view: viewId } : {}),
      ...(cursor ? { next: cursor } : {}),
      // The viewer decides which hearts come back as `own_reactions`; the feed
      // owner stands in for signed out visitors.
      user_id: userId ?? CATALOG_USER_ID,
    });

  const readFirstPage = async () => {
    try {
      return await read(view, next);
    } catch (error) {
      if (!isMissingView(error)) throw error;
      // Freshly created view that hasn't propagated yet - give it a beat, then
      // serve the default order instead of an error.
      await wait(1500);
      try {
        return await read(view, next);
      } catch (retryError) {
        if (!isMissingView(retryError)) throw retryError;
        console.warn(`feed view ${view} is not available yet, falling back to default order`);
        return await read(undefined, next);
      }
    }
  };

  // Exactly one read: a ranked cursor is an offset window (see
  // `lib/feed-cursor.ts`), so topping a short page up from the following cursor
  // would make the page wider than the window the pager mints offsets for, and
  // the page after it would repeat what this one already showed.
  const page = await readFirstPage();

  // An exhausted feed can still hand back a cursor; nothing came of it, so
  // don't offer the client a page that isn't there.
  return {
    activities: page.activities,
    next: page.activities.length === 0 ? null : (page.next ?? null),
    activityCount: page.feed.activity_count,
  };
}

/**
 * Thrown when a feed can't be paged by number: its cursors carry no ranked
 * snapshot to re-offset, which happens when the feed view is unavailable and
 * the feed is being read in its default order.
 */
export class NotPageableError extends Error {}

/**
 * The last cursor Stream minted for a feed and sort.
 *
 * Re-offsetting a cursor needs one the API produced (`lib/feed-cursor.ts`), and
 * this is where it comes from - so a client asks for "page 5" and never handles
 * a cursor itself. A miss (another process, a first visit) costs one read of the
 * feed's head to mint a fresh one, never a walk.
 */
const pageTemplates = new Map<string, string>();
const templateKey = (itemNumber: string, sort: CommentSort) => `${itemNumber}|${sort}`;

/**
 * A new top level comment re-ranks the feed, so the snapshot the stored cursors
 * pin no longer holds it. Drop them and let the next deep page pin a fresh one.
 */
export function forgetPageTemplates(itemNumber: string): void {
  for (const sort of Object.keys(COMMENT_FEED_VIEWS) as CommentSort[]) {
    pageTemplates.delete(templateKey(itemNumber, sort));
  }
}

/**
 * One numbered page of a product's top level comments. `page` is zero based.
 *
 * A ranked feed pages by offset, so this is a single read whatever the page
 * number: the cursor for `page * limit` is minted from a remembered one, with
 * none of the pages in between read.
 */
export async function readCommentPage({
  itemNumber,
  sort,
  page,
  limit,
  userId,
}: {
  itemNumber: string;
  sort: CommentSort;
  page: number;
  limit: number;
  userId?: string;
}): Promise<{
  activities: ActivityWithLatestComments[];
  hasMore: boolean;
  activityCount: number;
}> {
  const key = templateKey(itemNumber, sort);

  const readHead = async () => {
    const head = await readCommentActivities({ itemNumber, sort, limit, userId });
    // A head read with no cursor after it means the feed is one page long.
    if (head.next) pageTemplates.set(key, head.next);
    else pageTemplates.delete(key);
    return head;
  };

  if (page === 0) {
    const head = await readHead();
    return {
      activities: head.activities,
      hasMore: Boolean(head.next),
      activityCount: head.activityCount,
    };
  }

  let template = pageTemplates.get(key);
  if (!pinsSnapshot(template)) {
    const head = await readHead();
    if (!head.next) {
      // One page is all there is, so the page being asked for is past the end.
      return { activities: [], hasMore: false, activityCount: head.activityCount };
    }
    if (!pinsSnapshot(head.next)) {
      throw new NotPageableError("this feed's cursors carry no ranked snapshot");
    }
    template = head.next;
  }

  const next = cursorForOffset({ template, offset: page * limit, limit });
  if (!next) throw new NotPageableError("could not mint a cursor for this page");

  const result = await readCommentActivities({ itemNumber, sort, limit, next, userId });
  if (result.next) pageTemplates.set(key, result.next);

  return {
    activities: result.activities,
    hasMore: Boolean(result.next),
    activityCount: result.activityCount,
  };
}

/** The replies of one top level comment, threaded two levels deep. */
export async function readActivityReplies({
  activityId,
  userId,
  next,
  limit = REPLIES_PAGE_SIZE,
}: {
  activityId: string;
  userId?: string;
  next?: string;
  limit?: number;
}): Promise<{ comments: ThreadedCommentResponse[]; next: string | null }> {
  const result = await getStreamClient().feeds.getComments({
    object_id: activityId,
    object_type: "activity",
    sort: "first",
    limit,
    depth: 2,
    replies_limit: REPLIES_PAGE_SIZE,
    ...(next ? { next } : {}),
    ...(userId ? { user_id: userId } : {}),
  });

  return { comments: result.comments, next: result.next ?? null };
}
