/*
  Dashboard API (issue #5)
  GET /api/dashboard?today=YYYY-MM-DD

  PLAIN ENGLISH: Sends the signed-in user's unfinished maintenance tasks from
  ALL of their properties, split into two lists: overdue and upcoming.

  LOGIC:
    1. Ask getCurrentUserId() who is signed in. Nobody? Send 401.
    2. Read "today" from the web address. It comes from the user's browser,
       so it is the user's real local date. Bad or missing? Send 400.
    3. Get pending tasks, joined to properties, where the property belongs
       to this user. Sorted by due date, soonest first.
    4. Split: due before today = overdue; due today or later = upcoming.

  WHY WE NEED IT: This is the "client -> server -> database" cycle the rubric's
  Architecture row asks for. The Dashboard page (a client component) calls
  this route, and this route reads the database.

  LEARNING GAP: The database runs on UTC time. At 5 PM in Hawaii it is already
  tomorrow in UTC, so using the database's "today" would wrongly mark tasks due
  today as overdue in the evening. Using the browser's date avoids that.
*/

import { connection } from "next/server";
import pool from "@/lib/db";
import { getCurrentUserId } from "@/lib/get-current-user";
import type { DashboardTask, DashboardTasksResponse } from "@/lib/types";

/*
  PLAIN ENGLISH: Checks that the date text is a real calendar date like
  2026-12-01 (not "abc" and not 2026-02-31).
  LOGIC: Same check Samuel's tasks route uses for due dates, so both routes
  agree on what a valid date is.
  LEARNING GAP: A date can look right (2026-02-31) but not exist. Turning it
  into a real Date and back catches that.
*/
function isValidDateText(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

export async function GET(request: Request) {
  /*
    PLAIN ENGLISH: Tells Next.js "this route needs a real visitor, so never
    run it ahead of time during the build."
    LOGIC: This project has Cache Components turned on, which tries to run
    simple routes early and save the answer. A dashboard is different for
    every user, so it must run fresh on every request.
    LEARNING GAP: This line goes BEFORE the try/catch. Inside the try, the
    catch would grab Next.js's own "stop the early run" message and log it
    as a fake error (that is what the first build showed).
  */
  await connection();

  try {
    // Step 1: who is signed in? (works the same after the Auth.js switch)
    const userId = await getCurrentUserId();

    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Step 2: read and check "today" from the web address
    const { searchParams } = new URL(request.url);
    const today = searchParams.get("today") ?? "";

    if (!isValidDateText(today)) {
      return Response.json(
        { error: "A valid today date is required (YYYY-MM-DD)" },
        { status: 400 }
      );
    }

    /*
      Step 3: only this user's pending tasks.
      PLAIN ENGLISH: "JOIN properties" lets us check who owns each task's
      house, and also grab the house name to show on the Dashboard.
      LEARNING GAP: Completed tasks are left out with status = 'pending'.
      Removed tasks are already gone from the table, so they never show.
    */
    const result = await pool.query(
      `SELECT
        t.id,
        t.property_id AS "propertyId",
        p.name AS "propertyName",
        t.title,
        t.category,
        TO_CHAR(t.due_date, 'YYYY-MM-DD') AS "dueDate",
        t.estimated_cost AS "estimatedCost"
      FROM tasks t
      JOIN properties p ON p.id = t.property_id
      WHERE p.account_id = $1
        AND t.status = 'pending'
      ORDER BY t.due_date ASC, t.title ASC`,
      [userId]
    );

    const tasks = result.rows as DashboardTask[];

    /*
      Step 4: split into overdue and upcoming.
      PLAIN ENGLISH: Dates written as YYYY-MM-DD sort like words in a
      dictionary, so "2026-11-30" < "2026-12-01" works as a date check.
      LEARNING GAP: A task due today is NOT less than today, so it lands in
      upcoming. That is the "due today is not overdue" rule from issue #5.
    */
    const overdue = tasks.filter((task) => task.dueDate < today);
    const upcoming = tasks.filter((task) => task.dueDate >= today);

    const body: DashboardTasksResponse = { today, overdue, upcoming };

    return Response.json(body);
  } catch (error) {
    console.error("Failed to fetch dashboard tasks:", error);

    return Response.json(
      { error: "Failed to fetch dashboard tasks" },
      { status: 500 }
    );
  }
}
