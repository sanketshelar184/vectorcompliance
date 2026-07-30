"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import {
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  FileCheck2,
  Search,
} from "lucide-react";

import { getCompanyFrameworks } from "@/services/company";
import { getCompanyControls } from "@/services/companyControl";

import EvidenceCard from "@/components/evidence/EvidenceCard";

interface Framework {
  id: number;
}

interface Control {
  id: number;
  control_name?: string;
  status?: string;
  score?: number;
  compliance_score?: number;
  evidence_count?: number;
}

type StatusFilter =
  | "ALL"
  | "VERIFIED"
  | "PENDING"
  | "MISSING";

export default function CompanyEvidencePage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!companyId) return;

    loadEvidence();
  }, [companyId]);

  async function loadEvidence() {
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
      console.error(
        "Failed to load evidence:",
        error
      );

      setControls([]);
    } finally {
      setLoading(false);
    }
  }

  function getEvidenceStatus(control: Control) {
    const score =
      control.compliance_score ??
      control.score ??
      0;

    const evidenceCount =
      control.evidence_count ?? 0;

    if (evidenceCount === 0) {
      return "MISSING";
    }

    if (score >= 80) {
      return "VERIFIED";
    }

    return "PENDING";
  }

  const statistics = useMemo(() => {
    return controls.reduce(
      (result, control) => {
        const status = getEvidenceStatus(control);

        result.total += 1;

        if (status === "VERIFIED") {
          result.verified += 1;
        }

        if (status === "PENDING") {
          result.pending += 1;
        }

        if (status === "MISSING") {
          result.missing += 1;
        }

        return result;
      },
      {
        total: 0,
        verified: 0,
        pending: 0,
        missing: 0,
      }
    );
  }, [controls]);

  const filteredControls = useMemo(() => {
    const normalizedSearch = search
      .trim()
      .toLowerCase();

    return controls.filter((control) => {
      const title =
        control.control_name ??
        "Unnamed Control";

      const matchesSearch =
        normalizedSearch.length === 0 ||
        title
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        getEvidenceStatus(control) ===
          statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [controls, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading evidence...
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
              Evidence Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Compliance Evidence
            </h1>

            <p className="mt-3 max-w-2xl text-violet-100">
              Review evidence coverage, verification
              status and control readiness.
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:flex">
            <BadgeCheck size={32} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Evidence Controls"
          value={statistics.total}
          icon={FileCheck2}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Verified"
          value={statistics.verified}
          icon={CheckCircle2}
          style="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="Pending Review"
          value={statistics.pending}
          icon={CircleAlert}
          style="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Missing"
          value={statistics.missing}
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
              placeholder="Search evidence controls..."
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
            <option value="ALL">
              All statuses
            </option>

            <option value="VERIFIED">
              Verified
            </option>

            <option value="PENDING">
              Pending review
            </option>

            <option value="MISSING">
              Missing
            </option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Evidence Register
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredControls.length} of{" "}
              {controls.length} controls
            </p>
          </div>

          <BadgeCheck
            size={24}
            className="text-slate-400"
          />
        </div>

        <div className="p-6">
          {filteredControls.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <FileCheck2
                size={44}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {controls.length === 0
                  ? "No evidence controls found"
                  : "No matching evidence"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {controls.length === 0
                  ? "Assign frameworks and controls before adding evidence."
                  : "Change the search text or status filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">
              {filteredControls.map((control) => {
                const status =
                  getEvidenceStatus(control);

                const score =
                  control.compliance_score ??
                  control.score ??
                  0;

                return (
                  <EvidenceCard
                    key={control.id}
                    evidence={{
                      id: control.id,
                      title:
                        control.control_name ??
                        "Unnamed Control",
                      status,
                      score,
                    }}
                  />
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