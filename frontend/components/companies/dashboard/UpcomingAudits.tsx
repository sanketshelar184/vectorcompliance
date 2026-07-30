"use client";

import {
  CalendarDays,
  ClipboardCheck,
  Clock3,
  CheckCircle2,
} from "lucide-react";

type Audit = {
  id: number;
  title: string;
  scheduled_date?: string | null;
  status?: string;
};

const statusStyles: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function UpcomingAudits({
  audits,
}: {
  audits: Audit[];
}) {
  const safeAudits = Array.isArray(audits)
    ? audits.slice(0, 5)
    : [];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="bg-gradient-to-r from-violet-700 to-indigo-700 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-violet-200">
              Audit Management
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Upcoming Audits
            </h2>

            <p className="mt-1 text-sm text-violet-100">
              Scheduled compliance assessments
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
            <ClipboardCheck size={30} />
          </div>
        </div>
      </div>

      <div className="space-y-4 p-6">
        {safeAudits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <CheckCircle2
              size={42}
              className="mx-auto text-emerald-500"
            />

            <h3 className="mt-4 font-semibold text-slate-900">
              No Audits Scheduled
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Scheduled audits will appear here.
            </p>
          </div>
        ) : (
          safeAudits.map((audit) => {
            const status = (
              audit.status ?? "SCHEDULED"
            ).toUpperCase();

            return (
              <div
                key={audit.id}
                className="group rounded-2xl border border-slate-200 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                      <CalendarDays size={22} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-900">
                        {audit.title}
                      </h3>

                      <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                        <Clock3 size={15} />

                        <span>
                          {audit.scheduled_date
                            ? new Date(
                                audit.scheduled_date
                              ).toLocaleDateString()
                            : "No date assigned"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${
                      statusStyles[status] ??
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {status.replaceAll("_", " ")}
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