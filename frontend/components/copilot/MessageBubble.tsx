"use client";

import { Bot, User } from "lucide-react";
import CopyButton from "./CopyButton";

type Props = {
  role: "user" | "assistant";
  content: string;
};

export default function MessageBubble({
  role,
  content,
}: Props) {
  const isUser = role === "user";

  return (
    <div
      className={`flex ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`flex max-w-3xl gap-3 ${
          isUser ? "flex-row-reverse" : ""
        }`}
      >
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${
            isUser
              ? "bg-blue-600 text-white"
              : "bg-slate-200 text-slate-700"
          }`}
        >
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>

        <div className="flex flex-col">
          <div
            className={`rounded-2xl px-5 py-4 shadow-sm ${
              isUser
                ? "bg-blue-600 text-white"
                : "border bg-white"
            }`}
          >
            <p className="whitespace-pre-wrap">{content}</p>
          </div>

          {!isUser && (
            <div className="mt-2">
              <CopyButton text={content} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}