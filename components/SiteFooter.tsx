/*
  SiteFooter – the band at the bottom of every page (shared in layout.tsx).

  PLAIN ENGLISH: Shows the HomeBase logo, quick links, and the team credit, so
  users can tell they have reached the end of the page.
  LOGIC: A plain server component (no "use client"), because it never changes
  and needs no browser features. The layout puts it after every page's content.
  WHY WE NEED IT: Without a footer, a page just stops, and users can't tell if
  it finished loading. It also completes the branding with the header.
  LEARNING GAP: The year is written as 2026 instead of new Date(). With Cache
  Components turned on, reading the current time in a server component can
  fail the build unless the page is marked dynamic.
*/

import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-12 bg-linear-to-r from-blue-950 to-blue-800 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xl font-extrabold">
            <svg
              viewBox="0 0 32 32"
              className="h-7 w-7"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 15 L16 5 L28 15 Z" fill="#fbbf24" />
              <rect x="7" y="14" width="18" height="13" rx="2" fill="#ffffff" />
              <rect x="14" y="19" width="5" height="8" rx="1" fill="#1e40af" />
            </svg>
            HomeBase
          </p>
          <p className="mt-1 text-sm text-blue-100">Home, sweet, organized home.</p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link
            href="/"
            className="font-semibold text-white underline-offset-4 hover:text-amber-300 hover:underline"
          >
            Dashboard
          </Link>
          <Link
            href="/properties"
            className="font-semibold text-white underline-offset-4 hover:text-amber-300 hover:underline"
          >
            My properties
          </Link>
        </nav>
      </div>

      <div className="border-t border-blue-700">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-blue-100">
          WDD 430 Team 09: Sina McBraun and Samuel Awe &middot; &copy; 2026 HomeBase
        </p>
      </div>
    </footer>
  );
}
