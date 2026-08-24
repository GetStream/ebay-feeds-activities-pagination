"use client";

import { Avatar } from "./Avatar";
import { useUserSession } from "./UserSession";

/** Greeting slot in the utility bar - reflects the Stream user you're acting as. */
export function HeaderAccount() {
  const { user, openAuth, signOut } = useUserSession();

  if (!user) {
    return (
      <span className="hidden sm:inline">
        Hi!{" "}
        <button className="ebay-link hover:underline" onClick={openAuth}>
          Sign in
        </button>{" "}
        or{" "}
        <button className="ebay-link hover:underline" onClick={openAuth}>
          register
        </button>
      </span>
    );
  }

  return (
    <span className="hidden items-center gap-1.5 sm:inline-flex">
      <Avatar user={user} size={18} />
      <span>
        Hi <span className="font-bold">{user.name}</span>!
      </span>
      <button className="ebay-link ml-1 hover:underline" onClick={signOut}>
        Sign out
      </button>
    </span>
  );
}
