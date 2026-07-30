"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  FileText,
  Pencil,
  Save,
  X,
} from "lucide-react";

interface Audit {
  id: number;
  title: string;
  description?: string;
  audit_type: string;
  scheduled_date?: string;
}

interface AuditForm {
  title: string;
  description: string;
  audit_type: string;
  scheduled_date: string;
}

interface Props {
  open: boolean;
  audit: Audit | null;
  onClose: () => void;
  onSave: (
    id: number,
    data: AuditForm
  ) => void | Promise<void>;
}

const emptyForm: AuditForm = {
  title: "",
  description: "",
  audit_type: "INTERNAL",
  scheduled_date: "",
};

export default function EditAuditModal({
  open,
  audit,
  onClose,
  onSave,
}: Props) {
  const [form, setForm] =
    useState<AuditForm>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!audit) return;

    setForm({
      title: audit.title,
      description: audit.description ?? "",
      audit_type:
        audit.audit_type?.toUpperCase() ??
        "INTERNAL",
      scheduled_date: audit.scheduled_date
        ? audit.scheduled_date.slice(0, 10)
        : "",
    });

    setError("");
  }, [audit]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(
      event: KeyboardEvent
    ) {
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
  }, [open, saving]);

  if (!open || !audit) return null;

  function updateField(
    key: keyof AuditForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  async function submit() {
    if (!audit) return;
  
    if (!form.title.trim()) {
      setError("Audit title is required.");
      return;
    }

    if (!form.scheduled_date) {
      setError("Scheduled date is required.");
      return;
    }

    setSaving(true);

    try {
      await onSave(audit.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        audit_type: form.audit_type,
        scheduled_date: form.scheduled_date,
      });

      onClose();
    } catch (error) {
      console.error(
        "Failed to update audit:",
        error
      );

      setError(
        "Unable to save audit changes."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    if (saving) return;

    setError("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          handleClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
              <Pencil size={23} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Edit Audit
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Update audit details and schedule.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <Field label="Audit title" required>
            <input
              autoFocus
              value={form.title}
              onChange={(event) =>
                updateField(
                  "title",
                  event.target.value
                )
              }
              placeholder="Audit title"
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
                value={form.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                placeholder="Audit scope and objectives"
                className="w-full resize-none rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
              />
            </div>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Audit type">
              <select
                value={form.audit_type}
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
                  value={form.scheduled_date}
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
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={submit}
            disabled={
              saving ||
              !form.title.trim() ||
              !form.scheduled_date
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />

            {saving
              ? "Saving..."
              : "Save Changes"}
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