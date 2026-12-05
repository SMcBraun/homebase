"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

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
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="text-xl font-bold text-blue-800"
        >
          HomeBase
        </Link>

        {isPending === false && (
          <nav className="flex items-center gap-4">
            {session?.user ? (
              <>
                <span
                  className="max-w-40 truncate text-sm text-gray-600 sm:max-w-xs"
                  title={signedInName}
                >
                  <span className="hidden sm:inline">Signed in as </span>
                  <span className="font-semibold text-gray-900">
                    {signedInName}
                  </span>
                </span>
                <Link
                  href="/properties"
                  className="font-medium text-gray-700 hover:text-blue-800"
                >
                  My properties
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="min-h-11 rounded-lg bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="font-medium text-blue-800 hover:text-blue-900"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="font-medium text-blue-800 hover:text-blue-900"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mx-auto max-w-6xl px-4 pb-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </header>
  );
}
