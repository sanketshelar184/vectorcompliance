"use client";

import { ShieldAlert } from "lucide-react";

export default function ComplianceNotice() {
  return (
    <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <ShieldAlert size={16} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">
            Compliance notice
          </p>
          <p className="mt-1 text-xs leading-5 text-amber-800/90">
            VectorCompliance provides AI-assisted compliance analysis and workflow support.
            It is not a substitute for legal, regulatory, or professional advice, and results are not legally verified.
            Always review findings with qualified experts before making compliance decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
