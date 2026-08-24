"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUserSession } from "./UserSession";

type Mode = "login" | "register";

export function AuthModal() {
  const { authOpen, closeAuth, signIn } = useUserSession();
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Clearing the error here (rather than in an effect) keeps the effect free of
  // synchronous setState, which React 19 flags as a cascading render.
  const close = useCallback(() => {
    setError(null);
    closeAuth();
  }, [closeAuth]);

  useEffect(() => {
    if (!authOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      // The pager listens for arrow keys globally - keep them inside the modal.
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
    };
    window.addEventListener("keydown", onKeyDown, true);
    const focus = window.setTimeout(() => firstFieldRef.current?.focus(), 40);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.clearTimeout(focus);
    };
  }, [authOpen, close]);

  if (!authOpen) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, username, password, displayName }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      signIn(data.user);
      setUsername("");
      setPassword("");
      setDisplayName("");
    } catch {
      setError("Could not reach the server. Is the dev server still running?");
    } finally {
      setBusy(false);
    }
  };

  const switchTo = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
      onClick={close}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="auth-modal-enter w-full max-w-[420px] rounded-2xl bg-white p-7 shadow-[0_16px_48px_rgba(0,0,0,0.28)]"
      >
        <div className="mb-5 flex flex-col items-center text-center">
          <Image src="/ebay-logo.gif" alt="eBay" width={110} height={45} className="h-[34px] w-auto" unoptimized />
          <h2 id="auth-modal-title" className="mt-4 text-[22px] font-medium">
            {mode === "login" ? "Sign in to comment" : "Create your account"}
          </h2>
          <p className="mt-1 text-[13px] text-ebay-muted">
            {mode === "login"
              ? "Use your demo account to join the discussion."
              : "Pick a username and password to start commenting."}
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-bold">Username</span>
            <input
              ref={firstFieldRef}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              placeholder="collector_jane"
              className="h-11 rounded-lg border border-[#767676] px-3 text-[15px] outline-none focus:border-ebay-blue focus:ring-2 focus:ring-ebay-blue/25"
            />
          </label>

          {mode === "register" && (
            <label className="flex flex-col gap-1.5 text-[13px]">
              <span className="font-bold">Display name</span>
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                autoComplete="name"
                placeholder="Jane C."
                className="h-11 rounded-lg border border-[#767676] px-3 text-[15px] outline-none focus:border-ebay-blue focus:ring-2 focus:ring-ebay-blue/25"
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-bold">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder="At least 6 characters"
              className="h-11 rounded-lg border border-[#767676] px-3 text-[15px] outline-none focus:border-ebay-blue focus:ring-2 focus:ring-ebay-blue/25"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-[#fdf0ed] px-3 py-2 text-[13px] text-ebay-red">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 h-11 rounded-full bg-ebay-blue text-[16px] font-medium text-white transition hover:bg-ebay-blue-dark disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="mt-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-ebay-line" />
          <span className="text-[12px] text-ebay-muted">or</span>
          <span className="h-px flex-1 bg-ebay-line" />
        </div>

        <button
          onClick={() => switchTo(mode === "login" ? "register" : "login")}
          className="mt-4 h-11 w-full rounded-full border border-ebay-ink bg-white text-[15px] font-medium transition hover:bg-[#f7f7f7]"
        >
          {mode === "login" ? "Create an account" : "I already have an account"}
        </button>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-ebay-muted">
          Demo sign-in for this showcase. Accounts are stored as Stream users and
          are not connected to a real eBay account.
        </p>
      </div>
    </div>
  );
}
