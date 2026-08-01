"use client";

import {
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bot,
  FileSearch,
  FileText,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import ChatMessage from "./ChatMessage";
import {
  formatPages,
  formatSimilarity,
  groupSources,
} from "@/lib/source-display";
import { getApiBaseUrl } from "@/lib/api-base";

interface Props {
  documentId: number;
  companyId: number;
  filename: string;
  onClose: () => void;
}

interface Source {
  document_id?: number;
  filename: string;
  page?: number;
  chunk_index?: number;
  score: number;
  preview: string;
}

interface DocumentChatResponse {
  answer?: string;
  sources?: Source[];
  detail?: string;
  message?: string;
}

interface Message {
  role: "user" | "assistant";
  text: string;
}

export default function DocumentChatModal({
  documentId,
  companyId,
  filename,
  onClose,
}: Props) {
  const API_URL = getApiBaseUrl();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef =
    useRef<HTMLDivElement>(null);

  const inputRef =
    useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [loading, onClose]);

  async function askAI() {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const token = localStorage.getItem("token");

    setMessages((current) => [
      ...current,
      {
        role: "user",
        text: trimmedQuestion,
      },
    ]);

    setQuestion("");
    setSources([]);
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/chat/document/${documentId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            company_id: companyId,
            question: trimmedQuestion,
          }),
        }
      );

      const responseText = await response.text();
      let data: DocumentChatResponse = {};

      if (responseText) {
        try {
          data = JSON.parse(
            responseText
          ) as DocumentChatResponse;
        } catch {
          if (!response.ok) {
            throw new Error(responseText);
          }

          throw new Error(
            "The AI service returned an invalid response."
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.detail ??
            data.message ??
            `Unable to get an AI response (${response.status}).`
        );
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text:
            data.answer ??
            "No answer was returned.",
        },
      ]);

      setSources(
        Array.isArray(data.sources)
          ? data.sources
          : []
      );
    } catch (error) {
      console.error(
        "Document chat failed:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to get an AI response."
      );
    } finally {
      setLoading(false);

      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }

  function handleInputKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      askAI();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div className="flex h-[88vh] w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <Sparkles size={23} />
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-bold text-slate-900">
                  Ask Document AI
                </h2>

                <p className="mt-1 truncate text-sm text-slate-500">
                  {filename}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={21} />
            </button>
          </header>

          <main className="flex-1 overflow-y-auto bg-slate-50/70 p-5 sm:p-6">
            {messages.length === 0 ? (
              <div className="flex min-h-full items-center justify-center">
                <div className="max-w-md text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                    <Bot size={30} />
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    Ask your first question
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Ask about policies, controls,
                    risks, missing requirements, or
                    recommendations from this document.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((message, index) => (
                  <ChatMessage
                    key={`${message.role}-${index}`}
                    role={message.role}
                    text={message.text}
                  />
                ))}

                {loading && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Bot size={19} />
                    </div>

                    <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-5 py-4 shadow-sm">
                      <div className="flex gap-1.5">
                        {[0, 1, 2].map((item) => (
                          <span
                            key={item}
                            className="h-2 w-2 animate-bounce rounded-full bg-blue-500"
                            style={{
                              animationDelay: `${item * 0.15}s`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </main>

          {error && (
            <div className="border-t border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <footer className="border-t border-slate-200 bg-white p-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-3 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
              <textarea
                ref={inputRef}
                rows={3}
                value={question}
                onChange={(event) => {
                  setQuestion(event.target.value);
                  setError("");
                }}
                onKeyDown={handleInputKeyDown}
                disabled={loading}
                placeholder="Ask anything about this document..."
                className="w-full resize-none border-0 bg-transparent px-2 py-1 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
              />

              <div className="mt-2 flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400">
                  Enter to send · Shift + Enter for a new
                  line
                </p>

                <button
                  type="button"
                  onClick={askAI}
                  disabled={
                    loading || !question.trim()
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={16} />

                  {loading
                    ? "Thinking..."
                    : "Send"}
                </button>
              </div>
            </div>
          </footer>
        </div>

        {sources.length > 0 && (
          <aside className="hidden w-80 shrink-0 border-l border-slate-200 bg-slate-50 xl:flex xl:flex-col">
            <div className="border-b border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <FileSearch
                  size={20}
                  className="text-blue-600"
                />

                <div>
                  <h3 className="font-bold text-slate-900">
                    Sources
                  </h3>

                  <p className="text-xs text-slate-500">
                    {sources.length} relevant excerpts
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {groupSources(sources, 4).visible.map((source) => (
                <div
                  key={`${source.documentId}-${source.filename}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                      <FileText size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-slate-900">
                        {source.filename}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatPages(source.pages)}
                        {source.pages.length > 0 ? " · " : ""}
                        {source.excerptCount} excerpt{source.excerptCount > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {source.score > 0 && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          Similarity
                        </span>

                        <span className="font-semibold text-blue-700">
                          {formatSimilarity(source.score)}
                        </span>
                      </div>
                    </div>
                  )}

                  {source.preview && (
                    <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-600">
                      {source.preview}
                    </p>
                  )}
                </div>
              ))}

              {groupSources(sources, 4).hiddenCount > 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                  +{groupSources(sources, 4).hiddenCount} more sources hidden
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
