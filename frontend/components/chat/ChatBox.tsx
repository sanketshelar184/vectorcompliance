"use client";

import { useState } from "react";
import { askAI, type ChatSource } from "@/services/chat";
import {
  formatPages,
  formatSimilarity,
  groupSources,
} from "@/lib/source-display";

interface Props {
  companyId: number;
}

export default function ChatBox({
  companyId,
}: Props) {
  const [question, setQuestion] = useState("");

  const [answer, setAnswer] = useState("");

  const [sources, setSources] = useState<ChatSource[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendQuestion() {
    if (!question.trim()) return;

    try {
      setLoading(true);
      setError("");

      const data = await askAI(
        companyId,
        question
      );

      setAnswer(data.answer);

      setSources(data.sources);

    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to get an AI response."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">

      <h2 className="text-2xl font-bold">
        AI Compliance Assistant
      </h2>

      <p className="mt-2 text-gray-500">
        Ask questions about every document in this company.
      </p>

      <textarea
        rows={4}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Example: Summarize all uploaded policies"
        className="mt-5 w-full rounded-xl border p-3"
      />

      <button
        onClick={sendQuestion}
        disabled={loading}
        className="mt-4 rounded-xl bg-blue-600 px-6 py-3 text-white"
      >
        {loading ? "Thinking..." : "Ask AI"}
      </button>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {answer && (
        <div className="mt-8 rounded-xl bg-gray-50 p-6">

          <h3 className="text-lg font-semibold">
            AI Answer
          </h3>

          <p className="mt-4 whitespace-pre-wrap">
            {answer}
          </p>

          <h3 className="mt-8 text-lg font-semibold">
            Sources
          </h3>

          <div className="mt-4 space-y-3">

            {groupSources(sources, 3).visible.map((source) => (

              <div
                key={`${source.documentId}-${source.filename}`}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >

                <div className="font-semibold text-slate-900">
                  {source.filename}
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  {formatPages(source.pages)}
                  {source.pages.length > 0 ? " · " : ""}
                  {source.excerptCount} excerpt{source.excerptCount > 1 ? "s" : ""}
                </div>

                {source.score > 0 && (
                  <div className="mt-3 text-sm font-medium text-slate-700">
                    Similarity Score: {formatSimilarity(source.score)}
                  </div>
                )}

                <div className="mt-2 text-sm leading-6 text-slate-600 line-clamp-3">
                  {source.preview}
                </div>

              </div>

            ))}

            {groupSources(sources, 3).hiddenCount > 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                +{groupSources(sources, 3).hiddenCount} more sources hidden
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
