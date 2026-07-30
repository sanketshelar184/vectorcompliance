"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardPlus,
  FileText,
  X,
} from "lucide-react";

interface AuditData {
  title: string;
  description: string;
  audit_type: string;
  scheduled_date: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (
    audit: AuditData
  ) => void | Promise<void>;
}

const initialAudit: AuditData = {
  title: "",
  description: "",
  audit_type: "INTERNAL",
  scheduled_date: "",
};

export default function CreateAuditModal({
  open,
  onClose,
  onCreate,
}: Props) {
  const [audit, setAudit] =
    useState<AuditData>(initialAudit);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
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
  }, [open, submitting]);

  if (!open) return null;

  function updateField(
    key: keyof AuditData,
    value: string
  ) {
    setAudit((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  async function submit() {
    if (!audit.title.trim()) {
      setError("Audit title is required.");
      return;
    }

    if (!audit.scheduled_date) {
      setError("Scheduled date is required.");
      return;
    }

    setSubmitting(true);

    try {
      await onCreate({
        ...audit,
        title: audit.title.trim(),
        description: audit.description.trim(),
      });

      setAudit(initialAudit);
      onClose();
    } catch (error) {
      console.error(
        "Failed to schedule audit:",
        error
      );

      setError(
        "Unable to schedule the audit."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) return;

    setAudit(initialAudit);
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
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <ClipboardPlus size={23} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Schedule Audit
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Create a new compliance audit.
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
          <Field label="Audit title" required>
            <input
              autoFocus
              value={audit.title}
              onChange={(event) =>
                updateField(
                  "title",
                  event.target.value
                )
              }
              placeholder="Example: Annual ISO 27001 Audit"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </Field>

          <Field label="Description">
            <div className="relative">
              <FileText
                size={18}
                className="absolute left-4 top-4 text-slate-400"
              />

              <textarea
                rows={4}
                value={audit.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                placeholder="Describe the audit scope and objectives..."
                className="w-full resize-none rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />
            </div>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Audit type">
              <select
                value={audit.audit_type}
                onChange={(event) =>
                  updateField(
                    "audit_type",
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              >
                <option value="INTERNAL">
                  Internal Audit
                </option>

                <option value="EXTERNAL">
                  External Audit
                </option>

                <option value="REGULATORY">
                  Regulatory Audit
                </option>
              </select>
            </Field>

            <Field label="Scheduled date" required>
              <div className="relative">
                <CalendarDays
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  value={audit.scheduled_date}
                  onChange={(event) =>
                    updateField(
                      "scheduled_date",
                      event.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-slate-700 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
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
              !audit.title.trim() ||
              !audit.scheduled_date
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ClipboardPlus size={17} />

            {submitting
              ? "Scheduling..."
              : "Schedule Audit"}
          </button>
        </div>
      </div>
    </div>
  );
}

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