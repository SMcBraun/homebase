"use client";

import Link from "next/link";
import { use, useEffect, useState, type FormEvent } from "react";
import { friendlyError } from "../../friendlyError";

interface CompletionRecord {
  id: string;
  taskId: string | null;
  propertyId: string;
  taskTitle: string;
  completedAt: string;
  notes: string | null;
  actualCost: string | number | null;
  createdAt: string;
}

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value));
}

type LoadStatus =
  | "loading"
  | "ready"
  | "signed-out"
  | "not-found"
  | "error";

export default function CompletionHistoryManager({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = use(params);

  const [records, setRecords] = useState<CompletionRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [completedAt, setCompletedAt] = useState("");
  const [notes, setNotes] = useState("");
  const [actualCost, setActualCost] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setStatus("loading");
      setError("");

      try {
        const response = await fetch(
          `/api/properties/${encodeURIComponent(propertyId)}/history`,
          { cache: "no-store" }
        );

        if (cancelled) return;

        if (response.status === 401) {
          setStatus("signed-out");
          return;
        }

        if (response.status === 404) {
          setStatus("not-found");
          return;
        }

        if (!response.ok) {
          setError(
            await friendlyError(
              response,
              "Unable to load completion history. Please try again."
            )
          );
          setStatus("error");
          return;
        }

        const data: { history: CompletionRecord[] } =
          await response.json();

        if (!cancelled) {
          setRecords(data.history);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setError("Something went wrong while loading completion history.");
          setStatus("error");
        }
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [propertyId, retryCount]);

  function startEditing(record: CompletionRecord) {
    setEditingId(record.id);
    setCompletedAt(record.completedAt.slice(0, 10));
    setNotes(record.notes ?? "");
    setActualCost(
      record.actualCost === null ? "" : String(record.actualCost)
    );
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
    setCompletedAt("");
    setNotes("");
    setActualCost("");
    setError("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingId) return;

    if (actualCost.trim() !== "") {
      const cost = Number(actualCost);

      if (!Number.isFinite(cost) || cost < 0) {
        setError("Enter a valid non-negative actual cost.");
        return;
      }
    }

    setSavingId(editingId);
    setError("");

    try {
      const response = await fetch(
        `/api/properties/${encodeURIComponent(propertyId)}/history/${encodeURIComponent(editingId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            completedAt,
            notes: notes.trim() || null,
            actualCost: actualCost.trim() === "" ? null : Number(actualCost),
          }),
        }
      );

      if (!response.ok) {
        setError(
          await friendlyError(
            response,
            "Unable to update this completion record."
          )
        );
        return;
      }

      const data: { record: CompletionRecord } = await response.json();

      setRecords((current) =>
        current
          .map((record) =>
            record.id === editingId ? data.record : record
          )
          .sort(
            (a, b) =>
              new Date(b.completedAt).getTime() -
              new Date(a.completedAt).getTime()
          )
      );

      cancelEditing();
    } catch {
      setError("Something went wrong while updating this record.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(recordId: string) {
    setDeletingId(recordId);
    setError("");
    setError("");

    try {
      const response = await fetch(
        `/api/properties/${encodeURIComponent(propertyId)}/history/${encodeURIComponent(recordId)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        setError(
          await friendlyError(
            response,
            "Unable to delete this completion record."
          )
        );
        return;
      }

      setRecords((current) =>
        current.filter((record) => record.id !== recordId)
      );
      setConfirmingDeleteId(null);

      if (editingId === recordId) {
        cancelEditing();
      }
    } catch {
      setError("Something went wrong while deleting this record.");
    } finally {
      setDeletingId(null);
    }
  }

  if (status === "loading") {
    return (
      <p role="status" className="mt-6 text-gray-700">
        Loading completion history...
      </p>
    );
  }

  if (status === "signed-out") {
    return (
      <div className="mt-6 rounded-lg bg-white p-6 shadow-sm">
        <p className="text-gray-700">
          Your sign-in has ended. Please sign in again to view this history.
        </p>
        <Link
          href="/sign-in"
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-blue-800 px-5 font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (status === "not-found") {
    return (
      <div className="mt-6 rounded-lg bg-white p-6 shadow-sm">
        <p className="text-gray-700">
          This property could not be found.
        </p>
        <Link
          href="/properties"
          className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-blue-800 px-4 font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          Back to properties
        </Link>
      </div>
    );
  }

  return (
    <section className="mt-6">
      <Link
        href="/properties"
        className="inline-flex min-h-11 items-center font-medium text-blue-800 hover:text-blue-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
      >
        &larr; Back to properties
      </Link>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800"
        >
          {error}
        </p>
      )}

      {status === "error" ? (
        <div className="mt-4 rounded-lg bg-white p-6 shadow-sm">
          <p className="text-gray-700">Please try again.</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-4 min-h-11 rounded-lg bg-blue-800 px-5 font-semibold text-white hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          >
            Try again
          </button>
        </div>
      ) : records.length === 0 ? (
        <div className="mt-4 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            No completed tasks yet
          </h2>
          <p className="mt-2 text-gray-600">
            When you complete maintenance tasks for this property, their
            records will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {records.map((record) => (
            <article
              key={record.id}
              className="rounded-lg bg-white p-5 shadow-sm"
            >
              {editingId === record.id ? (
                <form onSubmit={handleSave} className="space-y-4">
                  <h2 className="text-lg font-semibold text-blue-800">
                    Edit completion record
                  </h2>

                  <div>
                    <label
                      htmlFor={`date-${record.id}`}
                      className="block text-sm font-medium text-gray-700"
                    >
                      Completion date
                    </label>
                    <input
                      id={`date-${record.id}`}
                      type="date"
                      required
                      value={completedAt}
                      onChange={(event) =>
                        setCompletedAt(event.target.value)
                      }
                      className="mt-1 block min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`notes-${record.id}`}
                      className="block text-sm font-medium text-gray-700"
                    >
                      Notes
                    </label>
                    <textarea
                      id={`notes-${record.id}`}
                      rows={3}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`cost-${record.id}`}
                      className="block text-sm font-medium text-gray-700"
                    >
                      Actual cost (USD)
                    </label>
                    <input
                      id={`cost-${record.id}`}
                      type="number"
                      min="0"
                      step="any"
                      value={actualCost}
                      onChange={(event) =>
                        setActualCost(event.target.value)
                      }
                      placeholder="Leave blank if not recorded"
                      className="mt-1 block min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={savingId === record.id}
                      className="min-h-11 rounded-lg bg-blue-800 px-5 font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                    >
                      {savingId === record.id ? "Saving..." : "Save changes"}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={savingId === record.id}
                      className="min-h-11 rounded-lg border border-gray-300 bg-white px-4 font-semibold text-gray-800 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {record.taskTitle}
                      </h2>
                      <p className="mt-1 text-sm text-gray-600">
                        Completed{" "}
                        {new Date(record.completedAt).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    {record.actualCost !== null && (
                      <p className="font-semibold text-gray-900">
                        Actual cost: {formatCurrency(record.actualCost)} USD
                      </p>
                    )}
                  </div>

                  {record.notes && (
                    <div className="mt-3">
                      <h3 className="text-sm font-medium text-gray-700">
                        Notes
                      </h3>
                      <p className="mt-1 whitespace-pre-wrap text-gray-600">
                        {record.notes}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => startEditing(record)}
                      className="min-h-11 rounded-lg border border-blue-800 bg-white px-4 font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteId(record.id)}
                      disabled={deletingId === record.id}
                      className="min-h-11 rounded-lg bg-red-800 px-4 font-semibold text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
                    >
                      Delete
                    </button>
                  </div>

                  {confirmingDeleteId === record.id && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                      <p className="text-sm text-red-800">
                        Are you sure you want to delete this completion record? This cannot be undone.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(record.id)}
                          disabled={deletingId === record.id}
                          className="min-h-11 rounded-lg bg-red-800 px-4 font-semibold text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingId === record.id ? "Deleting..." : "Delete record"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteId(null)}
                          disabled={deletingId === record.id}
                          className="min-h-11 rounded-lg border border-gray-300 bg-white px-4 font-semibold text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
