import type { Metadata } from "next";
import { Suspense } from "react";
import CompletionHistoryManager from "./CompletionHistoryManager";

export const metadata: Metadata = {
  title: "Completion History",
  description: "View and manage completed maintenance tasks for a property.",
};

export default function CompletionHistoryPage({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  return (
    <main className="flex-1 bg-gray-100 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <h1 className="text-2xl font-bold text-blue-800 sm:text-3xl">
          Completion History
        </h1>
        <p className="mt-1 text-gray-700">
          Review and manage completed maintenance tasks for this property.
        </p>

        <Suspense
          fallback={
            <p role="status" className="mt-6 text-gray-700">
              Loading completion history...
            </p>
          }
        >
          <CompletionHistoryManager params={params} />
        </Suspense>
      </div>
    </main>
  );
}
