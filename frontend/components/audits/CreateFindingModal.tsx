"use client";

import { useState } from "react";

interface FindingData {
  title: string;
  description: string;
  severity: string;
  recommendation: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (finding: FindingData) => void;
}

export default function CreateFindingModal({
  open,
  onClose,
  onCreate,
}: Props) {
  const [finding, setFinding] = useState<FindingData>({
    title: "",
    description: "",
    severity: "MEDIUM",
    recommendation: "",
  });

  if (!open) return null;

  function submit() {
    if (!finding.title.trim()) return;

    onCreate(finding);

    setFinding({
      title: "",
      description: "",
      severity: "MEDIUM",
      recommendation: "",
    });

    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">

        <h2 className="text-2xl font-bold">
          Add Audit Finding
        </h2>

        <div className="mt-6 space-y-4">

          <input
            className="w-full rounded-xl border p-3"
            placeholder="Finding title"
            value={finding.title}
            onChange={(e) =>
              setFinding({
                ...finding,
                title: e.target.value,
              })
            }
          />

          <textarea
            rows={4}
            className="w-full rounded-xl border p-3"
            placeholder="Description"
            value={finding.description}
            onChange={(e) =>
              setFinding({
                ...finding,
                description: e.target.value,
              })
            }
          />

          <select
            className="w-full rounded-xl border p-3"
            value={finding.severity}
            onChange={(e) =>
              setFinding({
                ...finding,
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
            placeholder="Recommendation"
            value={finding.recommendation}
            onChange={(e) =>
              setFinding({
                ...finding,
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
            Create Finding
          </button>

        </div>

      </div>
    </div>
  );
}