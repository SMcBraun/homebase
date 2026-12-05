/*
  EmptyState (shared component, issue #5)

  PLAIN ENGLISH: A friendly message shown when there is nothing to list yet,
  like "You're all caught up!", with an optional button to the next step.

  LOGIC: The page passes the message and, if it wants, a link and its label.
  The button only shows when both the link and label are given.

  WHY WE NEED IT: Issue #5 and the Design & UX row both ask for empty states
  instead of a blank page.

  LEARNING GAP: A blank page makes users think the app is broken. A clear
  empty message tells them it worked and there is simply nothing there yet.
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
      <p className="text-base font-semibold text-gray-800">{title}</p>
      <p className="mt-1 text-sm text-gray-600">{message}</p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-4 inline-block rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
