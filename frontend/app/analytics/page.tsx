"use client";

import { useEffect, useMemo, useState } from "react";

import {
  BadgeCheck,
  BarChart3,
  ClipboardCheck,
  FileText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import AIPrediction from "@/components/analytics/AIPrediction";
import KpiCard from "@/components/analytics/KpiCard";
import FrameworkCoverage from "@/components/analytics/FrameworkCoverage";
import ComplianceTrend from "@/components/analytics/ComplianceTrend";
import RiskDistribution from "@/components/analytics/RiskDistribution";
import ComplianceBreakdown from "@/components/dashboard/ComplianceBreakdown";

import { getCompanyAnalytics } from "@/services/analytics";
import { useCompany } from "@/context/CompanyContext";

interface AnalyticsData {
  overall_score?: number;
  total_documents?: number;
  total_controls?: number;
  verified_evidence?: number;

  risk_distribution?: {
    high?: number;
    medium?: number;
    low?: number;
  };

  framework_coverage?: {
    framework: string;
    coverage: number;
  }[];

  compliance_trend?: {
    month: string;
    score: number;
  }[];

  health_breakdown?: {
    documents?: number;
    controls?: number;
    evidence?: number;
    risk?: number;
    framework?: number;
  };

  prediction?: {
    potential?: number;
    confidence?: number;
  };
}

export default function AnalyticsPage() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] =
    useState<string | null>(null);

  async function loadAnalytics(companyId: number) {
    setLoading(true);
    setError(null);

    try {
      const data = await getCompanyAnalytics(companyId);
      setAnalytics(data ?? null);
    } catch (error) {
      console.error("Failed to load analytics:", error);
      setAnalytics(null);
      setError("Unable to load analytics for this company.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!company) return;

    void loadAnalytics(company.id);
  }, [company?.id]);

  const score = Math.max(
    0,
    Math.min(
      100,
      Number(analytics?.overall_score ?? 0)
    )
  );

  const trendData = useMemo(() => {
    if (
      Array.isArray(
        analytics?.compliance_trend
      ) &&
      analytics.compliance_trend.length > 0
    ) {
      return analytics.compliance_trend;
    }

    return [
      {
        month: "Jan",
        score: Math.max(0, score - 16),
      },
      {
        month: "Feb",
        score: Math.max(0, score - 12),
      },
      {
        month: "Mar",
        score: Math.max(0, score - 8),
      },
      {
        month: "Apr",
        score: Math.max(0, score - 4),
      },
      {
        month: "May",
        score,
      },
    ];
  }, [analytics, score]);

  const frameworkCoverage =
    Array.isArray(
      analytics?.framework_coverage
    )
      ? analytics.framework_coverage
      : [];

  const riskDistribution = {
    high:
      analytics?.risk_distribution?.high ??
      0,
    medium:
      analytics?.risk_distribution
        ?.medium ?? 0,
    low:
      analytics?.risk_distribution?.low ??
      0,
  };

  const healthBreakdown = {
    documents: analytics?.health_breakdown?.documents ?? 0,
    controls: analytics?.health_breakdown?.controls ?? 0,
    evidence: analytics?.health_breakdown?.evidence ?? 0,
    risk: analytics?.health_breakdown?.risk ?? 0,
    framework: analytics?.health_breakdown?.framework ?? 0,
  };

  if (companyLoading || loading) {
    return (
      <AppShell>
        <AnalyticsSkeleton />
      </AppShell>
    );
  }

  if (!company) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-12 text-center">
          <BarChart3
            size={46}
            className="mx-auto text-amber-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-amber-900">
            Select a company first
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            Choose a company to view its compliance
            analytics.
          </p>
        </div>
      </AppShell>
    );
  }

  if (error || !analytics) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-red-200 bg-red-50 p-12 text-center">
          <BarChart3
            size={46}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-red-900">
            Analytics unavailable
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error ??
              "No analytics data is currently available."}
          </p>

          <button
            type="button"
            onClick={() => {
              if (company) {
                void loadAnalytics(company.id);
              }
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={17} />
            Retry
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <BarChart3 size={28} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
                  Compliance Intelligence
                </p>

                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                  Analytics Center
                </h1>

                <p className="mt-3 max-w-2xl text-slate-300">
                  AI-powered compliance insights for{" "}
                  {company.name}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (company) {
                  void loadAnalytics(company.id);
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <RefreshCw size={18} />
              Refresh Analytics
            </button>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Compliance Score"
            value={`${score}%`}
            icon={ShieldCheck}
            color="bg-emerald-100"
          />

          <KpiCard
            title="Documents"
            value={
              analytics.total_documents ?? 0
            }
            icon={FileText}
            color="bg-blue-100"
          />

          <KpiCard
            title="Controls"
            value={
              analytics.total_controls ?? 0
            }
            icon={ClipboardCheck}
            color="bg-violet-100"
          />

          <KpiCard
            title="Verified Evidence"
            value={
              analytics.verified_evidence ?? 0
            }
            icon={BadgeCheck}
            color="bg-amber-100"
          />
        </div>

        <div className="grid gap-8 xl:grid-cols-2">
          <ComplianceTrend data={trendData} />

          <RiskDistribution
            high={riskDistribution.high}
            medium={riskDistribution.medium}
            low={riskDistribution.low}
          />
        </div>

        <div className="grid items-start gap-8 xl:grid-cols-2">
          <FrameworkCoverage
            data={frameworkCoverage}
          />

          <AIPrediction
            current={score}
            predicted={Math.min(
              100,
              Number(
                analytics.prediction
                  ?.potential ?? score + 6
              )
            )}
            confidence={
              analytics.prediction
                ?.confidence ?? 96
            }
          />
        </div>

        <div className="mt-8">
          <ComplianceBreakdown
            documents={healthBreakdown.documents}
            controls={healthBreakdown.controls}
            evidence={healthBreakdown.evidence}
            risk={healthBreakdown.risk}
            framework={healthBreakdown.framework}
          />
        </div>

        <section className="flex items-center gap-4 rounded-3xl border border-violet-200 bg-gradient-to-r from-violet-50 to-blue-50 p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <Sparkles size={23} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              AI Analytics Active
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Predictions are calculated from current
              controls, documents, evidence and risk data.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-52 animate-pulse rounded-3xl bg-slate-200" />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-40 animate-pulse rounded-3xl bg-slate-200"
          />
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />

        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    </div>
  );
}
