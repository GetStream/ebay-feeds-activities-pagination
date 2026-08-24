"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CommentUser } from "@/lib/comments";

type SessionValue = {
  user: CommentUser | null;
  signIn: (user: CommentUser) => void;
  signOut: () => void;
  authOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
};

const SessionContext = createContext<SessionValue | null>(null);

/**
 * The signed-in user lives in React state only - never localStorage - so each
 * browser tab can act as an independent user while testing.
 */
export function UserSessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CommentUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  const signIn = useCallback((next: CommentUser) => {
    setUser(next);
    setAuthOpen(false);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      user,
      signIn,
      signOut: () => setUser(null),
      authOpen,
      openAuth: () => setAuthOpen(true),
      closeAuth: () => setAuthOpen(false),
    }),
    [user, signIn, authOpen],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useUserSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useUserSession must be used inside <UserSessionProvider>");
  }
  return context;
}
