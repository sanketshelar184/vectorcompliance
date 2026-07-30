"use client";

import {
  Brain,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

type Props = {
  documents: number;
  frameworks: number;
  risks: number;
  audits: number;
};

export default function AIInsights({
  documents,
  frameworks,
  risks,
  audits,
}: Props) {
  const projected = Math.max(
    40,
    Math.min(
      98,
      60 +
        frameworks * 5 +
        documents -
        risks * 2 -
        audits
    )
  );

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">

      <div className="bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 p-6 text-white">

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-4">

            <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">

              <Brain size={34} />

            </div>

            <div>

              <p className="text-sm uppercase tracking-[0.2em] text-violet-200">
                AI Assistant
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                Executive Insights
              </h2>

            </div>

          </div>

          <Sparkles size={28} />

        </div>

      </div>

      <div className="space-y-4 p-6">

        <InsightCard
          color="red"
          icon={<AlertTriangle size={20} />}
          title="High Priority"
          description={`${risks} critical risks require immediate remediation.`}
        />

        <InsightCard
          color="green"
          icon={<CheckCircle2 size={20} />}
          title="Evidence Review"
          description={`${documents} compliance documents are ready for verification.`}
        />

        <InsightCard
          color="blue"
          icon={<ShieldCheck size={20} />}
          title="Framework Status"
          description={`${frameworks} compliance frameworks currently monitored.`}
        />

      </div>

      <div className="border-t border-slate-200 bg-slate-50 p-6">

        <div className="mb-4 flex items-center justify-between">

          <div>

            <p className="text-sm font-medium text-slate-500">
              AI Predicted Compliance
            </p>

            <h2 className="mt-1 text-5xl font-bold text-slate-900">
              {projected}%
            </h2>

          </div>

          <div className="rounded-2xl bg-green-100 p-3">

            <ArrowUpRight
              className="text-green-600"
              size={30}
            />

          </div>

        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-200">

          <div
            className="h-full rounded-full bg-gradient-to-r from-green-400 via-cyan-500 to-blue-600 transition-all duration-700"
            style={{
              width: `${projected}%`,
            }}
          />

        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">

          <div>

            <p className="text-sm font-semibold text-slate-800">
              AI Confidence
            </p>

            <p className="text-sm text-slate-500">
              Based on current compliance posture
            </p>

          </div>

          <span className="rounded-full bg-green-100 px-4 py-2 font-semibold text-green-700">
            96%
          </span>

        </div>

      </div>

    </div>
  );
}

function InsightCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "red" | "green" | "blue";
}) {
  const colors = {
    red: "bg-red-100 text-red-600",
    green: "bg-green-100 text-green-600",
    blue: "bg-blue-100 text-blue-600",
  };

  return (
    <div className="flex items-start gap-4 rounded-2xl border border-slate-200 p-4 transition hover:shadow-md">

      <div className={`rounded-xl p-3 ${colors[color]}`}>
        {icon}
      </div>

      <div className="flex-1">

        <h3 className="font-semibold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>

      </div>

    </div>
  );
}