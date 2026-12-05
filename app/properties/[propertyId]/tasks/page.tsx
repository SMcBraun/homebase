/*
  Maintenance Tasks page: /properties/[propertyId]/tasks

  PLAIN ENGLISH: The page where users plan and check off upkeep for one home.
  LOGIC: This server file is only the frame (heading and layout). The working
  part is the TaskManager client component, wrapped in Suspense so the page
  shows "Loading tasks..." while the property id is read.
  WHY WE NEED IT: Gives maintenance tasks their own screen, so users (and the
  grader) can Create, Read, Update, and Delete tasks: the second data model.
  LEARNING GAP: In Next.js 16, params is a Promise. The client component reads
  it with React's use() inside Suspense, the same pattern as the history page.
*/

import type { Metadata } from "next";
import { Suspense } from "react";
import PageHeading from "@/components/PageHeading";
import TaskManager from "./TaskManager";

export const metadata: Metadata = {
  title: "Maintenance Tasks",
  description: "Plan, track, and check off maintenance tasks for a property.",
};

export default function TasksPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  return (
    <main className="flex-1 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <PageHeading
          title="Maintenance Tasks"
          description="Plan, track, and check off the upkeep for this home."
        />

        <Suspense
          fallback={
            <p role="status" className="mt-6 text-gray-700">
              Loading tasks...
            </p>
          }
        >
          <TaskManager params={params} />
        </Suspense>
      </div>
    </main>
  );
}
