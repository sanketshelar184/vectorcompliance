"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import {
  CheckCircle2,
  CircleAlert,
  ListChecks,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

import { getCompanyFrameworks } from "@/services/company";
import { getCompanyControls } from "@/services/companyControl";

interface Framework {
  id: number;
}

interface Control {
  id: number;
  control_name?: string;
  description?: string;
  status?: string;
  score?: number;
  compliance_score?: number;
  framework_name?: string;
}

type StatusFilter =
  | "ALL"
  | "COMPLIANT"
  | "IN_PROGRESS"
  | "NOT_STARTED";

const statusStyles: Record<string, string> = {
  COMPLIANT: "bg-emerald-100 text-emerald-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  PARTIAL: "bg-amber-100 text-amber-700",
  NOT_STARTED: "bg-slate-100 text-slate-700",
  NON_COMPLIANT: "bg-red-100 text-red-700",
};

export default function CompanyControlsPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!companyId) return;

    loadControls();
  }, [companyId]);

  async function loadControls() {
    setLoading(true);

    try {
      const frameworkData =
        await getCompanyFrameworks(companyId);

      const frameworks: Framework[] = Array.isArray(
        frameworkData
      )
        ? frameworkData
        : [];

      if (frameworks.length === 0) {
        setControls([]);
        return;
      }

      const controlResponses = await Promise.all(
        frameworks.map((framework) =>
          getCompanyControls(framework.id)
        )
      );

      const allControls = controlResponses.flatMap(
        (response) =>
          Array.isArray(response) ? response : []
      );

      const uniqueControls = Array.from(
        new Map(
          allControls.map((control) => [
            control.id,
            control,
          ])
        ).values()
      );

      setControls(uniqueControls);
    } catch (error) {
      console.error("Failed to load controls:", error);
      setControls([]);
    } finally {
      setLoading(false);
    }
  }

  const statistics = useMemo(() => {
    return controls.reduce(
      (result, control) => {
        const status = (
          control.status ?? "NOT_STARTED"
        ).toUpperCase();

        result.total += 1;

        if (
          status === "COMPLIANT" ||
          status === "COMPLETED"
        ) {
          result.compliant += 1;
        } else if (
          status === "IN_PROGRESS" ||
          status === "PARTIAL"
        ) {
          result.inProgress += 1;
        } else {
          result.notStarted += 1;
        }

        return result;
      },
      {
        total: 0,
        compliant: 0,
        inProgress: 0,
        notStarted: 0,
      }
    );
  }, [controls]);

  const filteredControls = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return controls.filter((control) => {
      const name =
        control.control_name ??
        "Unnamed Control";

      const status = (
        control.status ?? "NOT_STARTED"
      ).toUpperCase();

      const matchesSearch =
        normalizedSearch.length === 0 ||
        name
          .toLowerCase()
          .includes(normalizedSearch) ||
        (control.description ?? "")
          .toLowerCase()
          .includes(normalizedSearch);

      const normalizedStatus =
        status === "COMPLETED"
          ? "COMPLIANT"
          : status === "PARTIAL"
          ? "IN_PROGRESS"
          : status;

      const matchesStatus =
        statusFilter === "ALL" ||
        normalizedStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [controls, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company controls...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Control Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Company Controls
            </h1>

            <p className="mt-3 max-w-2xl text-slate-300">
              Review implementation status, compliance
              scores and supporting evidence for every
              control.
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur sm:flex">
            <ListChecks size={32} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Controls"
          value={statistics.total}
          icon={ListChecks}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Compliant"
          value={statistics.compliant}
          icon={CheckCircle2}
          style="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          icon={SlidersHorizontal}
          style="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Not Started"
          value={statistics.notStarted}
          icon={CircleAlert}
          style="bg-red-100 text-red-700"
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
              placeholder="Search controls..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as StatusFilter
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="ALL">All statuses</option>
            <option value="COMPLIANT">
              Compliant
            </option>
            <option value="IN_PROGRESS">
              In progress
            </option>
            <option value="NOT_STARTED">
              Not started
            </option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Control Register
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredControls.length} of{" "}
              {controls.length} controls
            </p>
          </div>

          <ShieldCheck
            size={24}
            className="text-slate-400"
          />
        </div>

        {filteredControls.length === 0 ? (
          <div className="p-12 text-center">
            <ListChecks
              size={44}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              {controls.length === 0
                ? "No controls available"
                : "No matching controls"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {controls.length === 0
                ? "Assign a compliance framework to generate company controls."
                : "Change the search text or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Control
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Framework
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Score
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredControls.map((control) => {
                  const status = (
                    control.status ?? "NOT_STARTED"
                  ).toUpperCase();

                  const score =
                    control.compliance_score ??
                    control.score ??
                    0;

                  return (
                    <tr
                      key={control.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {control.control_name ??
                              "Unnamed Control"}
                          </p>

                          {control.description && (
                            <p className="mt-1 max-w-md truncate text-sm text-slate-500">
                              {control.description}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {control.framework_name ??
                          "Framework"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            statusStyles[status] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{
                                width: `${Math.max(
                                  0,
                                  Math.min(100, score)
                                )}%`,
                              }}
                            />
                          </div>

                          <span className="text-sm font-semibold text-slate-700">
                            {score}%
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <Link
                          href={`/company-controls/${control.id}`}
                          className="inline-flex items-center rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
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