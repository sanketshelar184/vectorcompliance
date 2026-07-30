"use client";

import { useEffect, useMemo, useState } from "react";

import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import CreateAuditModal from "@/components/audits/CreateAuditModal";
import EditAuditModal from "@/components/audits/EditAuditModal";

import {
  getAudits,
  createAudit,
  updateAudit,
  deleteAudit,
} from "@/services/audit";

import { useCompany } from "@/context/CompanyContext";

interface Audit {
  id: number;
  title: string;
  description?: string;
  audit_type: string;
  status: string;
  scheduled_date?: string;
}

interface AuditFormData {
  title: string;
  description: string;
  audit_type: string;
  scheduled_date: string;
}

type StatusFilter =
  | "ALL"
  | "PLANNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

const statusStyles: Record<string, string> = {
  PLANNED: "bg-blue-100 text-blue-700",
  SCHEDULED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

const auditTypeStyles: Record<string, string> = {
  INTERNAL: "bg-violet-100 text-violet-700",
  EXTERNAL: "bg-cyan-100 text-cyan-700",
  REGULATORY: "bg-orange-100 text-orange-700",
};

export default function AuditsPage() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(false);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [editOpen, setEditOpen] =
    useState(false);

  const [selectedAudit, setSelectedAudit] =
    useState<Audit | null>(null);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!company) {
      setAudits([]);
      setLoading(false);
      return;
    }

    loadAudits();
  }, [company]);

  async function loadAudits() {
    if (!company) return;

    setLoading(true);

    try {
      const data = await getAudits(company.id);

      setAudits(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Failed to load audits:",
        error
      );

      setAudits([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(
    data: AuditFormData
  ) {
    if (!company) return;

    try {
      await createAudit({
        ...data,
        company_id: company.id,
      });

      setCreateOpen(false);
      await loadAudits();
    } catch (error) {
      console.error(
        "Failed to create audit:",
        error
      );

      throw error;
    }
  }

  async function handleEdit(
    id: number,
    data: AuditFormData
  ) {
    try {
      await updateAudit(id, data);

      setEditOpen(false);
      setSelectedAudit(null);

      await loadAudits();
    } catch (error) {
      console.error(
        "Failed to update audit:",
        error
      );

      throw error;
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this audit?"
    );

    if (!confirmed) return;

    try {
      await deleteAudit(id);
      await loadAudits();
    } catch (error) {
      console.error(
        "Failed to delete audit:",
        error
      );
    }
  }

  function normalizeStatus(status?: string) {
    const normalized = (
      status ?? "PLANNED"
    )
      .trim()
      .toUpperCase()
      .replaceAll(" ", "_");

    return normalized === "SCHEDULED"
      ? "PLANNED"
      : normalized;
  }

  const statistics = useMemo(() => {
    return audits.reduce(
      (result, audit) => {
        const status =
          normalizeStatus(audit.status);

        result.total += 1;

        if (status === "PLANNED") {
          result.planned += 1;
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
        planned: 0,
        inProgress: 0,
        completed: 0,
      }
    );
  }, [audits]);

  const filteredAudits = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    return audits.filter((audit) => {
      const status =
        normalizeStatus(audit.status);

      const matchesSearch =
        query.length === 0 ||
        audit.title
          .toLowerCase()
          .includes(query) ||
        (audit.description ?? "")
          .toLowerCase()
          .includes(query) ||
        audit.audit_type
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [audits, search, statusFilter]);

  if (companyLoading) {
    return (
      <AppShell>
        <LoadingState />
      </AppShell>
    );
  }

  if (!company) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-12 text-center">
          <ClipboardCheck
            size={46}
            className="mx-auto text-amber-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-amber-900">
            Select a company first
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            Choose a company before managing audits.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <ClipboardCheck size={28} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
                  Audit Management
                </p>

                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                  Compliance Audits
                </h1>

                <p className="mt-3 max-w-2xl text-slate-300">
                  Schedule and monitor audits for{" "}
                  {company.name}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              <Plus size={18} />
              Schedule Audit
            </button>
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
            title="Planned"
            value={statistics.planned}
            icon={CalendarDays}
            style="bg-violet-100 text-violet-700"
          />

          <StatCard
            title="In Progress"
            value={statistics.inProgress}
            icon={Clock3}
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

              <option value="PLANNED">
                Planned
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

            <button
              type="button"
              onClick={loadAudits}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={
                  loading ? "animate-spin" : ""
                }
              />

              Refresh
            </button>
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
            {loading ? (
              <LoadingState compact />
            ) : filteredAudits.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
                <ClipboardCheck
                  size={44}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {audits.length === 0
                    ? "No audits scheduled"
                    : "No matching audits"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {audits.length === 0
                    ? "Schedule your first compliance audit."
                    : "Change the search text or status filter."}
                </p>

                {audits.length === 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCreateOpen(true)
                    }
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                  >
                    <Plus size={17} />
                    Schedule Audit
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredAudits.map((audit) => {
                  const status =
                    normalizeStatus(audit.status);

                  const auditType = audit.audit_type
                    .trim()
                    .toUpperCase()
                    .replaceAll(" ", "_");

                  return (
                    <div
                      key={audit.id}
                      className="group rounded-3xl border border-slate-200 p-6 transition-all hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                            <CalendarDays size={22} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-slate-900">
                              {audit.title}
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

                      <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Audit Type
                          </p>

                          <span
                            className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                              auditTypeStyles[auditType] ??
                              "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {auditType.replaceAll("_", " ")}
                          </span>
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Scheduled Date
                          </p>

                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            {audit.scheduled_date
                              ? new Date(
                                  audit.scheduled_date
                                ).toLocaleDateString()
                              : "No date assigned"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAudit(audit);
                            setEditOpen(true);
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(audit.id)
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <CreateAuditModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreate}
        />

        <EditAuditModal
          open={editOpen}
          audit={selectedAudit}
          onClose={() => {
            setEditOpen(false);
            setSelectedAudit(null);
          }}
          onSave={handleEdit}
        />
      </div>
    </AppShell>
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

function LoadingState({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-center ${
        compact ? "py-14" : "min-h-[420px]"
      }`}
    >
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />

        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading audits...
        </p>
      </div>
    </div>
  );
}