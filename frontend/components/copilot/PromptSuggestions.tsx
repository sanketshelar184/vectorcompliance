"use client";

import { useCopilot } from "@/context/CopilotContext";

const prompts = [
  "Generate Executive Report",
  "Summarize High Risks",
  "Improve ISO 27001",
  "Prepare Audit Checklist",
  "Missing Controls",
  "Explain Compliance Score",
];

export default function PromptSuggestions() {
  const { setPrompt } = useCopilot();

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          onClick={() => setPrompt(prompt)}
          className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
        >
          <h3 className="font-semibold">
            {prompt}
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Click to ask the AI.
          </p>
        </button>
      ))}
    </div>
  );
}