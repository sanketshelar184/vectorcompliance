"use client";

import {
  Activity,
  Brain,
  FileCheck,
  ShieldAlert,
} from "lucide-react";

interface ControlData {
  status?: string;
  score?: number;
  compliance_score?: number;
  ai_confidence?: number;
  evidence_count?: number;
  evidences?: unknown[];
}

interface Props {
  control?: ControlData;

  evidenceCount?: number;
  complianceScore?: number;
  aiConfidence?: number;
  status?: string;
}

export default function ControlStats({
  control,
  evidenceCount,
  complianceScore,
  aiConfidence,
  status,
}: Props) {
  const resolvedEvidenceCount =
    control?.evidence_count ??
    control?.evidences?.length ??
    evidenceCount ??
    0;

  const resolvedComplianceScore = Math.max(
    0,
    Math.min(
      100,
      Number(
        control?.score ??
          control?.compliance_score ??
          complianceScore ??
          0
      )
    )
  );

  const resolvedAIConfidence = Math.max(
    0,
    Math.min(
      100,
      Number(
        control?.ai_confidence ??
          aiConfidence ??
          0
      )
    )
  );

  const resolvedStatus = (
    control?.status ??
    status ??
    "NOT_ASSESSED"
  )
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");

  const cards = [
    {
      title: "Evidence",
      value: resolvedEvidenceCount,
      icon: FileCheck,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Compliance",
      value: `${resolvedComplianceScore}%`,
      icon: ShieldAlert,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "AI Confidence",
      value: `${resolvedAIConfidence}%`,
      icon: Brain,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Status",
      value: formatLabel(resolvedStatus),
      icon: Activity,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl ${card.color}`}
            >
              <Icon size={28} />
            </div>

            <p className="mt-5 text-sm text-slate-500">
              {card.title}
            </p>

            <h3 className="mt-2 break-words text-3xl font-bold text-slate-800">
              {card.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}