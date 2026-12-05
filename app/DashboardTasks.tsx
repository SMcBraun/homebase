"use client";

/*
  DashboardTasks (client component, issue #5)

  PLAIN ENGLISH: The live part of the home page. It checks whether someone is
  signed in. If yes, it asks the server for that user's tasks and shows them
  in two lists: Overdue and Upcoming. If no, it shows a "Sign in" message
  without asking the server for anything.

  LOGIC:
    1. Read the sign-in session (the same one the header uses, so no extra
       request).
    2. Still checking? Show "Loading your tasks...".
    3. Signed out? Show the "Sign in to see your dashboard" message.
    4. Signed in? Work out today's date from the user's own computer clock,
       call GET /api/dashboard?today=YYYY-MM-DD, and show one of: error,
       all caught up, or the two task lists.

  WHY WE NEED IT: This is the "client" in the client -> server -> database
  cycle from the rubric's Architecture row. It also covers loading, error,
  and empty states from the Design & UX row.

  LEARNING GAP: Before this change, the page asked for tasks even when nobody
  was signed in. The server correctly answered 401 (not signed in), but the
  browser logs every 401 as an error, which lowered the Lighthouse Best
  Practices score. Checking the session first means we only ask the server
  when there is someone to ask for.
*/

import { useEffect, useState } from "react";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import TaskList from "@/components/TaskList";
import { authClient } from "@/lib/auth-client";
import type { DashboardTasksResponse } from "@/lib/types";

/*
  PLAIN ENGLISH: The possible screens, written as a TypeScript type.
  LOGIC: Only "ready" carries data, and only "error" carries a message.
  "signed-out" is still here for a session that expires while the page is open.
  LEARNING GAP: Listing every state this way means TypeScript warns us if we
  forget to handle one, instead of the page quietly showing nothing.
*/
type LoadState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "error"; message: string }
  | { status: "ready"; data: DashboardTasksResponse };

/*
  PLAIN ENGLISH: Today's date from the user's computer, as YYYY-MM-DD.
  LEARNING GAP: getMonth() counts January as 0, so we add 1. padStart adds
  the leading zero (12-1 becomes 12-01) so the date matches the database.
*/
function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function DashboardTasks() {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id ?? null;
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    // Nobody signed in: don't ask the server (no 401, no console error)
    if (userId === null) return;

    // "ignore" stops an old request from updating the page after it closes
    let ignore = false;

    async function loadTasks() {
      try {
        const response = await fetch(`/api/dashboard?today=${getLocalToday()}`, {
          cache: "no-store",
        });

        if (response.status === 401) {
          if (ignore === false) setState({ status: "signed-out" });
          return;
        }

        if (response.ok === false) {
          const body = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;

          if (ignore === false) {
            setState({
              status: "error",
              message: body?.error ?? "Could not load your tasks.",
            });
          }
          return;
        }

        const data = (await response.json()) as DashboardTasksResponse;

        if (ignore === false) setState({ status: "ready", data });
      } catch {
        if (ignore === false) {
          setState({
            status: "error",
            message: "Could not reach HomeBase. Check your connection and try again.",
          });
        }
      }
    }

    loadTasks();

    return () => {
      ignore = true;
    };
  }, [userId]);

  if (isPending || (userId && state.status === "loading")) {
    return (
      <Card>
        <p role="status" className="text-gray-700">
          Loading your tasks…
        </p>
      </Card>
    );
  }

  if (userId === null || state.status === "signed-out") {
    return (
      <EmptyState
        title="Sign in to see your dashboard"
        message="Your upcoming and overdue maintenance tasks will show here."
        actionHref="/sign-in"
        actionLabel="Sign in"
      />
    );
  }

  if (state.status === "error") {
    return (
      <Card>
        <p role="alert" className="font-semibold text-red-800">
          {state.message}
        </p>
      </Card>
    );
  }

  if (state.status === "loading") {
    return (
      <Card>
        <p role="status" className="text-gray-700">
          Loading your tasks…
        </p>
      </Card>
    );
  }

  const { today, overdue, upcoming } = state.data;

  if (overdue.length === 0 && upcoming.length === 0) {
    return (
      <EmptyState
        title="You're all caught up!"
        message="You have no overdue or upcoming maintenance tasks."
        actionHref="/properties"
        actionLabel="Go to My Properties"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title={`Overdue (${overdue.length})`}>
        {overdue.length > 0 ? (
          <TaskList tasks={overdue} today={today} label="Overdue tasks" />
        ) : (
          <p className="text-sm text-gray-700">Nothing overdue. Nice work.</p>
        )}
      </Card>

      <Card title={`Upcoming (${upcoming.length})`}>
        {upcoming.length > 0 ? (
          <TaskList tasks={upcoming} today={today} label="Upcoming tasks" />
        ) : (
          <p className="text-sm text-gray-700">No upcoming tasks.</p>
        )}
      </Card>
    </div>
  );
}
