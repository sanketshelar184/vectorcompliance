"use client";

import { FileText } from "lucide-react";

import {
  formatPages,
  formatSimilarity,
} from "@/lib/source-display";

type Props = {
  filename: string;
  pages: number[];
  score: number;
  preview: string;
  excerptCount: number;
};

export default function SourceCard({
  filename,
  pages,
  score,
  preview,
  excerptCount,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
          <FileText size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-semibold text-slate-900">
              {filename}
            </h3>
            {excerptCount > 1 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                {excerptCount} excerpts
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">
            {formatPages(pages)}
            {pages.length > 0 ? " · " : ""}
            Similarity {formatSimilarity(score)}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
        {preview}
      </p>
    </div>
  );
}
