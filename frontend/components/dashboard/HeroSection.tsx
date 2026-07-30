"use client";

import {
  TrendingUp,
  ShieldCheck,
  Building2,
  FileText,
  TriangleAlert,
} from "lucide-react";

type Props = {
  companies: number | any[];
  documents: number | any[];
  compliance: number;
  risks: number;
};

export default function HeroSection({
  companies,
  documents,
  compliance,
  risks,
}: Props) {
  // Safely handle cases where backend sends an array instead of a number
  const companyCount = Array.isArray(companies) ? companies.length : companies;
  const documentCount = Array.isArray(documents) ? documents.length : documents;

  return (
    <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 p-6 text-white shadow-2xl md:p-8">
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left */}
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-100">
            Enterprise Compliance Platform
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">
            Compliance Overview
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 md:text-base">
            Monitor compliance, manage risks, track audits and generate
            AI-powered executive reports from one centralized platform.
          </p>
        </div>

        {/* Right */}
        <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl md:p-6">
          <p className="text-sm text-blue-100">Overall Compliance</p>
          <h2 className="mt-1 text-4xl font-bold md:text-5xl">{compliance}%</h2>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-green-400"
              style={{ width: `${compliance}%` }}
            />
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-green-300">
            <TrendingUp size={16} />
            Improving Performance
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <Stat
          icon={<Building2 size={18} />}
          title="Companies"
          value={companyCount}
        />
        <Stat
          icon={<FileText size={18} />}
          title="Documents"
          value={documentCount}
        />
        <Stat
          icon={<ShieldCheck size={18} />}
          title="Compliance"
          value={`${compliance}%`}
        />
        <Stat
          icon={<TriangleAlert size={18} />}
          title="Risks"
          value={risks}
        />
      </div>
    </div>
  );
}

function Stat({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xl transition hover:bg-white/15 md:p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-blue-100">
        {icon}
        <span>{title}</span>
      </div>
      <h2 className="mt-2 text-4xl font-extrabold md:text-5xl">
  {value}
</h2>
    </div>
  );
}
