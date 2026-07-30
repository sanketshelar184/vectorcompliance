"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Search,
  TimerReset,
} from "lucide-react";

import { getAudits } from "@/services/audit";

interface Audit {
  id: number;
  title?: string;
  description?: string;
  audit_type?: string;
  status?: string;
  scheduled_date?: string | null;
}

type StatusFilter =
  | "ALL"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

const statusStyles: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const typeStyles: Record<string, string> = {
  INTERNAL: "bg-violet-100 text-violet-700",
  EXTERNAL: "bg-cyan-100 text-cyan-700",
  REGULATORY: "bg-orange-100 text-orange-700",
};

export default function CompanyAuditsPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!companyId) return;

    loadAudits();
  }, [companyId]);

  async function loadAudits() {
    setLoading(true);

    try {
      const data = await getAudits(companyId);

      setAudits(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load audits:", error);
      setAudits([]);
    } finally {
      setLoading(false);
    }
  }

  function getStatus(audit: Audit) {
    return (audit.status ?? "SCHEDULED").toUpperCase();
  }

  const statistics = useMemo(() => {
    return audits.reduce(
      (result, audit) => {
        const status = getStatus(audit);

        result.total += 1;

        if (status === "SCHEDULED") {
          result.scheduled += 1;
        }

        if (status === "IN_PROGRESS") {
          result.inProgress += 1;
        }

        if (status === "COMPLETED") {
          result.completed += 1;
        }

        return result;
      },
      {
        total: 0,
        scheduled: 0,
        inProgress: 0,
        completed: 0,
      }
    );
  }, [audits]);

  const filteredAudits = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return audits.filter((audit) => {
      const title =
        audit.title ?? "Untitled Audit";

      const description =
        audit.description ?? "";

      const status = getStatus(audit);

      const matchesSearch =
        normalizedSearch.length === 0 ||
        title
          .toLowerCase()
          .includes(normalizedSearch) ||
        description
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [audits, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company audits...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
              Audit Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Compliance Audits
            </h1>

            <p className="mt-3 max-w-2xl text-violet-100">
              Track internal, external and regulatory audit activity.
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:flex">
            <ClipboardCheck size={32} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Audits"
          value={statistics.total}
          icon={ClipboardCheck}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Scheduled"
          value={statistics.scheduled}
          icon={CalendarDays}
          style="bg-violet-100 text-violet-700"
        />

        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          icon={TimerReset}
          style="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          icon={CheckCircle2}
          style="bg-emerald-100 text-emerald-700"
        />
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search audits..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as StatusFilter
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-500"
          >
            <option value="ALL">
              All statuses
            </option>

            <option value="SCHEDULED">
              Scheduled
            </option>

            <option value="IN_PROGRESS">
              In progress
            </option>

            <option value="COMPLETED">
              Completed
            </option>

            <option value="CANCELLED">
              Cancelled
            </option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Audit Register
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredAudits.length} of{" "}
              {audits.length} audits
            </p>
          </div>

          <ClipboardCheck
            size={24}
            className="text-slate-400"
          />
        </div>

        <div className="p-6">
          {filteredAudits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <ClipboardCheck
                size={44}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {audits.length === 0
                  ? "No audits found"
                  : "No matching audits"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {audits.length === 0
                  ? "Schedule your first audit to begin monitoring compliance."
                  : "Change the search text or status filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredAudits.map((audit) => {
                const status = getStatus(audit);

                const auditType = (
                  audit.audit_type ?? "INTERNAL"
                ).toUpperCase();

                return (
                  <div
                    key={audit.id}
                    className="group rounded-2xl border border-slate-200 p-5 transition-all hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                          <CalendarDays size={22} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900">
                            {audit.title ??
                              "Untitled Audit"}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {audit.description ??
                              "No description available."}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                          statusStyles[status] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          typeStyles[auditType] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {auditType.replaceAll("_", " ")}
                      </span>

                      <div className="flex items-center gap-2 text-sm text-slate-500">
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
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  style,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-4xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${style}`}
        >
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}