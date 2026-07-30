"use client";

import Link from "next/link";

import {
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

interface ControlData {
  id?: number;
  title?: string;
  description?: string;
  status?: string;
  score?: number;

  framework?: string;

  control?: {
    title?: string;
    description?: string;
    control_code?: string;

    framework?: {
      name?: string;
      code?: string;
    };
  };

  company_framework?: {
    framework?: {
      name?: string;
      code?: string;
    };
  };
}

interface Props {
  control?: ControlData;

  id?: number;
  title?: string;
  framework?: string;
  description?: string;
  status?: string;
  score?: number;
}

export default function ControlHeader({
  control,
  id,
  title,
  framework,
  description,
  status,
  score,
}: Props) {
  const resolvedId =
    control?.id ?? id ?? 0;

  const resolvedTitle =
    control?.control?.title ??
    control?.title ??
    title ??
    "Compliance Control";

  const resolvedDescription =
    control?.control?.description ??
    control?.description ??
    description ??
    "No control description available.";

  const resolvedFramework =
    control?.company_framework?.framework
      ?.name ??
    control?.control?.framework?.name ??
    control?.framework ??
    framework ??
    "Compliance Framework";

  const resolvedStatus = (
    control?.status ??
    status ??
    "NOT_ASSESSED"
  )
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");

  const resolvedScore = Math.max(
    0,
    Math.min(
      100,
      Number(control?.score ?? score ?? 0)
    )
  );

  const statusColor =
    getStatusColor(resolvedStatus);

  const scoreColor =
    getScoreColor(resolvedScore);

  return (
    <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-8 text-white shadow-xl">
      <Link
        href="/companies"
        className="mb-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm backdrop-blur transition hover:bg-white/20"
      >
        <ArrowLeft size={18} />
        Back
      </Link>

      <div className="flex flex-col justify-between gap-8 lg:flex-row">
        <div className="flex min-w-0 gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <ShieldCheck size={40} />
          </div>

          <div className="min-w-0">
            <h1 className="break-words text-3xl font-bold sm:text-4xl">
              {resolvedTitle}
            </h1>

            <p className="mt-3 max-w-3xl text-blue-100">
              {resolvedDescription}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold backdrop-blur">
                {resolvedFramework}
              </span>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${statusColor}`}
              >
                {formatLabel(resolvedStatus)}
              </span>

              {resolvedId > 0 && (
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                  Control #{resolvedId}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="w-full rounded-2xl bg-white/10 p-6 text-center backdrop-blur lg:w-64">
          <p className="text-blue-100">
            Compliance Score
          </p>

          <h2 className="mt-2 text-6xl font-bold">
            {resolvedScore}%
          </h2>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/20">
            <div
              className={`h-full rounded-full transition-all duration-700 ${scoreColor}`}
              style={{
                width: `${resolvedScore}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm text-blue-100">
            Enterprise AI Assessment
          </p>
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status: string) {
  switch (status) {
    case "COMPLIANT":
      return "bg-emerald-100 text-emerald-700";

    case "PARTIALLY_COMPLIANT":
      return "bg-amber-100 text-amber-700";

    case "NON_COMPLIANT":
      return "bg-red-100 text-red-700";

    case "NOT_APPLICABLE":
      return "bg-violet-100 text-violet-700";

    case "NOT_ASSESSED":
      return "bg-slate-100 text-slate-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getScoreColor(score: number) {
  if (score >= 80) {
    return "bg-emerald-400";
  }

  if (score >= 60) {
    return "bg-amber-400";
  }

  if (score >= 40) {
    return "bg-orange-400";
  }

  return "bg-red-400";
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}