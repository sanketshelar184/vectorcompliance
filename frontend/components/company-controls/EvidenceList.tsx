"use client";

import Link from "next/link";
import {
  FileText,
  Eye,
  CheckCircle2,
} from "lucide-react";

interface Evidence {
  id: number;
  title: string;
  status: string;
  ai_confidence?: number;
  created_at?: string;
}

interface Props {
  evidences: Evidence[];
}

export default function EvidenceList({
  evidences,
}: Props) {
  if (!evidences || evidences.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h2 className="mb-6 text-2xl font-bold">
          Evidence
        </h2>

        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <FileText
            size={48}
            className="mx-auto mb-4 text-slate-300"
          />

          <h3 className="text-lg font-semibold">
            No Evidence Uploaded
          </h3>

          <p className="mt-2 text-slate-500">
            Upload evidence to verify this control.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">

      <div className="mb-8 flex items-center justify-between">

        <h2 className="text-2xl font-bold">
          Evidence
        </h2>

        <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
          {evidences.length} Files
        </span>

      </div>

      <div className="space-y-5">

        {evidences.map((evidence) => (

          <div
            key={evidence.id}
            className="flex flex-col gap-5 rounded-2xl border border-slate-200 p-5 transition-all hover:border-blue-500 hover:shadow-lg lg:flex-row lg:items-center lg:justify-between"
          >

            <div className="flex items-start gap-4">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100">

                <FileText
                  className="text-blue-600"
                  size={28}
                />

              </div>

              <div>

                <h3 className="font-semibold text-slate-800">
                  {evidence.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-3">

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">

                    <CheckCircle2
                      size={14}
                      className="mr-1 inline"
                    />

                    {evidence.status}

                  </span>

                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">

                    AI {evidence.ai_confidence ?? 0}%

                  </span>

                </div>

                {evidence.created_at && (
                  <p className="mt-3 text-sm text-slate-500">
                    Uploaded{" "}
                    {new Date(
                      evidence.created_at
                    ).toLocaleDateString()}
                  </p>
                )}

              </div>

            </div>

            <Link
              href={`/evidence/${evidence.id}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              <Eye size={18} />
              View
            </Link>

          </div>

        ))}

      </div>

    </div>
  );
}