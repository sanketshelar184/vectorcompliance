"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  AlertTriangle,
  Building2,
  Clock3,
  Download,
  FileBarChart,
  FileText,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import RiskPieChart from "@/components/reports/RiskPieChart";
import ComplianceSummary from "@/components/reports/ComplianceSummary";
import Recommendations from "@/components/reports/Recommendations";
import ReportStatCard from "@/components/reports/ReportStatCard";
import { stripMarkdown } from "@/lib/text";

import { useCompany } from "@/context/CompanyContext";

import {
  downloadCompanyReport,
  getCompanyReport,
} from "@/services/report";

interface Report {
  company?: string;
  total_documents?: number;
  total_controls?: number;
  verified_evidence?: number;
  pending_evidence?: number;
  overall_score?: number;
  grade?: string;
  executive_summary?: string;

  risks?: {
    high?: number;
    medium?: number;
    low?: number;
  };

  recommendations?: string[];
}

export default function ReportsPage() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [report, setReport] =
    useState<Report | null>(null);

  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);
  const [downloadError, setDownloadError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!company) {
      setReport(null);
      setLoading(false);
      return;
    }

    loadReport();
  }, [company]);

  async function loadReport() {
    if (!company) return;

    setLoading(true);
    setError(null);

    try {
      const data =
        await getCompanyReport(company.id);

      setReport(data ?? null);
    } catch (error) {
      console.error(
        "Failed to load report:",
        error
      );

      setReport(null);
      setError(
        "Unable to load the company report."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (!company) return;

    setDownloading(true);
    setDownloadError(null);

    try {
      const blob =
        await downloadCompanyReport(company.id);

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download = `${
        company.name ?? "company"
      }-compliance-report.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to download report.";

      setDownloadError(message);
      console.error(
        "Failed to download report:",
        error
      );
    } finally {
      setDownloading(false);
    }
  }

  if (companyLoading || loading) {
    return (
      <AppShell>
        <div className="flex min-h-[420px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading compliance report...
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!company) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-12 text-center">
          <Building2
            size={46}
            className="mx-auto text-amber-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-amber-900">
            Select a company first
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            Choose a company to generate its
            compliance report.
          </p>
        </div>
      </AppShell>
    );
  }

  if (error || !report) {
    return (
      <AppShell>
        <div className="rounded-3xl border border-red-200 bg-red-50 p-12 text-center">
          <AlertTriangle
            size={46}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-red-900">
            Report unavailable
          </h2>

          <p className="mt-2 text-sm text-red-700">
            {error ??
              "No report data is currently available."}
          </p>

          <button
            type="button"
            onClick={loadReport}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={17} />
            Retry
          </button>
        </div>
      </AppShell>
    );
  }

  const high = report.risks?.high ?? 0;
  const medium = report.risks?.medium ?? 0;
  const low = report.risks?.low ?? 0;

  const score = Math.max(
    0,
    Math.min(
      100,
      Number(report.overall_score ?? 0)
    )
  );

  const recommendations =
    Array.isArray(report.recommendations)
      ? report.recommendations
      : [];

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <FileBarChart size={28} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
                  Executive Reporting
                </p>

                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                  Compliance Reports
                </h1>

                <p className="mt-3 max-w-2xl text-slate-300">
                  Executive compliance overview for{" "}
                  {report.company ??
                    company.name}.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloading ? (
                <RefreshCw
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Download size={18} />
              )}

              {downloading
                ? "Preparing PDF..."
                : "Download PDF"}
          </button>
        </div>
        {downloadError && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
            <p className="font-medium">{downloadError}</p>

            <div className="mt-3">
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                Upgrade plan
              </Link>
            </div>
          </div>
        )}
      </section>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <ReportStatCard
            title="Documents"
            value={report.total_documents ?? 0}
            icon={FileText}
          />

          <ReportStatCard
            title="Controls"
            value={report.total_controls ?? 0}
            icon={ShieldCheck}
          />

          <ReportStatCard
            title="Verified Evidence"
            value={report.verified_evidence ?? 0}
            icon={Building2}
          />

          <ReportStatCard
            title="Pending Evidence"
            value={report.pending_evidence ?? 0}
            icon={Clock3}
          />
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Overall Compliance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Current organization readiness
              </p>
            </div>

            <div className="text-right">
              <p className="text-4xl font-bold text-indigo-700">
                {score}%
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-500">
                Grade {report.grade ?? "N/A"}
              </p>
            </div>
          </div>

          <div className="p-6">
            <div className="h-4 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600"
                style={{
                  width: `${score}%`,
                }}
              />
            </div>
          </div>
        </section>

        <div className="grid items-start gap-8 xl:grid-cols-2">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="border-b border-slate-200 bg-slate-50 p-6">
              <h2 className="text-xl font-bold text-slate-900">
                Risk Distribution
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Current organizational risk profile
              </p>
            </div>

            <div className="p-6">
              <RiskPieChart
                high={high}
                medium={medium}
                low={low}
              />
            </div>
          </section>

          <ComplianceSummary
            high={high}
            medium={medium}
            low={low}
          />
        </div>

        {report.executive_summary && (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
            <h2 className="text-xl font-bold text-slate-900">
              Executive Summary
            </h2>

            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600">
              {stripMarkdown(report.executive_summary)}
            </p>
          </section>
        )}

        <Recommendations
          recommendations={recommendations}
        />
      </div>
    </AppShell>
  );
}
