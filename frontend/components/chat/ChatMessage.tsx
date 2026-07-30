import {
  Bot,
  UserRound,
} from "lucide-react";

interface Props {
  role: "user" | "assistant";
  text: string;
}

export default function ChatMessage({
  role,
  text,
}: Props) {
  const isUser = role === "user";

  return (
    <div
      className={`flex items-start gap-3 ${
        isUser
          ? "justify-end"
          : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm">
          <Bot size={18} />
        </div>
      )}

      <div
        className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-7 shadow-sm sm:max-w-[75%] ${
          isUser
            ? "rounded-tr-md bg-blue-600 text-white"
            : "rounded-tl-md border border-slate-200 bg-white text-slate-700"
        }`}
      >
        <p className="whitespace-pre-wrap break-words">
          {text}
        </p>
      </div>

      {isUser && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm">
          <UserRound size={18} />
        </div>
      )}
    </div>
  );
}