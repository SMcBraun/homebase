/*
  TaskList (shared component, issue #5)

  PLAIN ENGLISH: Shows a list of maintenance tasks. Each row has the task
  name, which property it is for, the category, the estimated cost, the due
  date, and a small label (Overdue, Due today, or Upcoming). Each row is a
  link: clicking it opens that home's Tasks page and jumps straight to that
  task's full card.

  LOGIC: The page passes in the tasks (typed as DashboardTask from
  lib/types.ts) and today's date. Each task's date is compared to today
  to pick the label and its color:
    Overdue ..... red-800 text on red-50
    Due today ... gray-900 text with an amber-500 border
    Upcoming .... blue-900 text on blue-50
  The link ends with "#task-<id>", the id of that task's card on the Tasks
  page, so the browser knows which card to scroll to.

  WHY WE NEED IT: The Dashboard shows two lists (overdue and upcoming) with
  the same layout, so one component is written once and used twice. Showing
  the cost here, and making rows clickable, gives users the key details
  without hunting for them.

  LEARNING GAP: new Date("2026-12-01") is read as midnight UTC, which shows
  as Nov 30 in Hawaii. formatDueDate formats it in UTC on purpose, so the
  date on screen matches the date saved in the database. estimatedCost
  arrives as text (PostgreSQL NUMERIC), so we turn it into a number before
  formatting it as US dollars.
*/

import Link from "next/link";
import type { DashboardTask } from "@/lib/types";

interface TaskListProps {
  tasks: DashboardTask[];
  today: string;
  label: string;
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// "150" becomes " · Est. $150.00 USD". No cost saved = nothing shown.
function formatCost(value: string | null) {
  if (value === null || value === "") return "";
  const amount = Number(value);
  return Number.isFinite(amount) ? ` · Est. ${money.format(amount)} USD` : "";
}

// Turns "2026-12-01" into "Tue, Dec 1, 2026" without shifting the day
function formatDueDate(dueDate: string) {
  return new Date(`${dueDate}T00:00:00.000Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Picks the small label and its colors by comparing the due date to today
function getStatusBadge(dueDate: string, today: string) {
  if (dueDate < today) {
    return { text: "Overdue", className: "bg-red-50 text-red-800 border-red-200" };
  }

  if (dueDate === today) {
    return { text: "Due today", className: "bg-white text-gray-900 border-amber-500" };
  }

  return { text: "Upcoming", className: "bg-blue-50 text-blue-900 border-blue-200" };
}

export default function TaskList({ tasks, today, label }: TaskListProps) {
  return (
    <ul aria-label={label} className="divide-y divide-gray-300">
      {tasks.map((task) => {
        const badge = getStatusBadge(task.dueDate, today);

        return (
          <li key={task.id}>
            <Link
              href={`/properties/${task.propertyId}/tasks#task-${task.id}`}
              className="group -mx-3 flex flex-col gap-2 rounded-xl px-3 py-3 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-gray-900 group-hover:text-blue-900 group-hover:underline">
                  {task.title}
                </p>
                <p className="text-sm text-gray-700">
                  {task.propertyName}
                  {task.category ? ` · ${task.category}` : ""}
                  {formatCost(task.estimatedCost)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-gray-700">
                  {formatDueDate(task.dueDate)}
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-sm font-bold ${badge.className}`}
                >
                  {badge.text}
                </span>
                <span className="text-sm font-bold text-blue-800">
                  View<span aria-hidden="true"> &rarr;</span>
                  <span className="sr-only"> task details</span>
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
