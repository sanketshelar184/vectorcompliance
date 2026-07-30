"use client";

import {
  Bot,
  Brain,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import CopilotHeader from "@/components/copilot/CopilotHeader";
import PromptSuggestions from "@/components/copilot/PromptSuggestions";
import ChatWindow from "@/components/copilot/ChatWindow";

export default function CopilotPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <Bot size={29} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
                  AI Compliance Assistant
                </p>

                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                  Compliance Copilot
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Ask questions about documents, controls,
                  frameworks, evidence and organizational risk.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
              <Sparkles
                size={20}
                className="text-violet-200"
              />

              <div>
                <p className="text-sm font-semibold">
                  AI Analysis Active
                </p>

                <p className="text-xs text-slate-300">
                  Context-aware compliance guidance
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-3">
          <InfoCard
            title="Document Intelligence"
            description="Ask questions based on uploaded compliance documents."
            icon={MessageSquareText}
            style="bg-blue-100 text-blue-700"
          />

          <InfoCard
            title="Risk Analysis"
            description="Identify gaps, weaknesses and remediation priorities."
            icon={ShieldCheck}
            style="bg-emerald-100 text-emerald-700"
          />

          <InfoCard
            title="AI Recommendations"
            description="Generate actionable compliance improvement guidance."
            icon={Brain}
            style="bg-violet-100 text-violet-700"
          />
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-200 bg-gradient-to-r from-violet-50 to-blue-50 p-6">
            <CopilotHeader />
          </div>

          <div className="border-b border-slate-200 p-6">
            <PromptSuggestions />
          </div>

          <div className="p-6">
            <ChatWindow />
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function InfoCard({
  title,
  description,
  icon: Icon,
  style,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${style}`}
      >
        <Icon size={23} />
      </div>

      <h2 className="mt-5 font-bold text-slate-900">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}