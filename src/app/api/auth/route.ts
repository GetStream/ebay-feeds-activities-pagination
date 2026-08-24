import { NextResponse } from "next/server";
import { hashPassword, toUserId, validateCredentials, verifyPassword } from "@/lib/auth";
import { getStreamClient } from "@/lib/stream-server";

type Body = {
  mode?: "login" | "register";
  username?: string;
  password?: string;
  displayName?: string;
};

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return fail("Malformed request body.");
  }

  const { mode, username = "", password = "", displayName } = body;
  if (mode !== "login" && mode !== "register") return fail("Unknown mode.");

  const invalid = validateCredentials(username, password);
  if (invalid) return fail(invalid);

  const id = toUserId(username);
  const stream = getStreamClient();

  const existing = await stream.queryUsers({
    payload: { filter_conditions: { id: { $eq: id } }, limit: 1 },
  });
  const user = existing.users.find((u) => u.id === id);

  if (mode === "register") {
    if (user) return fail("That username is already taken. Try signing in instead.", 409);

    const name = displayName?.trim() || username.trim();
    await stream.upsertUsers([
      { id, name, role: "user", custom: { pw: await hashPassword(password) } },
    ]);
    return NextResponse.json({ user: { id, name } });
  }

  if (!user) return fail("No account with that username. Create one instead.", 404);
  if (!(await verifyPassword(password, user.custom?.pw))) {
    return fail("Incorrect password.", 401);
  }

  return NextResponse.json({ user: { id, name: user.name ?? id, image: user.image } });
}
