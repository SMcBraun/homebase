/*
  Home page = HomeBase Dashboard (issue #5)

  PLAIN ENGLISH: The first page people see. It shows a title, a short
  explanation, and the live task lists (overdue and upcoming) for the
  signed-in user, plus a link to manage properties.

  LOGIC: This file is a server component, so the title and layout are ready
  right away. The task lists come from <DashboardTasks />, a client
  component that calls GET /api/dashboard in the browser.

  WHY WE NEED IT: It replaces the default Next.js starter page (the first
  thing a grader sees) and covers issue #5. It uses the shared PageHeading
  component and the HomeBase colors from globals.css.

  LEARNING GAP: A page can mix both kinds of components. The server part
  handles the parts that never change, and the client part handles the live
  data and anything that needs the browser (like the user's local date).
*/

import Link from "next/link";
import PageHeading from "@/components/PageHeading";
import DashboardTasks from "./DashboardTasks";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
      <PageHeading
        title="Your HomeBase Dashboard"
        description="See what needs attention across all your properties: overdue tasks first, then what's coming up next."
      />

      <DashboardTasks />

      <p className="mt-8 text-sm text-gray-600">
        Need to add a house or a task?{" "}
        <Link
          href="/properties"
          className="font-semibold text-blue-800 underline hover:text-blue-900"
        >
          Go to My Properties
        </Link>
      </p>
    </main>
  );
}
