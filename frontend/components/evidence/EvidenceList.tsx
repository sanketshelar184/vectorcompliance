"use client";

import { useEffect, useState } from "react";

import {
  getControlEvidence,
  deleteEvidence,
} from "@/services/evidence";

import EvidenceCard from "./EvidenceCard";

interface Props {
  companyControlId: number;
}

export default function EvidenceList({
  companyControlId,
}: Props) {
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvidence();
  }, [companyControlId]);

  async function loadEvidence() {
    try {
      const data = await getControlEvidence(
        companyControlId
      );

      setEvidence(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this evidence?")) {
      return;
    }

    try {
      await deleteEvidence(id);
      loadEvidence();
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        Loading evidence...
      </div>
    );
  }

  if (evidence.length === 0) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        <h2 className="text-xl font-semibold">
          No Evidence Uploaded
        </h2>

        <p className="mt-2 text-slate-500">
          Upload evidence for this control.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {evidence.map((item) => (
        <EvidenceCard
          key={item.id}
          evidence={item}
          onDelete={() =>
            handleDelete(item.id)
          }
        />
      ))}
    </div>
  );
}