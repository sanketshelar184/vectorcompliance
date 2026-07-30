"use client";

import { Bot } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex gap-3">

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200">
        <Bot size={18} />
      </div>

      <div className="flex items-center gap-2 rounded-2xl border bg-white px-5 py-4">

        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />

        <span
          className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
          style={{ animationDelay: "0.2s" }}
        />

        <span
          className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
          style={{ animationDelay: "0.4s" }}
        />

      </div>

    </div>
  );
}