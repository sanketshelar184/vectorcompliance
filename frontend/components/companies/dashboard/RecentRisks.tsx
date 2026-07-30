"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

type Risk = {
  id: number;
  title: string;
  severity?: string;
  status?: string;
};

const severityStyles: Record<
  string,
  {
    badge: string;
    icon: string;
  }
> = {
  CRITICAL: {
    badge: "bg-red-100 text-red-700",
    icon: "bg-red-100 text-red-600",
  },
  HIGH: {
    badge: "bg-orange-100 text-orange-700",
    icon: "bg-orange-100 text-orange-600",
  },
  MEDIUM: {
    badge: "bg-amber-100 text-amber-700",
    icon: "bg-amber-100 text-amber-600",
  },
  LOW: {
    badge: "bg-emerald-100 text-emerald-700",
    icon: "bg-emerald-100 text-emerald-600",
  },
};

export default function RecentRisks({
  risks,
}: {
  risks: Risk[];
}) {
  const safeRisks = Array.isArray(risks)
    ? risks.slice(0, 5)
    : [];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="bg-gradient-to-r from-red-600 to-orange-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-red-100">
              Risk Management
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Recent Risks
            </h2>

            <p className="mt-1 text-sm text-red-100">
              Latest identified compliance risks
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
            <ShieldAlert size={30} />
          </div>
        </div>
      </div>

      <div className="space-y-4 p-6">
        {safeRisks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <CheckCircle2
              size={42}
              className="mx-auto text-emerald-500"
            />

            <h3 className="mt-4 font-semibold text-slate-800">
              No Active Risks
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No risks have been identified for this company.
            </p>
          </div>
        ) : (
          safeRisks.map((risk) => {
            const severity = (
              risk.severity ?? "LOW"
            ).toUpperCase();

            const style =
              severityStyles[severity] ??
              severityStyles.LOW;

            return (
              <div
                key={risk.id}
                className="group rounded-2xl border border-slate-200 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
                    >
                      <AlertTriangle size={20} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {risk.title}
                      </h3>

                      <p className="mt-1 text-sm capitalize text-slate-500">
                        {(risk.status ?? "OPEN")
                          .replaceAll("_", " ")
                          .toLowerCase()}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${style.badge}`}
                  >
                    {severity}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}