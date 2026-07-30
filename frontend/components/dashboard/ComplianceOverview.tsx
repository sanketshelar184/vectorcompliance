"use client";

import {
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

type Props = {
  score: number;
  grade: string;
};

export default function ComplianceOverview({
  score,
  grade,
}: Props) {
  const status =
    score >= 90
      ? "Excellent"
      : score >= 75
      ? "Good"
      : "Needs Attention";

  const statusColor =
    score >= 90
      ? "text-green-300"
      : score >= 75
      ? "text-yellow-300"
      : "text-red-300";

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-6 text-white shadow-2xl md:p-8">

      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">

        <div>

          <p className="text-sm uppercase tracking-[0.2em] text-slate-300">
            Compliance Overview
          </p>

          <h2 className="mt-3 text-4xl font-extrabold md:text-6xl">
            {score}%
          </h2>

          <div className="mt-5 flex items-center gap-3">

            <div className="rounded-full bg-white/10 px-4 py-2 backdrop-blur">

              <span className="font-semibold">
                Grade {grade}
              </span>

            </div>

            <div
              className={`flex items-center gap-2 ${statusColor}`}
            >

              {score >= 75 ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}

              <span className="font-medium">
                {status}
              </span>

            </div>

          </div>

        </div>

        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-xl">

          <TrendingUp size={42} />

        </div>

      </div>

      <div className="relative mt-8">

        <div className="mb-3 flex justify-between text-sm text-slate-300">

          <span>Compliance Progress</span>

          <span>{score}%</span>

        </div>

        <div className="h-4 overflow-hidden rounded-full bg-white/10">

          <div
            className="h-full rounded-full bg-gradient-to-r from-green-400 via-cyan-400 to-blue-400 transition-all duration-700"
            style={{
              width: `${score}%`,
            }}
          />

        </div>

      </div>

      <div className="relative mt-8 grid gap-4 sm:grid-cols-2">

        <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">

          <ShieldCheck className="mb-2" size={20} />

          <p className="text-xs uppercase text-slate-300">
            Security
          </p>

          <p className="mt-1 text-lg font-bold md:text-xl">
            Protected
          </p>

        </div>

        <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">

          <TrendingUp className="mb-2" size={20} />

          <p className="text-xs uppercase text-slate-300">
            Trend
          </p>

          <p className="mt-1 text-lg font-bold md:text-xl">
            Improving
          </p>

        </div>

      </div>

    </div>
  );
}
