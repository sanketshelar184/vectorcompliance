"use client";

import {
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

interface Framework {
  id: number;
  framework_name: string;
  progress: number;
}

export default function FrameworkProgress({
  frameworks,
}: {
  frameworks: Framework[];
}) {
  const safeFrameworks = Array.isArray(frameworks)
    ? frameworks
    : [];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">

      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-sm uppercase tracking-[0.2em] text-blue-100">
              Compliance
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Framework Progress
            </h2>

          </div>

          <div className="rounded-2xl bg-white/15 p-4">

            <ShieldCheck size={30} />

          </div>

        </div>

      </div>

      <div className="space-y-5 p-6">

        {safeFrameworks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">

            <ShieldCheck
              size={40}
              className="mx-auto mb-3 text-slate-300"
            />

            <h3 className="font-semibold text-slate-700">
              No Frameworks Assigned
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Assign a compliance framework to begin tracking progress.
            </p>

          </div>
        )}

        {safeFrameworks.map((framework) => (

          <div
            key={framework.id}
            className="rounded-2xl border border-slate-200 p-5 transition-all hover:border-blue-200 hover:shadow-md"
          >

            <div className="mb-4 flex items-center justify-between">

              <div>

                <h3 className="font-semibold text-slate-900">
                  {framework.framework_name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Implementation Status
                </p>

              </div>

              <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-2">

                <TrendingUp
                  size={16}
                  className="text-blue-600"
                />

                <span className="font-bold text-blue-700">
                  {framework.progress}%
                </span>

              </div>

            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-200">

              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600 transition-all duration-700"
                style={{
                  width: `${framework.progress}%`,
                }}
              />

            </div>

            <div className="mt-4 flex items-center justify-between">

              <span className="text-sm text-slate-500">
                Completion
              </span>

              <div className="flex items-center gap-2 text-green-600">

                <CheckCircle2 size={16} />

                <span className="text-sm font-semibold">
                  On Track
                </span>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}