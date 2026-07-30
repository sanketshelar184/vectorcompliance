"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import AppShell from "@/components/layout/AppShell";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";

import CreateFindingModal from "@/components/audits/CreateFindingModal";
import EditFindingModal from "@/components/audits/EditFindingModal";

import {
  getAudit,
  getFindings,
  createFinding,
  updateFinding,
  deleteFinding,
} from "@/services/audit";

interface Audit {
  id: number;
  title: string;
  description?: string;
  audit_type: string;
  status: string;
  scheduled_date?: string;
}

interface Finding {
  id: number;
  title: string;
  description?: string;
  severity: string;
  status: string;
  recommendation?: string;
}

export default function AuditDetailsPage() {
  const params = useParams();

  const auditId = Number(params.id);

  const [loading, setLoading] = useState(true);

  const [audit, setAudit] =
    useState<Audit | null>(null);

  const [findings, setFindings] =
    useState<Finding[]>([]);

  const [createOpen, setCreateOpen] =
    useState(false);

  const [editOpen, setEditOpen] =
    useState(false);

  const [selectedFinding, setSelectedFinding] =
    useState<Finding | null>(null);

  useEffect(() => {
    loadAudit();
  }, []);

  async function loadAudit() {
    try {
      const auditData = await getAudit(auditId);

      setAudit(auditData);

      const findingData =
        await getFindings(auditId);

      setFindings(findingData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateFinding(data: {
    title: string;
    description: string;
    severity: string;
    recommendation: string;
  }) {
    try {
      await createFinding({
        ...data,
        audit_id: auditId,
      });

      setCreateOpen(false);

      await loadAudit();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleEditFinding(
    id: number,
    data: {
      title: string;
      description: string;
      severity: string;
      recommendation: string;
    }
  ) {
    try {
      await updateFinding(id, data);

      setEditOpen(false);

      setSelectedFinding(null);

      await loadAudit();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDeleteFinding(id: number) {
    if (!confirm("Delete this finding?")) return;

    try {
      await deleteFinding(id);

      await loadAudit();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleStatusChange(
    findingId: number,
    status: string
  ) {
    try {
      await updateFinding(findingId, {
        status,
      });

      await loadAudit();
    } catch (err) {
      console.error(err);
    }
  }

  function badgeColor(severity: string) {
    switch (severity) {
      case "CRITICAL":
        return "bg-red-600 text-white";

      case "HIGH":
        return "bg-red-100 text-red-700";

      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-green-100 text-green-700";
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="p-10">
          Loading...
        </div>
      </AppShell>
    );
  }

  if (!audit) {
    return (
      <AppShell>
        <div className="p-10">
          Audit not found.
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>

    <PageHeader
      title={audit.title}
      subtitle="Audit Details"
    />

    <SectionCard title="Audit Information">

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

        <div>

          <p className="text-sm text-gray-500">
            Audit Type
          </p>

          <p className="mt-1 font-semibold">
            {audit.audit_type}
          </p>

        </div>

        <div>

          <p className="text-sm text-gray-500">
            Status
          </p>

          <p className="mt-1 font-semibold">
            {audit.status}
          </p>

        </div>

        <div>

          <p className="text-sm text-gray-500">
            Scheduled Date
          </p>

          <p className="mt-1 font-semibold">
            {audit.scheduled_date ?? "-"}
          </p>

        </div>

      </div>

    </SectionCard>

    <div className="mt-8 flex items-center justify-between">

      <h2 className="text-2xl font-bold">
        Audit Findings
      </h2>

      <button
        onClick={() => setCreateOpen(true)}
        className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
      >
        + Add Finding
      </button>

    </div>

    <SectionCard title="">

      {findings.length === 0 ? (

        <p className="text-gray-500">
          No findings available.
        </p>

      ) : (

        <div className="space-y-5">

          {findings.map((finding) => (

            <div
              key={finding.id}
              className="rounded-xl border p-6"
            >

              <div className="flex items-start justify-between">

                <div>

                  <h3 className="text-lg font-semibold">
                    {finding.title}
                  </h3>

                  <p className="mt-2 text-gray-600">
                    {finding.description || "No description"}
                  </p>

                </div>

                <div className="flex gap-2">

                  <span
                    className={`rounded-full px-3 py-1 text-sm ${badgeColor(
                      finding.severity
                    )}`}
                  >
                    {finding.severity}
                  </span>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                    {finding.status}
                  </span>

                </div>

              </div>

              <div className="mt-5">

                <span className="font-semibold">
                  Recommendation:
                </span>

                <p className="mt-1 text-gray-600">
                  {finding.recommendation ?? "-"}
                </p>

              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">

                <select
                  value={finding.status}
                  onChange={(e) =>
                    handleStatusChange(
                      finding.id,
                      e.target.value
                    )
                  }
                  className="rounded-lg border px-3 py-2"
                >
                  <option value="OPEN">
                    OPEN
                  </option>

                  <option value="IN_PROGRESS">
                    IN PROGRESS
                  </option>

                  <option value="RESOLVED">
                    RESOLVED
                  </option>

                  <option value="ACCEPTED">
                    ACCEPTED
                  </option>

                </select>

                <button
                  onClick={() => {
                    setSelectedFinding(finding);
                    setEditOpen(true);
                  }}
                  className="rounded-lg border px-4 py-2 hover:bg-slate-50"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    handleDeleteFinding(finding.id)
                  }
                  className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Delete
                </button>

              </div>

            </div>

          ))}

        </div>

      )}

    </SectionCard>
    <CreateFindingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateFinding}
      />

      <EditFindingModal
        open={editOpen}
        finding={selectedFinding}
        onClose={() => {
          setEditOpen(false);
          setSelectedFinding(null);
        }}
        onSave={handleEditFinding}
      />

    </AppShell>
  );
}