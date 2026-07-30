"use client";

import {
  AlertTriangle,
  ShieldCheck,
  FileCheck,
  HeartPulse,
  CheckCircle2,
} from "lucide-react";

type Props = {
  score: number;
  grade: string;
  highRisk: number;
  pendingEvidence: number;
};

export default function OrganizationHealth({
  score,
  grade,
  highRisk,
  pendingEvidence,
}: Props) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">

      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-sm uppercase tracking-[0.2em] text-emerald-100">
              Organization Health
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {score}%
            </h2>

            <p className="mt-2 text-emerald-100">
              Overall Health Score
            </p>

          </div>

          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 backdrop-blur">

            <HeartPulse size={42} />

          </div>

        </div>

      </div>

      <div className="p-6">

        <div className="mb-6 h-3 overflow-hidden rounded-full bg-slate-200">

          <div
            className="h-full rounded-full bg-gradient-to-r from-green-400 via-emerald-500 to-teal-600 transition-all duration-700"
            style={{
              width: `${score}%`,
            }}
          />

        </div>

        <div className="grid gap-4">

          <HealthRow
            icon={<FileCheck size={18} />}
            label="Documents"
            value="Healthy"
            color="green"
          />

          <HealthRow
            icon={<ShieldCheck size={18} />}
            label="Evidence"
            value={
              pendingEvidence > 0
                ? `${pendingEvidence} Pending`
                : "Verified"
            }
            color={
              pendingEvidence > 0
                ? "yellow"
                : "green"
            }
          />

          <HealthRow
            icon={<AlertTriangle size={18} />}
            label="Critical Risks"
            value={
              highRisk > 0
                ? `${highRisk} Open`
                : "None"
            }
            color={
              highRisk > 0
                ? "red"
                : "green"
            }
          />

        </div>

        <div className="mt-8 grid grid-cols-2 gap-4">

          <div className="rounded-2xl bg-slate-50 p-4">

            <p className="text-xs uppercase tracking-wider text-slate-500">
              Compliance Grade
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {grade}
            </p>

          </div>

          <div className="rounded-2xl bg-slate-50 p-4">

            <div className="flex items-center gap-2">

              <CheckCircle2
                className="text-green-600"
                size={18}
              />

              <span className="text-sm font-medium text-slate-600">
                Status
              </span>

            </div>

            <p className="mt-2 text-lg font-bold text-green-600">
              Operational
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

function HealthRow({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: "green" | "yellow" | "red";
}) {
  const colors = {
    green: "bg-green-100 text-green-700",
    yellow: "bg-yellow-100 text-yellow-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 transition hover:shadow-md">

      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-slate-100 p-3">
          {icon}
        </div>

        <div>

          <p className="font-semibold text-slate-800">
            {label}
          </p>

          <p className="text-sm text-slate-500">
            Current Status
          </p>

        </div>

      </div>

      <span
        className={`rounded-full px-4 py-2 text-sm font-semibold ${colors[color]}`}
      >
        {value}
      </span>

    </div>
  );
}