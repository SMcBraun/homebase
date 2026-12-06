"use client";

/*
  SiteHeader – the bar at the top of every page (shared in layout.tsx).

  PLAIN ENGLISH: Shows the HomeBase logo, who is signed in (with a round
  initials badge), and the main buttons.
  LOGIC: useSession() tells us if someone is signed in. Signed in: badge,
  name, My properties, Sign out. Signed out: Sign in and Sign up.
  WHY WE NEED IT: Users can always see which account they are using, and the
  same header on every page keeps the branding consistent.
  LEARNING GAP: "isPending === false" means the same as the usual
  not-pending check, but avoids the exclamation mark, which the Mac Terminal
  treats as a special character when we write files with commands.
*/

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Turns "Sina.Local" or "Sina Local" into "SL" for the round badge.
function getInitials(name: string) {
  const parts = name.split(/[\s.@_-]+/).filter((part) => part.length > 0);
  const letters = parts.slice(0, 2).map((part) => part[0]);
  return letters.join("").toUpperCase() || "?";
}

export default function SiteHeader() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  // Show the user's name, or their email if no name was saved.
  const signedInName = session?.user?.name || session?.user?.email || "";

  async function handleSignOut() {
    setSigningOut(true);
    setError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError("We couldn't sign you out. Please try again.");
        return;
      }

      router.replace("/sign-in");
      router.refresh();
    } catch {
      setError("We couldn't sign you out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-20 bg-linear-to-r from-blue-950 to-blue-800 text-white shadow-lg">
      <div className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg text-2xl font-extrabold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
        >
          <svg
            viewBox="0 0 32 32"
            className="h-9 w-9"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 15 L16 5 L28 15 Z" fill="#fbbf24" />
            <rect x="7" y="14" width="18" height="13" rx="2" fill="#ffffff" />
            <rect x="14" y="19" width="5" height="8" rx="1" fill="#1e40af" />
          </svg>
          HomeBase
        </Link>

        {isPending === false && (
          <nav className="flex flex-wrap items-center gap-3 sm:gap-4">
            {session?.user ? (
              <>
                <div className="flex items-center gap-2" title={signedInName}>
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-gray-900 ring-2 ring-white"
                  >
                    {getInitials(signedInName)}
                  </span>
                  <span className="hidden max-w-xs truncate text-sm text-blue-100 sm:inline">
                    Signed in as{" "}
                    <span className="font-semibold text-white">{signedInName}</span>
                  </span>
                  <span className="sr-only sm:hidden">
                    Signed in as {signedInName}
                  </span>
                </div>
                <Link
                  href="/properties"
                  className="font-semibold text-white underline-offset-4 hover:text-amber-300 hover:underline"
                >
                  My properties
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="min-h-11 rounded-xl bg-amber-400 px-5 font-bold text-gray-900 shadow-md transition hover:bg-amber-300 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="font-semibold text-white underline-offset-4 hover:text-amber-300 hover:underline"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="flex min-h-11 items-center rounded-xl bg-amber-400 px-5 font-bold text-gray-900 shadow-md transition hover:bg-amber-300 motion-safe:hover:-translate-y-0.5"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        )}
      </div>

      {error && (
        <p role="alert" className="bg-red-50 px-4 py-2 text-center text-sm font-semibold text-red-800">
          {error}
        </p>
      )}
    </header>
  );
}
