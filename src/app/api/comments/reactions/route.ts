import { NextResponse } from "next/server";
import { HEART } from "@/lib/comments";
import { getStreamClient } from "@/lib/stream-server";

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * POST /api/comments/reactions - toggles the heart on a top level comment
 * (an activity reaction) or on a reply (a comment reaction).
 */
export async function POST(request: Request) {
  let body: {
    targetId?: string;
    targetType?: "activity" | "comment";
    userId?: string;
    hearted?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return fail("Malformed request body.");
  }

  const { targetId, targetType, userId, hearted } = body;
  if (!userId) return fail("You must be signed in to react.", 401);
  if (!targetId) return fail("targetId is required.");
  if (targetType !== "activity" && targetType !== "comment")
    return fail("targetType must be activity or comment.");

  const stream = getStreamClient();
  try {
    if (targetType === "activity") {
      if (hearted) {
        await stream.feeds.addActivityReaction({
          activity_id: targetId,
          type: HEART,
          user_id: userId,
          enforce_unique: true,
        });
      } else {
        await stream.feeds.deleteActivityReaction({
          activity_id: targetId,
          type: HEART,
          user_id: userId,
        });
      }

      // Read it back so the client renders a server-confirmed count.
      const fresh = await stream.feeds.getActivity({ id: targetId, user_id: userId });
      return NextResponse.json({
        hearts: fresh.activity.reaction_groups?.[HEART]?.count ?? 0,
        hearted: Boolean(hearted),
      });
    }

    if (hearted) {
      await stream.feeds.addCommentReaction({
        id: targetId,
        type: HEART,
        user_id: userId,
        enforce_unique: true,
      });
    } else {
      await stream.feeds.deleteCommentReaction({
        id: targetId,
        type: HEART,
        user_id: userId,
      });
    }

    const fresh = await stream.feeds.getComment({ id: targetId });
    return NextResponse.json({
      hearts: fresh.comment.reaction_groups?.[HEART]?.count ?? 0,
      hearted: Boolean(hearted),
    });
  } catch (error) {
    console.error("comment reaction failed", error);
    return fail("Could not save that reaction.", 502);
  }
}
