import { NextResponse } from "next/server";
import {
  DEFAULT_SORT,
  isCommentSort,
  MAX_PAGES,
  PAGE_SIZE,
  serializeActivity,
  serializeComment,
} from "@/lib/comments";
import {
  COMMENT_ACTIVITY_TYPE,
  ensureProductFeed,
  forgetPageTemplates,
  getStreamClient,
  latestComments,
  NotPageableError,
  productFid,
  readCommentPage,
  readFeedCounts,
} from "@/lib/stream-server";

const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });

/**
 * GET /api/comments?productId=&sort=&page=&userId=
 *
 * `page` is zero based, and that is the whole of it: a ranked feed pages by
 * offset, so the cursor for `page * PAGE_SIZE` is minted server side and the
 * page is one read away, with none of the pages before it read. The client
 * never handles a cursor.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const productId = params.get("productId");
  if (!productId) return fail("productId is required.");

  const sortParam = params.get("sort");
  const sort = isCommentSort(sortParam) ? sortParam : DEFAULT_SORT;
  const userId = params.get("userId") ?? undefined;

  const page = Number(params.get("page") ?? "0");
  if (!Number.isInteger(page) || page < 0 || page >= MAX_PAGES) {
    return fail(`page must be an integer between 0 and ${MAX_PAGES - 1}.`);
  }

  if (!(await ensureProductFeed(productId))) {
    return fail("Unknown listing.", 404);
  }

  try {
    const [result, counts] = await Promise.all([
      // Top level comments are the activities of the product feed, ordered by
      // the feed view that matches `sort`.
      readCommentPage({ itemNumber: productId, sort, page, limit: PAGE_SIZE, userId }),
      // `total_count` is the whole discussion, replies included, and it is the
      // only count worth a request - the page count rides along on the feed
      // read. Paging deeper doesn't change it, so it is read once.
      page > 0 ? null : readFeedCounts(productId).catch((error) => {
        // A missing total is not worth failing the page over; the client falls
        // back to counting what it holds.
        console.error("reading feed counts failed", error);
        return null;
      }),
    ]);

    // The feed read already carries each activity's newest comments, so a
    // thread costs no extra request until the reader asks for more of it.
    const comments = result.activities.map((activity) =>
      serializeActivity(activity, latestComments(activity)),
    );

    return NextResponse.json({
      comments,
      page,
      /** Whether anything follows this page - where the numbers end. */
      hasMore: result.hasMore,
      sort,
      total: counts?.total_count ?? null,
      // Top level comments only: they are what the numbered pages divide.
      activityCount: result.activityCount,
    });
  } catch (error) {
    if (error instanceof NotPageableError) {
      console.error("comments are not pageable by number", error);
      return fail("These comments can't be paged by number right now.", 409);
    }
    console.error("reading comments failed", error);
    return fail("Could not load comments.", 502);
  }
}

/**
 * POST /api/comments - adds a top level comment as an activity on the product
 * feed, a reply as a comment on that activity (`objectId`), or a nested reply
 * as a comment on another comment (`parentId`).
 */
export async function POST(request: Request) {
  let body: {
    productId?: string;
    text?: string;
    objectId?: string;
    parentId?: string;
    userId?: string;
  };
  try {
    body = await request.json();
  } catch {
    return fail("Malformed request body.");
  }

  const { productId, objectId, parentId, userId } = body;
  const text = body.text?.trim();

  if (!userId) return fail("You must be signed in to comment.", 401);
  if (!text) return fail("Comment cannot be empty.");
  if (text.length > 1000)
    return fail("Comment must be 1000 characters or fewer.");
  if (!productId && !objectId && !parentId)
    return fail("productId, objectId or parentId is required.");

  if (productId && !objectId && !parentId && !(await ensureProductFeed(productId))) {
    return fail("Unknown listing.", 404);
  }

  const stream = getStreamClient();
  try {
    if (objectId || parentId) {
      // parent_id inherits object_id/object_type from the parent comment.
      const result = await stream.feeds.addComment(
        parentId
          ? { parent_id: parentId, comment: text, user_id: userId }
          : {
              object_id: objectId!,
              object_type: "activity",
              comment: text,
              user_id: userId,
            },
      );
      return NextResponse.json({ comment: serializeComment(result.comment) });
    }

    const result = await stream.feeds.addActivity({
      type: COMMENT_ACTIVITY_TYPE,
      feeds: [productFid(productId!)],
      user_id: userId,
      text,
    });
    // The feed just re-ranked, so the snapshot the stored page cursors pin
    // doesn't hold this comment.
    forgetPageTemplates(productId!);
    return NextResponse.json({ comment: serializeActivity(result.activity) });
  } catch (error) {
    console.error("adding a comment failed", error);
    return fail("Could not post that comment.", 502);
  }
}
