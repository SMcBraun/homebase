
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Property {
  id: string;
  accountId: string;
  name: string;
  location: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type TaskStatus = "pending" | "completed";

export interface MaintenanceTask {
  id: string;
  propertyId: string;
  title: string;
  description: string | null;
  category: string | null;
  dueDate: string;
  estimatedCost: string | null;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}
export interface CompletionRecord {
  id: string;
  taskId: string | null;
  propertyId: string;
  taskTitle: string;
  completedAt: Date;
  notes: string | null;
  actualCost: string | null;
  createdAt: Date;
}

/*
  DashboardTask (issue #5)

  PLAIN ENGLISH: One maintenance task as the Dashboard shows it. It is a task
  plus the name of the property it belongs to, so the user can tell which
  house each task is for ("Replace air filter - Beach House").

  LOGIC: The data comes from the tasks table joined to the properties table.
  Only pending tasks are sent, so there is no status field here.
  dueDate is plain text in YYYY-MM-DD form (no time), same as MaintenanceTask.

  WHY WE NEED IT: The rubric asks for TypeScript types on API responses.
  The API route and the Dashboard page both use this one shape, so they
  always agree on what a task looks like.

  LEARNING GAP: estimatedCost is a string, not a number. PostgreSQL sends
  NUMERIC money values as text so no cents get lost to rounding.
*/
export interface DashboardTask {
  id: string;
  propertyId: string;
  propertyName: string;
  title: string;
  category: string | null;
  dueDate: string;
  estimatedCost: string | null;
}

/*
  DashboardTasksResponse (issue #5)

  PLAIN ENGLISH: What GET /api/dashboard sends back: the date it used as
  "today", the overdue list, and the upcoming list.

  LOGIC: overdue = due before today (oldest first).
         upcoming = due today or later (soonest first).

  WHY WE NEED IT: The Dashboard page knows exactly what to expect, and
  TypeScript warns us if the API and the page ever stop matching.

  LEARNING GAP: Sending "today" back lets us double-check which date the
  server used, which helps when testing the "due today is not overdue" rule.
*/
export interface DashboardTasksResponse {
  today: string;
  overdue: DashboardTask[];
  upcoming: DashboardTask[];
}
