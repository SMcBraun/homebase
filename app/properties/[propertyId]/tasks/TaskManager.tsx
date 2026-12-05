"use client";

/*
  TaskManager – the working part of the Maintenance Tasks page.

  PLAIN ENGLISH: Lets the signed-in user add maintenance tasks to a property,
  see them sorted by due date, edit them, mark them done (which adds a record
  to Completion History), put them back on the list, and delete them.

  LOGIC: Runs in the browser and calls Sam's tasks API:
    GET    /api/properties/[id]/tasks            list
    POST   /api/properties/[id]/tasks            add (status starts as pending)
    PATCH  /api/properties/[id]/tasks/[taskId]   edit, mark done, not done yet
    DELETE /api/properties/[id]/tasks/[taskId]   delete
  After every change it reloads the list, so the screen always matches the
  database.

  WHY WE NEED IT: Full CRUD for the second data model (tasks), the client side
  of the client -> route handler -> database cycle, plus loading, empty, and
  error states for the Design & UX row.

  LEARNING GAP: Marking a task done sends status "completed" together with the
  notes and actual cost in ONE request. The API only accepts completion details
  when status is "completed", and it writes the history record in the same
  database transaction, so the task and its history never get out of step.
*/

import { use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Card from "@/components/Card";
import EmptyState from "@/components/EmptyState";
import MoneyInput from "@/components/MoneyInput";
import { friendlyError } from "@/app/properties/friendlyError";

// The shape of one task as the API sends it back.
// estimatedCost can arrive as a string because PostgreSQL NUMERIC columns
// come back as text to keep money exact.
type MaintenanceTask = {
  id: string;
  propertyId: string;
  title: string;
  description: string | null;
  category: string | null;
  dueDate: string;
  estimatedCost: string | number | null;
  status: "pending" | "completed";
  createdAt: string;
  updatedAt: string;
};

type LoadStatus = "loading" | "ready" | "signed-out" | "not-found" | "error";
type Notice = { type: "success" | "error"; text: string };

// What the form boxes hold (everything is text while the user types)
type TaskFormValues = {
  title: string;
  category: string;
  dueDate: string;
  estimatedCost: string;
  description: string;
};

// What we send to the API (only the fields the API allows)
type TaskRequestBody = {
  title: string;
  category: string | null;
  dueDate: string;
  estimatedCost: number | null;
  description: string | null;
};

const CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Heating and cooling",
  "Roof and gutters",
  "Yard and garden",
  "Appliances",
  "Cleaning",
  "Safety",
  "Other",
];

