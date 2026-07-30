"use client";

import { useEffect, useState } from "react";

interface Finding {
  id: number;
  title: string;
  description?: string;
  severity: string;
  recommendation?: string;
}

interface Props {
  open: boolean;
  finding: Finding | null;
  onClose: () => void;
  onSave: (
    id: number,
    data: {
      title: string;
      description: string;
      severity: string;
      recommendation: string;
    }
  ) => void;
}

export default function EditFindingModal({
  open,
  finding,
  onClose,
  onSave,
}: Props) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    severity: "MEDIUM",
    recommendation: "",
  });

  useEffect(() => {
    if (finding) {
      setForm({
        title: finding.title,
        description: finding.description ?? "",
        severity: finding.severity,
        recommendation: finding.recommendation ?? "",
      });
    }
  }, [finding]);

  if (!open || !finding) return null;

  function submit() {
    if (!finding) return;
  
    onSave(finding.id, form);
    onClose();
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">

        <h2 className="text-2xl font-bold">
          Edit Finding
        </h2>

        <div className="mt-6 space-y-4">

          <input
            className="w-full rounded-xl border p-3"
            value={form.title}
            placeholder="Finding title"
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
              })
            }
          />

          <textarea
            rows={4}
            className="w-full rounded-xl border p-3"
            value={form.description}
            placeholder="Description"
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />

          <select
            className="w-full rounded-xl border p-3"
            value={form.severity}
            onChange={(e) =>
              setForm({
                ...form,
                severity: e.target.value,
              })
            }
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>

          <textarea
            rows={3}
            className="w-full rounded-xl border p-3"
            value={form.recommendation}
            placeholder="Recommendation"
            onChange={(e) =>
              setForm({
                ...form,
                recommendation: e.target.value,
              })
            }
          />

        </div>

        <div className="mt-8 flex justify-end gap-3">

          <button
            onClick={onClose}
            className="rounded-xl border px-5 py-2"
          >
            Cancel
          </button>

          <button
            onClick={submit}
            className="rounded-xl bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Save Changes
          </button>

        </div>

      </div>
    </div>
  );
}