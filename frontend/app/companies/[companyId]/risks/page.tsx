"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  Search,
  ShieldAlert,
} from "lucide-react";

import { getRisks } from "@/services/risk";

interface Risk {
  id: number;
  title?: string;
  description?: string;
  severity?: string;
  level?: string;
  status?: string;
}

type SeverityFilter =
  | "ALL"
  | "CRITICAL"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

const severityStyles: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700",
  HIGH: "bg-orange-100 text-orange-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-emerald-100 text-emerald-700",
};

const statusStyles: Record<string, string> = {
  OPEN: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  MITIGATED: "bg-blue-100 text-blue-700",
  RESOLVED: "bg-emerald-100 text-emerald-700",
  CLOSED: "bg-slate-100 text-slate-700",
};

export default function CompanyRisksPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] =
    useState<SeverityFilter>("ALL");

  useEffect(() => {
    if (!companyId) return;

    loadRisks();
  }, [companyId]);

  async function loadRisks() {
    setLoading(true);

    try {
      const data = await getRisks(companyId);

      setRisks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load risks:", error);
      setRisks([]);
    } finally {
      setLoading(false);
    }
  }

  function getSeverity(risk: Risk) {
    return (
      risk.severity ??
      risk.level ??
      "LOW"
    ).toUpperCase();
  }

  function getStatus(risk: Risk) {
    return (risk.status ?? "OPEN").toUpperCase();
  }

  const statistics = useMemo(() => {
    return risks.reduce(
      (result, risk) => {
        const severity = getSeverity(risk);
        const status = getStatus(risk);

        result.total += 1;

        if (
          status !== "RESOLVED" &&
          status !== "CLOSED"
        ) {
          result.open += 1;
        }

        if (
          severity === "CRITICAL" ||
          severity === "HIGH"
        ) {
          result.high += 1;
        }

        if (
          status === "RESOLVED" ||
          status === "CLOSED"
        ) {
          result.resolved += 1;
        }

        return result;
      },
      {
        total: 0,
        open: 0,
        high: 0,
        resolved: 0,
      }
    );
  }, [risks]);

  const filteredRisks = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return risks.filter((risk) => {
      const title =
        risk.title ?? "Untitled Risk";

      const description =
        risk.description ?? "";

      const severity = getSeverity(risk);

      const matchesSearch =
        normalizedSearch.length === 0 ||
        title
          .toLowerCase()
          .includes(normalizedSearch) ||
        description
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesSeverity =
        severityFilter === "ALL" ||
        severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [risks, search, severityFilter]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-red-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company risks...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-700 via-rose-700 to-orange-700 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-100">
              Risk Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Risk Register
            </h1>

            <p className="mt-3 max-w-2xl text-red-100">
              Monitor risk severity, mitigation status and organizational exposure.
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:flex">
            <ShieldAlert size={32} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Risks"
          value={statistics.total}
          icon={ShieldAlert}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Open Risks"
          value={statistics.open}
          icon={CircleAlert}
          style="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="High Priority"
          value={statistics.high}
          icon={AlertTriangle}
          style="bg-red-100 text-red-700"
        />

        <StatCard
          title="Resolved"
          value={statistics.resolved}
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
              placeholder="Search risks..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none transition focus:border-red-500 focus:ring-4 focus:ring-red-100"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(event) =>
              setSeverityFilter(
                event.target.value as SeverityFilter
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-red-500"
          >
            <option value="ALL">
              All severities
            </option>

            <option value="CRITICAL">
              Critical
            </option>

            <option value="HIGH">
              High
            </option>

            <option value="MEDIUM">
              Medium
            </option>

            <option value="LOW">
              Low
            </option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Risk Register
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredRisks.length} of {risks.length} risks
            </p>
          </div>

          <ShieldAlert
            size={24}
            className="text-slate-400"
          />
        </div>

        <div className="p-6">
          {filteredRisks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <CheckCircle2
                size={44}
                className="mx-auto text-emerald-500"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {risks.length === 0
                  ? "No risks found"
                  : "No matching risks"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {risks.length === 0
                  ? "This company currently has no recorded risks."
                  : "Change the search text or severity filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredRisks.map((risk) => {
                const severity = getSeverity(risk);
                const status = getStatus(risk);

                return (
                  <div
                    key={risk.id}
                    className="group rounded-2xl border border-slate-200 p-5 transition-all hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                          <AlertTriangle size={22} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900">
                            {risk.title ?? "Untitled Risk"}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-slate-500">
                            {risk.description ??
                              "No description available."}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                          severityStyles[severity] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {severity}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-sm text-slate-500">
                        Status
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          statusStyles[status] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {status.replaceAll("_", " ")}
                      </span>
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