const emptyForm: TaskFormValues = {
  title: "",
  category: "",
  dueDate: "",
  estimatedCost: "",
  description: "",
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

const inputClasses =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800";

const primaryButton = `inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-800 px-6 text-lg font-bold text-white shadow-md transition hover:bg-blue-900 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const amberButton = `inline-flex min-h-11 items-center justify-center rounded-xl bg-amber-400 px-4 font-bold text-gray-900 shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const outlineButton = `inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-blue-800 bg-white px-4 font-semibold text-blue-800 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const dangerButton = `inline-flex min-h-11 items-center justify-center rounded-xl bg-red-800 px-4 font-semibold text-white hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const cancelButton = `inline-flex min-h-11 items-center justify-center rounded-xl border border-gray-300 bg-white px-4 font-semibold text-gray-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

// Today's date from the user's own computer, as YYYY-MM-DD
function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Whole days from today until the due date (negative = overdue)
function daysUntil(dueDate: string, today: string) {
  const due = new Date(`${dueDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  return Math.round((due.getTime() - now.getTime()) / 86400000);
}

// "2026-12-10" becomes "Dec 10, 2026"
function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatCost(value: string | number | null) {
  if (value === null || value === "") return null;
  const amount = Number(value);
  return Number.isFinite(amount) ? `${money.format(amount)} USD` : null;
}

// Empty box = no cost. Anything else must be a number of 0 or more.
function parseCost(text: string): number | null | "invalid" {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const amount = Number(trimmed);
  if (Number.isFinite(amount) === false || amount < 0) return "invalid";
  return amount;
}

function taskToForm(task: MaintenanceTask): TaskFormValues {
  return {
    title: task.title,
    category: task.category ?? "",
    dueDate: task.dueDate,
    estimatedCost:
      task.estimatedCost === null ? "" : String(Number(task.estimatedCost)),
    description: task.description ?? "",
  };
}

// Checks the form and turns it into the body the API expects
function buildTaskBody(
  values: TaskFormValues
): { error: string } | { body: TaskRequestBody } {
  const title = values.title.trim();
  if (title === "") return { error: "Please enter a task name." };
  if (values.dueDate === "") return { error: "Please choose a due date." };

  const cost = parseCost(values.estimatedCost);
  if (cost === "invalid") {
    return { error: "Estimated cost must be a number of 0 or more." };
  }

  return {
    body: {
      title,
      category: values.category || null,
      dueDate: values.dueDate,
      estimatedCost: cost,
      description: values.description.trim() || null,
    },
  };
}

async function fetchTasks(
  propertyId: string
): Promise<MaintenanceTask[] | "signed-out" | "not-found" | "error"> {
  const response = await fetch(
    `/api/properties/${encodeURIComponent(propertyId)}/tasks`,
    { cache: "no-store" }
  );

  if (response.status === 401) return "signed-out";
  if (response.status === 404) return "not-found";
  if (response.ok === false) return "error";

  const data = (await response.json()) as { tasks: MaintenanceTask[] };
  return data.tasks;
}

// The form boxes, shared by the Add form and the Edit form
function TaskFields({
  idPrefix,
  values,
  onChange,
}: {
  idPrefix: string;
  values: TaskFormValues;
  onChange: (next: TaskFormValues) => void;
}) {
  function update(field: keyof TaskFormValues, value: string) {
    onChange({ ...values, [field]: value });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-title`} className="block font-medium text-gray-800">
          Task
        </label>
        <input
          id={`${idPrefix}-title`}
          type="text"
          value={values.title}
          onChange={(event) => update("title", event.target.value)}
          maxLength={200}
          autoComplete="off"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-category`} className="block font-medium text-gray-800">
          Category <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <select
          id={`${idPrefix}-category`}
          value={values.category}
          onChange={(event) => update("category", event.target.value)}
          className={inputClasses}
        >
          <option value="">Choose a category</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-due`} className="block font-medium text-gray-800">
          Due date
        </label>
        <input
          id={`${idPrefix}-due`}
          type="date"
          value={values.dueDate}
          onChange={(event) => update("dueDate", event.target.value)}
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-cost`} className="block font-medium text-gray-800">
          Estimated cost (USD) <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <MoneyInput
          id={`${idPrefix}-cost`}
          value={values.estimatedCost}
          onChange={(value) => update("estimatedCost", value)}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-details`} className="block font-medium text-gray-800">
          Details <span className="font-normal text-gray-600">(optional)</span>
        </label>
        <textarea
          id={`${idPrefix}-details`}
          value={values.description}
          onChange={(event) => update("description", event.target.value)}
          rows={3}
          className={inputClasses}
        />
      </div>
    </div>
  );
}

export default function TaskManager({
  params,
}: {
  params: Promise<{ propertyId: string }>;
}) {
  const { propertyId } = use(params);

  // The list and whether it has loaded
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [propertyName, setPropertyName] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  // Add form
  const [addForm, setAddForm] = useState<TaskFormValues>(emptyForm);
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // Edit, mark done, and delete panels (only one open at a time)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TaskFormValues>(emptyForm);
  const [editError, setEditError] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completeNotes, setCompleteNotes] = useState("");
  const [completeCost, setCompleteCost] = useState("");
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Load the tasks and the property name when the page opens
  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [result, propertyResponse] = await Promise.all([
          fetchTasks(propertyId),
          fetch(`/api/properties/${encodeURIComponent(propertyId)}`, {
            cache: "no-store",
          }),
        ]);

        if (ignore) return;

        if (typeof result === "string") {
          setStatus(result);
          return;
        }

        setTasks(result);
        setStatus("ready");

        if (propertyResponse.ok) {
          const data = (await propertyResponse.json()) as {
            property?: { name?: string };
          };
          if (ignore === false && data.property?.name) {
            setPropertyName(data.property.name);
          }
        }
      } catch {
        if (ignore === false) setStatus("error");
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [propertyId]);

  useEffect(() => {
    if (status === "ready" && window.location.hash) {
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  async function refreshTasks() {
    const result = await fetchTasks(propertyId);
    if (typeof result === "string") {
      if (result === "signed-out") setStatus("signed-out");
      return;
    }
    setTasks(result);
  }

  function closePanels() {
    setEditingId(null);
    setCompletingId(null);
    setConfirmingId(null);
    setEditError(null);
    setCompleteError(null);
  }

  function taskUrl(taskId: string) {
    return `/api/properties/${encodeURIComponent(propertyId)}/tasks/${encodeURIComponent(taskId)}`;
  }

  // Add a task (POST)
  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddError(null);
    setNotice(null);

    const result = buildTaskBody(addForm);
    if ("error" in result) {
      setAddError(result.error);
      return;
    }

    setAdding(true);

    try {
      const response = await fetch(
        `/api/properties/${encodeURIComponent(propertyId)}/tasks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(result.body),
        }
      );

      if (response.ok === false) {
        setAddError(
          await friendlyError(response, "We couldn't add that task. Please try again.")
        );
        return;
      }

      await refreshTasks();
      setAddForm(emptyForm);
      setNotice({
        type: "success",
        text: `"${result.body.title}" was added to your to-do list.`,
      });
      document
        .getElementById("todo")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setAddError(
        "We couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      setAdding(false);
    }
  }

  function startEdit(task: MaintenanceTask) {
    closePanels();
    setNotice(null);
    setEditingId(task.id);
    setEditForm(taskToForm(task));
  }

  // Save an edit (PATCH)
  async function handleSaveEdit(
    event: FormEvent<HTMLFormElement>,
    task: MaintenanceTask
  ) {
    event.preventDefault();
    setEditError(null);

    const result = buildTaskBody(editForm);
    if ("error" in result) {
      setEditError(result.error);
      return;
    }

    setBusyId(task.id);

    try {
      const response = await fetch(taskUrl(task.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.body),
      });

      if (response.ok === false) {
        setEditError(
          await friendlyError(response, "We couldn't save those changes. Please try again.")
        );
        return;
      }

      await refreshTasks();
      setEditingId(null);
      setNotice({ type: "success", text: `"${result.body.title}" was updated.` });
    } catch {
      setEditError(
        "We couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  function startComplete(task: MaintenanceTask) {
    closePanels();
    setNotice(null);
    setCompletingId(task.id);
    setCompleteNotes("");
    setCompleteCost("");
  }

  // Mark done (PATCH status "completed" + notes + actual cost)
  async function handleComplete(
    event: FormEvent<HTMLFormElement>,
    task: MaintenanceTask
  ) {
    event.preventDefault();
    setCompleteError(null);

    const cost = parseCost(completeCost);
    if (cost === "invalid") {
      setCompleteError("Actual cost must be a number of 0 or more.");
      return;
    }

    setBusyId(task.id);

    try {
      const response = await fetch(taskUrl(task.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
          completionNotes: completeNotes.trim() || null,
          actualCost: cost,
        }),
      });

      if (response.ok === false) {
        setCompleteError(
          await friendlyError(response, "We couldn't mark that task as done. Please try again.")
        );
        return;
      }

      await refreshTasks();
      setCompletingId(null);
      setNotice({
        type: "success",
        text: `"${task.title}" is done and was added to the completion history.`,
      });
    } catch {
      setCompleteError(
        "We couldn't reach the server. Please check your connection and try again."
      );
    } finally {
      setBusyId(null);
    }
  }

  // Put a finished task back on the to-do list (PATCH status "pending")
  async function handleReopen(task: MaintenanceTask) {
    closePanels();
    setNotice(null);
    setBusyId(task.id);

    try {
      const response = await fetch(taskUrl(task.id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "pending" }),
      });

      if (response.ok === false) {
        setNotice({
          type: "error",
          text: await friendlyError(response, "We couldn't update that task. Please try again."),
        });
        return;
      }

      await refreshTasks();
      setNotice({
        type: "success",
        text: `"${task.title}" is back on your to-do list.`,
      });
    } catch {
      setNotice({
        type: "error",
        text: "We couldn't reach the server. Please check your connection and try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  // Delete a task (DELETE)
  async function handleDelete(task: MaintenanceTask) {
    setBusyId(task.id);
    setNotice(null);

    try {
      const response = await fetch(taskUrl(task.id), { method: "DELETE" });

      if (response.ok === false) {
        setNotice({
          type: "error",
          text: await friendlyError(response, "We couldn't delete that task. Please try again."),
        });
        return;
      }

      await refreshTasks();
      setConfirmingId(null);
      setNotice({ type: "success", text: `"${task.title}" was deleted.` });
    } catch {
      setNotice({
        type: "error",
        text: "We couldn't reach the server. Please check your connection and try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  if (status === "signed-out") {
    return (
      <p className="mt-6 rounded-xl bg-white p-5 text-gray-800 shadow-sm">
        Please{" "}
        <Link href="/sign-in" className="font-semibold text-blue-800 underline hover:text-blue-900">
          sign in
        </Link>{" "}
        to see and manage your maintenance tasks.
      </p>
    );
  }

  if (status === "not-found") {
    return (
      <p role="alert" className="mt-6 rounded-xl bg-white p-5 text-gray-800 shadow-sm">
        We couldn&apos;t find that property.{" "}
        <Link href="/properties" className="font-semibold text-blue-800 underline hover:text-blue-900">
          Back to My Properties
        </Link>
      </p>
    );
  }

  if (status === "error") {
    return (
      <p role="alert" className="mt-6 rounded-xl bg-red-50 p-5 font-medium text-red-800">
        We could not load the tasks. Please refresh the page to try again.
      </p>
    );
  }

  if (status === "loading") {
    return (
      <p role="status" className="mt-6 text-gray-700">
        Loading tasks...
      </p>
    );
  }

  const today = getLocalToday();

  const pending = tasks
    .filter((task) => task.status === "pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const completed = tasks
    .filter((task) => task.status === "completed")
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  return (
    <div className="mt-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/properties"
          className={`rounded font-semibold text-blue-800 underline-offset-4 hover:underline ${focusRing}`}
        >
          &larr; Back to properties
        </Link>
        <Link href={`/properties/${propertyId}/history`} className={outlineButton}>
          View completion history
        </Link>
      </div>

      {propertyName && (
        <p className="rounded-2xl bg-linear-to-r from-blue-950 to-blue-800 px-5 py-4 text-lg text-blue-100 shadow-md">
          Tasks for <span className="font-bold text-white">{propertyName}</span>
        </p>
      )}

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={
            notice.type === "error"
              ? "rounded-lg border border-red-200 bg-red-50 p-3 font-medium text-red-800"
              : "rounded-lg border border-blue-200 bg-blue-50 p-3 font-medium text-blue-900"
          }
        >
          {notice.text}
        </p>
      )}

      <section
        id="add-task"
        aria-labelledby="add-task-heading"
        className="scroll-mt-24 rounded-2xl border-t-4 border-amber-500 bg-white p-5 shadow-md sm:p-6"
      >
        <h2 id="add-task-heading" className="text-2xl font-bold text-blue-900">
          Add a maintenance task
        </h2>

        <form onSubmit={handleAdd} noValidate className="mt-4 space-y-4">
          <TaskFields idPrefix="new-task" values={addForm} onChange={setAddForm} />

          {addError && (
            <p role="alert" className="font-medium text-red-800">
              {addError}
            </p>
          )}

          <button type="submit" disabled={adding} className={primaryButton}>
            {adding ? "Adding..." : "Add task"}
          </button>
        </form>
      </section>

      <section id="todo" aria-labelledby="todo-heading" className="scroll-mt-28">
        <h2 id="todo-heading" className="text-2xl font-bold text-blue-900">
          To do ({pending.length})
        </h2>

        {pending.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No open tasks"
              message="Add a maintenance task above, and it will show up here with its due date."
              actionHref="#add-task"
              actionLabel="Add a task"
            />
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {pending.map((task) => {
              const days = daysUntil(task.dueDate, today);
              const isOverdue = days < 0;
              const isDueSoon = days >= 0 && days <= 7;
              const cost = formatCost(task.estimatedCost);
              const busy = busyId === task.id;

              return (
                <li
                  key={task.id}
                  id={`task-${task.id}`}
                  className={`scroll-mt-28 rounded-2xl border-l-8 bg-white p-5 shadow-md target:ring-4 target:ring-amber-400 ${
                    isOverdue
                      ? "border-red-800"
                      : isDueSoon
                        ? "border-amber-500"
                        : "border-blue-800"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-xl font-bold text-gray-900">{task.title}</h3>
                    <div className="flex flex-wrap gap-2">
                      {isOverdue && (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-bold text-red-800">
                          Overdue
                        </span>
                      )}
                      {isDueSoon && (
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-gray-900">
                          Due soon
                        </span>
                      )}
                      {task.category && (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900">
                          {task.category}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-1 text-gray-700">
                    Due {formatDate(task.dueDate)}
                    {cost ? ` · Estimated ${cost}` : ""}
                  </p>

                  {task.description && (
                    <p className="mt-2 whitespace-pre-line text-gray-700">
                      {task.description}
                    </p>
                  )}

                  {editingId === task.id ? (
                    <form
                      onSubmit={(event) => handleSaveEdit(event, task)}
                      noValidate
                      className="mt-4 space-y-4 rounded-xl bg-blue-50 p-4"
                    >
                      <TaskFields
                        idPrefix={`edit-${task.id}`}
                        values={editForm}
                        onChange={setEditForm}
                      />
                      {editError && (
                        <p role="alert" className="font-medium text-red-800">
                          {editError}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={busy} className={primaryButton}>
                          {busy ? "Saving..." : "Save changes"}
                        </button>
                        <button
                          type="button"
                          onClick={closePanels}
                          disabled={busy}
                          className={cancelButton}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : completingId === task.id ? (
                    <form
                      onSubmit={(event) => handleComplete(event, task)}
                      noValidate
                      className="mt-4 space-y-4 rounded-xl bg-amber-50 p-4"
                    >
                      <p className="font-semibold text-gray-900">
                        Mark &quot;{task.title}&quot; as done
                      </p>
                      <div>
                        <label
                          htmlFor={`complete-notes-${task.id}`}
                          className="block font-medium text-gray-800"
                        >
                          What was done? <span className="font-normal text-gray-600">(optional)</span>
                        </label>
                        <textarea
                          id={`complete-notes-${task.id}`}
                          value={completeNotes}
                          onChange={(event) => setCompleteNotes(event.target.value)}
                          rows={2}
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`complete-cost-${task.id}`}
                          className="block font-medium text-gray-800"
                        >
                          Actual cost (USD) <span className="font-normal text-gray-600">(optional)</span>
                        </label>
                        <MoneyInput
                          id={`complete-cost-${task.id}`}
                          value={completeCost}
                          onChange={setCompleteCost}
                        />
                      </div>
                      {completeError && (
                        <p role="alert" className="font-medium text-red-800">
                          {completeError}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={busy} className={amberButton}>
                          {busy ? "Saving..." : "Mark as done"}
                        </button>
                        <button
                          type="button"
                          onClick={closePanels}
                          disabled={busy}
                          className={cancelButton}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : confirmingId === task.id ? (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                      <p id={`delete-task-warning-${task.id}`} className="text-sm text-red-800">
                        <strong>Delete &quot;{task.title}&quot;?</strong> It will be
                        removed from your to-do list. This can&apos;t be undone.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(task)}
                          disabled={busy}
                          aria-describedby={`delete-task-warning-${task.id}`}
                          className={dangerButton}
                        >
                          {busy ? "Deleting..." : "Yes, delete"}
                        </button>
                        <button
                          type="button"
                          onClick={closePanels}
                          disabled={busy}
                          className={cancelButton}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => startComplete(task)}
                        aria-label={`Mark ${task.title} as done`}
                        className={amberButton}
                      >
                        Mark as done
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        aria-label={`Edit ${task.title}`}
                        className={outlineButton}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          closePanels();
                          setNotice(null);
                          setConfirmingId(task.id);
                        }}
                        aria-label={`Delete ${task.title}`}
                        className={cancelButton}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Card title={`Completed (${completed.length})`}>
        {completed.length === 0 ? (
          <p className="text-gray-700">Tasks you mark as done will show here.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {completed.map((task) => {
              const busy = busyId === task.id;

              return (
                <li
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-700">
                      Was due {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-bold text-green-900">
                      Done
                    </span>
                    {confirmingId === task.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDelete(task)}
                          disabled={busy}
                          aria-label={`Confirm delete ${task.title}`}
                          className={dangerButton}
                        >
                          {busy ? "Deleting..." : "Yes, delete"}
                        </button>
                        <button
                          type="button"
                          onClick={closePanels}
                          disabled={busy}
                          className={cancelButton}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReopen(task)}
                          disabled={busy}
                          aria-label={`Put ${task.title} back on the to-do list`}
                          className={outlineButton}
                        >
                          {busy ? "Saving..." : "Not done yet"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            closePanels();
                            setNotice(null);
                            setConfirmingId(task.id);
                          }}
                          aria-label={`Delete ${task.title}`}
                          className={cancelButton}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
