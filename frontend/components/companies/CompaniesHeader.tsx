"use client";

import {
  Building2,
  Sparkles,
} from "lucide-react";

export default function CompaniesHeader() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-8 text-white shadow-xl">
      <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <Building2 size={28} />
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Organization Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Companies
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Manage organizations, compliance frameworks,
              documents, risks and audits from one place.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
          <Sparkles
            size={20}
            className="text-blue-200"
          />

          <div>
            <p className="text-sm font-semibold">
              Enterprise Workspace
            </p>

            <p className="text-xs text-slate-300">
              Centralized compliance operations
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}