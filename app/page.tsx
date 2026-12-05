/*
  Home page = HomeBase Dashboard (issue #5, color refresh)

  PLAIN ENGLISH: The first page people see. A big welcome banner with the
  HomeBase house picture and one large button, then the live task lists
  (overdue and upcoming) for the signed-in user. Each task in the lists is
  clickable and opens its full details.

  LOGIC: This file is a server component, so the banner is ready right away.
  The task lists come from <DashboardTasks />, a client component that calls
  GET /api/dashboard in the browser.

  WHY WE NEED IT: It replaces the default Next.js starter page and makes the
  app's purpose clear at first glance (Design & UX and Product Demo rows).

  LEARNING GAP: A button should take the user somewhere new. The old "See my
  tasks" button only scrolled to a list that was already on screen, so it was
  removed after user testing. The banner text is white on navy, which passes
  AAA contrast, and the amber button uses dark gray-900 text.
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
            <div className="mt-8">
              <Link
                href="/properties"
                className="inline-flex min-h-14 items-center justify-center rounded-xl bg-amber-400 px-7 text-lg font-bold text-gray-900 shadow-lg transition hover:bg-amber-300 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
              >
                Go to My Properties
              </Link>
            </div>
          </div>
          <HouseIllustration className="mx-auto w-full max-w-md drop-shadow-xl" />
        </div>
      </section>

      <section id="tasks" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-bold text-blue-900">What needs attention</h2>
        <p className="mt-1 text-gray-700">
          Overdue tasks first, then what&apos;s coming up next. Click a task to
          see its details.
        </p>
        <div className="mt-5">
          <DashboardTasks />
        </div>
      </section>
    </main>
  );
}
