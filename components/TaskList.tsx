/*
  TaskList (shared component, issue #5)

  PLAIN ENGLISH: Shows a list of maintenance tasks. Each row has the task
  name, which property it is for, the due date, and a small label
  (Overdue, Due today, or Upcoming).

  LOGIC: The page passes in the tasks (typed as DashboardTask from
  lib/types.ts) and today's date. Each task's date is compared to today
  to pick the label and its color:
    Overdue ..... red    (red-700 text on red-50)
    Due today ... amber  (amber-500 border, dark text)
    Upcoming .... blue   (blue-800 text on blue-50)

  WHY WE NEED IT: The Dashboard shows two lists (overdue and upcoming) with
  the same layout, so one component is written once and used twice.

  LEARNING GAP: new Date("2026-12-01") is read as midnight UTC, which shows
  as Nov 30 in Hawaii. formatDueDate formats it in UTC on purpose, so the
  date on screen matches the date saved in the database.
*/

import type { DashboardTask } from "@/lib/types";

interface TaskListProps {
  tasks: DashboardTask[];
  today: string;
  label: string;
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
    return { text: "Overdue", className: "bg-red-50 text-red-700 border-red-200" };
  }

  if (dueDate === today) {
    return { text: "Due today", className: "bg-white text-gray-800 border-amber-500" };
  }

  return { text: "Upcoming", className: "bg-blue-50 text-blue-800 border-blue-200" };
}

export default function TaskList({ tasks, today, label }: TaskListProps) {
  return (
    <ul aria-label={label} className="divide-y divide-gray-300">
      {tasks.map((task) => {
        const badge = getStatusBadge(task.dueDate, today);

        return (
          <li
            key={task.id}
            className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-gray-800">{task.title}</p>
              <p className="text-sm text-gray-600">
                {task.propertyName}
                {task.category ? ` · ${task.category}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">
                {formatDueDate(task.dueDate)}
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
              >
                {badge.text}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
