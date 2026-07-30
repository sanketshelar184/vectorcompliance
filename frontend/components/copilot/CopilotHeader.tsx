"use client";

import { Sparkles } from "lucide-react";

export default function CopilotHeader() {
  return (
    <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-lg">

      <div className="flex items-center gap-4">

        <div className="rounded-2xl bg-white/20 p-4">
          <Sparkles size={30} />
        </div>

        <div>

          <h1 className="text-3xl font-bold">
            AI Compliance Copilot
          </h1>

          <p className="mt-2 text-blue-100">
            Ask questions, generate reports, summarize audits, and receive AI-powered compliance guidance.
          </p>

        </div>

      </div>

    </div>
  );
}