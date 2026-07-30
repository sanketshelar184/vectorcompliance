"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardPlus,
  User,
  X,
} from "lucide-react";

interface TaskData {
  title: string;
  description: string;
  priority: string;
  assignee: string;
  due_date: string;
  status: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (task: TaskData) => void | Promise<void>;
}

const initialTask: TaskData = {
  title: "",
  description: "",
  priority: "MEDIUM",
  assignee: "",
  due_date: "",
  status: "TODO",
};

export default function CreateTaskModal({
  open,
  onClose,
  onCreate,
}: Props) {
  const [task, setTask] =
    useState<TaskData>(initialTask);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, onClose]);

  if (!open) return null;

  function updateField(
    key: keyof TaskData,
    value: string
  ) {
    setTask((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  async function submit() {
    if (!task.title.trim()) {
      setError("Task title is required.");
      return;
    }

    setSubmitting(true);

    try {
      await onCreate({
        ...task,
        title: task.title.trim(),
        description: task.description.trim(),
        assignee: task.assignee.trim(),
      });

      setTask(initialTask);
      onClose();
    } catch (error) {
      console.error(
        "Failed to create task:",
        error
      );

      setError(
        "Unable to create the task."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) return;

    setTask(initialTask);
    setError("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <ClipboardPlus size={23} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Create Task
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add a new compliance activity.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <Field label="Task title" required>
            <input
              autoFocus
              value={task.title}
              onChange={(event) =>
                updateField(
                  "title",
                  event.target.value
                )
              }
              placeholder="Example: Review access control policy"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={4}
              value={task.description}
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value
                )
              }
              placeholder="Describe the compliance work required..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Priority">
              <select
                value={task.priority}
                onChange={(event) =>
                  updateField(
                    "priority",
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="HIGH">
                  High
                </option>

                <option value="MEDIUM">
                  Medium
                </option>

                <option value="LOW">
                  Low
                </option>
              </select>
            </Field>

            <Field label="Status">
              <select
                value={task.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="TODO">
                  To do
                </option>

                <option value="IN_PROGRESS">
                  In progress
                </option>

                <option value="COMPLETED">
                  Completed
                </option>
              </select>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Assignee">
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={task.assignee}
                  onChange={(event) =>
                    updateField(
                      "assignee",
                      event.target.value
                    )
                  }
                  placeholder="Assignee name"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </Field>

            <Field label="Due date">
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  value={task.due_date}
                  onChange={(event) =>
                    updateField(
                      "due_date",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </Field>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 p-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={submit}
            disabled={
              submitting ||
              !task.title.trim()
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ClipboardPlus size={17} />

            {submitting
              ? "Creating..."
              : "Create Task"}
          </button>
        </div>
      </div>
    </div>
    
  );
  function Field({
    label,
    required = false,
    children,
  }: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
  }) {
    return (
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          {label}
  
          {required && (
            <span className="ml-1 text-red-500">
              *
            </span>
          )}
        </label>
  
        {children}
      </div>
    );
  }
}
