/*
  Home page = HomeBase Dashboard (issue #5, color refresh)

  PLAIN ENGLISH: The first page people see. A big welcome banner with the
  HomeBase house picture and two large buttons, then the live task lists
  (overdue and upcoming) for the signed-in user.

  LOGIC: This file is a server component, so the banner is ready right away.
  The task lists come from <DashboardTasks />, a client component that calls
  GET /api/dashboard in the browser.

  WHY WE NEED IT: It replaces the default Next.js starter page and makes the
  app's purpose clear at first glance (Design & UX and Product Demo rows).

  LEARNING GAP: The banner text is white on navy (blue-950 to blue-800), which
  passes AAA contrast. The amber button uses dark gray-900 text, because white
  text on amber would fail contrast.
*/

import Link from "next/link";
import HouseIllustration from "@/components/HouseIllustration";
import DashboardTasks from "./DashboardTasks";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <section className="overflow-hidden rounded-3xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-10 text-white shadow-xl sm:px-10">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-amber-300">
              Home, sweet, organized home
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
              Your HomeBase Dashboard
            </h1>
            <p className="mt-4 text-lg text-blue-100">
              Keep every home in great shape. See overdue chores first, then
              what&apos;s coming up next, all in one place.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/properties"
                className="inline-flex min-h-14 items-center justify-center rounded-xl bg-amber-400 px-7 text-lg font-bold text-gray-900 shadow-lg transition hover:bg-amber-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                Go to My Properties
              </Link>
              <a
                href="#tasks"
                className="inline-flex min-h-14 items-center justify-center rounded-xl border-2 border-white px-7 text-lg font-bold text-white transition hover:bg-white hover:text-blue-900 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                See my tasks
              </a>
            </div>
          </div>
          <HouseIllustration className="mx-auto w-full max-w-md drop-shadow-xl" />
        </div>
      </section>

      <section id="tasks" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-bold text-blue-900">What needs attention</h2>
        <p className="mt-1 text-gray-700">
          Overdue tasks first, then what&apos;s coming up next.
        </p>
        <div className="mt-5">
          <DashboardTasks />
        </div>
      </section>
    </main>
  );
}
