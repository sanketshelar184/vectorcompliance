"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  AlertTriangle,
  BadgeCheck,
  Download,
  FileBarChart,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  downloadCompanyReport,
  getCompanyReport,
} from "@/services/report";
import { stripMarkdown } from "@/lib/text";

interface CompanyReport {
  company?: string;
  overall_score?: number;
  grade?: string;
  verified_evidence?: number;
  pending_evidence?: number;
  executive_summary?: string;
  recommendations?: string[];
  high_risk?: number;
}

export default function ReportsPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [report, setReport] =
    useState<CompanyReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] =
    useState(false);
  const [downloadError, setDownloadError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!companyId) return;

    loadReport();
  }, [companyId]);

  async function loadReport() {
    setLoading(true);

    try {
      const data = await getCompanyReport(companyId);

      setReport(data);
    } catch (error) {
      console.error(
        "Failed to load company report:",
        error
      );

      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    setDownloading(true);
    setDownloadError(null);

    try {
      const blob = await downloadCompanyReport(companyId);

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;
      link.download =
        "compliance-report.pdf";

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

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Generating AI compliance report...
          </p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-12 text-center">
        <AlertTriangle
          size={44}
          className="mx-auto text-red-500"
        />

        <h2 className="mt-4 text-xl font-bold text-red-900">
          Report unavailable
        </h2>

        <p className="mt-2 text-sm text-red-700">
          The compliance report could not be loaded.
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
    );
  }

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
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-200">
              AI Reporting
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Executive Compliance Report
            </h1>

            <p className="mt-3 text-violet-100">
              {report.company ??
                "Company compliance overview"}
            </p>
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

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overall Score"
          value={`${score}%`}
          icon={ShieldCheck}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Compliance Grade"
          value={report.grade ?? "N/A"}
          icon={FileBarChart}
          style="bg-violet-100 text-violet-700"
        />

        <StatCard
          title="Verified Evidence"
          value={report.verified_evidence ?? 0}
          icon={BadgeCheck}
          style="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="Pending Evidence"
          value={report.pending_evidence ?? 0}
          icon={AlertTriangle}
          style="bg-amber-100 text-amber-700"
        />
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Compliance Score
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Overall organization readiness
            </p>
          </div>

          <span className="text-3xl font-bold text-indigo-700">
            {score}%
          </span>
        </div>

        <div className="p-6">
          <div className="h-4 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600 transition-all duration-700"
              style={{
                width: `${score}%`,
              }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
            <span>0%</span>
            <span>Target: 100%</span>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <Sparkles size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Executive Summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                AI-generated compliance overview
              </p>
            </div>
          </div>

          <div className="p-6">
            <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
              {report.executive_summary
                ? stripMarkdown(report.executive_summary)
                : "No executive summary is available."}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-4 border-b border-slate-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Lightbulb size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                AI Recommendations
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Suggested priority actions
              </p>
            </div>
          </div>

          <div className="space-y-4 p-6">
            {recommendations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Lightbulb
                  size={38}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm text-slate-500">
                  No recommendations available.
                </p>
              </div>
            ) : (
              recommendations.map(
                (recommendation, index) => (
                  <div
                    key={`${recommendation}-${index}`}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white hover:shadow-md"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                      {index + 1}
                    </div>

                    <p className="text-sm leading-6 text-slate-600">
                      {recommendation}
                    </p>
                  </div>
                )
              )
            )}
          </div>
        </section>
      </div>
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
  value: number | string;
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
