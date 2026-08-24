import { NextResponse } from "next/server";
import { REPLIES_PAGE_SIZE, serializeComment } from "@/lib/comments";
import { getStreamClient, readActivityReplies } from "@/lib/stream-server";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * GET /api/comments/replies?activityId=|commentId=&next=&userId=
 *
 * `activityId` pages the replies of a top level comment (an activity),
 * `commentId` pages the replies of a reply.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const activityId = params.get("activityId");
  const commentId = params.get("commentId");
  if (!activityId && !commentId) return fail("activityId or commentId is required.");

  const next = params.get("next") ?? undefined;
  const userId = params.get("userId") ?? undefined;

  try {
    if (activityId) {
      const result = await readActivityReplies({ activityId, userId, next });
      return NextResponse.json({
        replies: result.comments.map(serializeComment),
        next: result.next,
      });
    }

    const result = await getStreamClient().feeds.getCommentReplies({
      id: commentId!,
      sort: "first",
      limit: REPLIES_PAGE_SIZE,
      depth: 1,
      ...(next ? { next } : {}),
      ...(userId ? { user_id: userId } : {}),
    });

    return NextResponse.json({
      replies: result.comments.map(serializeComment),
      next: result.next ?? null,
    });
  } catch (error) {
    console.error("getCommentReplies failed", error);
    return fail("Could not load replies.", 502);
  }
}
