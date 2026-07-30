"use client";

import Link from "next/link";

import {
  FileText,
  ShieldCheck,
  Trash2,
} from "lucide-react";

interface EvidenceData {
  id: number;
  title: string;
  status?: string;
  score?: number;
  company_control_id?: number;
}

interface Props {
  evidence: EvidenceData;
  onDelete?: () => void | Promise<void>;
}

export default function EvidenceCard({
  evidence,
  onDelete,
}: Props) {
  const status = (
    evidence.status ?? "PENDING"
  )
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");

  const score = Math.max(
    0,
    Math.min(
      100,
      Number(evidence.score ?? 0)
    )
  );

  const controlId =
    evidence.company_control_id ??
    evidence.id;

  async function handleDelete() {
    if (!onDelete) return;

    await onDelete();
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileText
              size={18}
              className="shrink-0 text-blue-600"
            />

            <h3 className="break-words font-semibold text-slate-900">
              {evidence.title}
            </h3>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${getStatusStyle(
                status
              )}`}
            >
              {formatLabel(status)}
            </span>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              Score {score}%
            </span>
          </div>
        </div>

        <ShieldCheck
          className="shrink-0 text-emerald-600"
          size={22}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Link
          href={`/company-controls/${controlId}`}
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          View Control
        </Link>

        {onDelete && (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  switch (status) {
    case "VERIFIED":
      return "bg-emerald-100 text-emerald-700";

    case "REJECTED":
      return "bg-red-100 text-red-700";

    case "PENDING":
      return "bg-amber-100 text-amber-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}