/*
  EmptyState (shared component, issue #5)

  PLAIN ENGLISH: A friendly message shown when there is nothing to list yet,
  like "You're all caught up!", with an optional button to the next step.

  LOGIC: The page passes the message and, if it wants, a link and its label.
  The button only shows when both the link and label are given.

  WHY WE NEED IT: Issue #5 and the Design & UX row both ask for empty states
  instead of a blank page.

  LEARNING GAP: This box has a light gray background (gray-100), not white.
  gray-600 text passes AAA contrast on white (7.5) but only scores 6.86 on
  light gray, which fails AAA (needs 7). CSS Overview caught it, so the
  message now uses gray-700 (about 9). Always check text against the
  background it actually sits on, not just against white.
*/

import Link from "next/link";

interface EmptyStateProps {
  title: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

export default function EmptyState({
  title,
  message,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-100 p-6 text-center">
      <p className="text-base font-semibold text-gray-900">{title}</p>
      <p className="mt-1 text-sm text-gray-700">{message}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-5 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
