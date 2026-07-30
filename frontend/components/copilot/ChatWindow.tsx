"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Loader2,
  Trash2,
} from "lucide-react";

import {
  askAI,
  ChatMessage,
  clearChatHistory,
  getChatHistory,
} from "@/services/chat";

import { useCompany } from "@/context/CompanyContext";
import { useCopilot } from "@/context/CopilotContext";

import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import SourceCard from "./SourceCard";
import AIActionButtons from "./AIActionButtons";
import { groupSources } from "@/lib/source-display";


const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hello! I'm your AI Compliance Copilot. Ask me anything about your organization.",
};


export default function ChatWindow() {
  const { company } = useCompany();

  const {
    prompt,
    setPrompt,
  } = useCopilot();

  const [messages, setMessages] =
    useState<ChatMessage[]>([
      WELCOME_MESSAGE,
    ]);

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [
    historyLoading,
    setHistoryLoading,
  ] = useState(false);

  const [
    clearing,
    setClearing,
  ] = useState(false);

  const bottomRef =
    useRef<HTMLDivElement | null>(null);


  useEffect(() => {
    async function loadHistory() {
      if (!company) {
        setMessages([
          WELCOME_MESSAGE,
        ]);

        return;
      }

      setHistoryLoading(true);

      try {
        const response =
          await getChatHistory(
            company.id
          );

        if (
          response.messages &&
          response.messages.length > 0
        ) {
          setMessages(
            response.messages
          );
        } else {
          setMessages([
            WELCOME_MESSAGE,
          ]);
        }
      } catch (error) {
        console.error(
          "Failed to load chat history:",
          error
        );

        setMessages([
          WELCOME_MESSAGE,
        ]);
      } finally {
        setHistoryLoading(false);
      }
    }

    loadHistory();
  }, [company?.id]);


  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);


  useEffect(() => {
    if (!prompt) return;

    const selectedPrompt = prompt;

    setPrompt("");
    setInput("");

    void sendPrompt(
      selectedPrompt
    );
  }, [prompt]);


  async function sendPrompt(
    question: string
  ) {
    const cleanQuestion =
      question.trim();

    if (!cleanQuestion || loading) {
      return;
    }

    if (!company) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Please select a company before asking a question.",
        },
      ]);

      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: cleanQuestion,
      },
    ]);

    setLoading(true);

    try {
      const response = await askAI(
        company.id,
        cleanQuestion
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.answer,
          actions: response.actions,
          sources: response.sources,
        },
      ]);
    } catch (error) {
      console.error(
        "Copilot request failed:",
        error
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't process your request.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }


  async function sendMessage() {
    const question = input;

    setInput("");

    await sendPrompt(question);
  }


  async function handleClearHistory() {
    if (!company || clearing) {
      return;
    }

    const confirmed =
      window.confirm(
        "Clear this company's Copilot conversation?"
      );

    if (!confirmed) {
      return;
    }

    setClearing(true);

    try {
      await clearChatHistory(
        company.id
      );

      setMessages([
        WELCOME_MESSAGE,
      ]);
    } catch (error) {
      console.error(
        "Failed to clear history:",
        error
      );
    } finally {
      setClearing(false);
    }
  }


  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <p className="font-semibold text-slate-900">
            Conversation
          </p>

          <p className="text-xs text-slate-500">
            Messages are saved automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearHistory}
          disabled={
            !company ||
            clearing ||
            historyLoading
          }
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {clearing ? (
            <Loader2
              size={16}
              className="animate-spin"
            />
          ) : (
            <Trash2 size={16} />
          )}

          Clear
        </button>
      </div>

      <div className="h-[500px] space-y-6 overflow-y-auto p-6">
        {historyLoading ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Loader2
                size={28}
                className="mx-auto animate-spin text-blue-600"
              />

              <p className="mt-3 text-sm text-slate-500">
                Loading conversation...
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map(
              (message, index) => (
                <div
                  key={
                    message.id ??
                    `${message.role}-${index}`
                  }
                >
                  <MessageBubble
                    role={message.role}
                    content={
                      message.content
                    }
                  />

                  {message.role ===
                    "assistant" &&
                    message.actions &&
                    message.actions.length >
                      0 && (
                      <AIActionButtons
                        actions={
                          message.actions
                        }
                      />
                    )}

                  {message.role ===
                    "assistant" &&
                    message.sources &&
                    message.sources.length >
                      0 && (
                      <div className="ml-12 mt-4 space-y-3">
                        <h4 className="text-sm font-semibold text-slate-500">
                          Sources
                        </h4>

                        {(() => {
                          const grouped = groupSources(
                            message.sources,
                            3
                          );

                          return (
                            <>
                              {grouped.visible.map(
                                (source) => (
                                  <SourceCard
                                    key={`${source.documentId}-${source.filename}`}
                                    filename={source.filename}
                                    pages={source.pages}
                                    score={source.score}
                                    preview={source.preview}
                                    excerptCount={source.excerptCount}
                                  />
                                )
                              )}

                              {grouped.hiddenCount >
                                0 && (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                                  +{grouped.hiddenCount} more sources hidden for clarity
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                </div>
              )
            )}

            {loading && (
              <TypingIndicator />
            )}

            <div ref={bottomRef} />
          </>
        )}
      </div>

      <div className="flex gap-3 border-t border-slate-200 bg-white p-5">
        <input
          value={input}
          onChange={(event) =>
            setInput(
              event.target.value
            )
          }
          placeholder={
            company
              ? `Ask AI about ${company.name}...`
              : "Select a company first..."
          }
          disabled={
            !company ||
            loading ||
            historyLoading
          }
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey
            ) {
              event.preventDefault();

              void sendMessage();
            }
          }}
        />

        <button
          type="button"
          onClick={() =>
            void sendMessage()
          }
          disabled={
            !company ||
            loading ||
            historyLoading ||
            !input.trim()
          }
          className="rounded-xl bg-blue-600 px-6 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading
            ? "Thinking..."
            : "Send"}
        </button>
      </div>
    </div>
  );
}
