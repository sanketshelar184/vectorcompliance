"use client";

import {
  CheckCircle2,
  FileText,
  Brain,
  ShieldCheck,
} from "lucide-react";

interface Props {
  createdAt?: string;
  evidenceCount: number;
  status: string;
}

export default function Timeline({
  createdAt,
  evidenceCount,
  status,
}: Props) {
  const events = [
    {
      icon: ShieldCheck,
      title: "Control Created",
      description: createdAt
        ? new Date(createdAt).toLocaleDateString()
        : "Recently",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: FileText,
      title: "Evidence Uploaded",
      description: `${evidenceCount} evidence file(s)`,
      color: "bg-green-100 text-green-600",
    },
    {
      icon: Brain,
      title: "AI Verification",
      description:
        evidenceCount > 0
          ? "AI analyzed uploaded evidence"
          : "Waiting for evidence",
      color: "bg-violet-100 text-violet-600",
    },
    {
      icon: CheckCircle2,
      title: "Current Status",
      description: status.replaceAll("_", " "),
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="mb-8 text-2xl font-bold">
        Activity Timeline
      </h2>

      <div className="space-y-8">
        {events.map((event, index) => {
          const Icon = event.icon;

          return (
            <div
              key={index}
              className="flex gap-5"
            >
              <div className="flex flex-col items-center">

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full ${event.color}`}
                >
                  <Icon size={22} />
                </div>

                {index !== events.length - 1 && (
                  <div className="mt-2 h-12 w-0.5 bg-slate-200" />
                )}
              </div>

              <div className="pb-6">
                <h3 className="font-semibold text-slate-800">
                  {event.title}
                </h3>

                <p className="mt-1 text-slate-500">
                  {event.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}