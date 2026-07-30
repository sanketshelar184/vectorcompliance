"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { getCompanyControl } from "@/services/companyControl";

import ControlHeader from "@/components/company-controls/ControlHeader";
import ControlStats from "@/components/company-controls/ControlStats";
import AIAnalysisCard from "@/components/company-controls/AIAnalysisCard";
import EvidenceList from "@/components/company-controls/EvidenceList";
import Timeline from "@/components/company-controls/Timeline";
import EvidenceSummaryCard from "@/components/evidence/EvidenceSummaryCard";
import EvidenceVerificationCard from "@/components/evidence/EvidenceVerificationCard";
import EvidenceConfidenceBar from "@/components/evidence/EvidenceConfidenceBar";
import EvidenceRecommendationCard from "@/components/evidence/EvidenceRecommendationCard";

export default function CompanyControlDetailsPage() {
  const params = useParams();

  const companyControlId = Number(
    params.companyControlId
  );

  const [control, setControl] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadControl();
  }, []);

  async function loadControl() {
    try {
      const data = await getCompanyControl(
        companyControlId
      );

      setControl(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="text-slate-500">
            Loading Control...
          </p>
        </div>
      </div>
    );
  }

  if (!control) {
    return (
      <div className="rounded-3xl border bg-white p-16 text-center shadow-sm">
        <h2 className="text-2xl font-bold">
          Control Not Found
        </h2>

        <p className="mt-3 text-slate-500">
          This company control does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      <ControlHeader control={control} />

      <ControlStats control={control} />

      <div className="grid gap-8 xl:grid-cols-3">

      <div className="space-y-8 xl:col-span-2">

      <AIAnalysisCard control={control} />

      <EvidenceSummaryCard
          summary={control.ai_summary}
      />


      <EvidenceVerificationCard
        verified={control.status === "COMPLIANT"}
        confidence={control.ai_confidence}
      />

      <EvidenceConfidenceBar
        confidence={control.ai_confidence}
      />

      <EvidenceRecommendationCard
        recommendations={
          control.ai_recommendations
            ? control.ai_recommendations.split("\n")
            : []
        }
      />

      <EvidenceList
        evidences={control.evidences ?? []}
      />

      <EvidenceConfidenceBar
        evidences={control.evidences ?? []}
      />

      <EvidenceRecommendationCard
        evidences={control.evidences ?? []}
      />

      <EvidenceList
        evidences={control.evidences ?? []}
      />

      </div>

        <Timeline
          createdAt={control.created_at}
          evidenceCount={
            control.evidence_count ?? 0
          }
          status={control.status}
        />

      </div>

    </div>
  );
}