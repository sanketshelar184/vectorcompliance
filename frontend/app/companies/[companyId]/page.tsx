"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  FileText,
  Plus,
  Sparkles,
} from "lucide-react";

import { useCompany } from "@/context/CompanyContext";

import KPIGrid from "@/components/companies/dashboard/KPIGrid";
import RiskDistribution from "@/components/companies/dashboard/RiskDistribution";
import RecentRisks from "@/components/companies/dashboard/RecentRisks";
import UpcomingAudits from "@/components/companies/dashboard/UpcomingAudits";
import FrameworkProgress from "@/components/companies/dashboard/FrameworkProgress";

import UploadDocumentModal from "@/components/documents/UploadDocumentModal";
import DocumentCard from "@/components/documents/DocumentCard";
import ChatBox from "@/components/chat/ChatBox";

import { getDocuments } from "@/services/document";
import { getCompanyFrameworks } from "@/services/company";
import { getRisks } from "@/services/risk";
import { getAudits } from "@/services/audit";

interface Document {
  id: number;
  filename: string;
  file_size: number;
  uploaded_at: string;
  summary?: string;
  compliance_score?: number;
  compliance_analysis?: string;
}

interface Framework {
  id: number;
  framework_name: string;
  progress: number;
}

interface Risk {
  id: number;
  title: string;
  severity?: string;
  status?: string;
}

interface Audit {
  id: number;
  title: string;
  scheduled_date?: string | null;
  status?: string;
}

interface FrameworkApiResponse {
  id: number;
  framework_name?: string;
  name?: string;
  progress?: number;
  compliance_score?: number;

  framework?: {
    name?: string;
    framework_name?: string;
  };
}

export default function CompanyWorkspace() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [documents, setDocuments] =
    useState<Document[]>([]);

  const [frameworks, setFrameworks] =
    useState<Framework[]>([]);

  const [risks, setRisks] =
    useState<Risk[]>([]);

  const [audits, setAudits] =
    useState<Audit[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [
    documentsLoading,
    setDocumentsLoading,
  ] = useState(false);

  const [uploadOpen, setUploadOpen] =
    useState(false);

  useEffect(() => {
    if (!company) {
      setDocuments([]);
      setFrameworks([]);
      setRisks([]);
      setAudits([]);
      setLoading(false);

      return;
    }

    loadWorkspace();
  }, [company]);

  async function loadWorkspace() {
    if (!company) return;

    setLoading(true);

    const [
      documentResult,
      frameworkResult,
      riskResult,
      auditResult,
    ] = await Promise.allSettled([
      getDocuments(company.id),
      getCompanyFrameworks(company.id),
      getRisks(company.id),
      getAudits(company.id),
    ]);

    const documentData =
      documentResult.status === "fulfilled"
        ? documentResult.value
        : [];

    const frameworkData =
      frameworkResult.status === "fulfilled"
        ? frameworkResult.value
        : [];

    const riskData =
      riskResult.status === "fulfilled"
        ? riskResult.value
        : [];

    const auditData =
      auditResult.status === "fulfilled"
        ? auditResult.value
        : [];

    if (documentResult.status === "rejected") {
      console.error(
        "Failed to load documents:",
        documentResult.reason
      );
    }

    if (frameworkResult.status === "rejected") {
      console.warn(
        "No frameworks assigned to this company yet:",
        frameworkResult.reason
      );
    }

    if (riskResult.status === "rejected") {
      console.error(
        "Failed to load risks:",
        riskResult.reason
      );
    }

    if (auditResult.status === "rejected") {
      console.error(
        "Failed to load audits:",
        auditResult.reason
      );
    }

    setDocuments(
      Array.isArray(documentData)
        ? documentData
        : []
    );

    setRisks(
      Array.isArray(riskData)
        ? riskData
        : []
    );

    setAudits(
      Array.isArray(auditData)
        ? auditData
        : []
    );

    const normalizedFrameworks =
      Array.isArray(frameworkData)
        ? frameworkData.map(
            (
              item: FrameworkApiResponse
            ) => {
              const rawProgress =
                item.progress ??
                item.compliance_score ??
                0;

              return {
                id: item.id,

                framework_name:
                  item.framework_name ??
                  item.name ??
                  item.framework
                    ?.framework_name ??
                  item.framework?.name ??
                  "Compliance Framework",

                progress: Math.max(
                  0,
                  Math.min(
                    100,
                    Number(rawProgress)
                  )
                ),
              };
            }
          )
        : [];

    setFrameworks(normalizedFrameworks);
    setLoading(false);
  }

  async function loadDocuments() {
    if (!company) return;

    setDocumentsLoading(true);

    try {
      const data = await getDocuments(
        company.id
      );

      setDocuments(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Failed to load documents:",
        error
      );
    } finally {
      setDocumentsLoading(false);
    }
  }

  const riskCounts = useMemo(() => {
    return risks.reduce(
      (counts, risk) => {
        const severity = (
          risk.severity ?? "LOW"
        )
          .trim()
          .toUpperCase();

        if (
          severity === "HIGH" ||
          severity === "CRITICAL"
        ) {
          counts.high += 1;
        } else if (
          severity === "MEDIUM"
        ) {
          counts.medium += 1;
        } else {
          counts.low += 1;
        }

        return counts;
      },
      {
        high: 0,
        medium: 0,
        low: 0,
      }
    );
  }, [risks]);

  const openRisks = useMemo(() => {
    return risks.filter((risk) => {
      const status = (
        risk.status ?? "OPEN"
      )
        .trim()
        .toUpperCase();

      return ![
        "CLOSED",
        "RESOLVED",
        "ACCEPTED",
      ].includes(status);
    }).length;
  }, [risks]);

  const companyDetails = company as {
    name?: string;
    company_name?: string;
  } | null;

  const companyName =
    companyDetails?.name ??
    companyDetails?.company_name ??
    "Company Workspace";

  if (companyLoading) {
    return (
      <LoadingWorkspace message="Loading company workspace..." />
    );
  }

  if (!company) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-10 text-center">
        <Building2
          size={44}
          className="mx-auto text-amber-500"
        />

        <h2 className="mt-4 text-xl font-bold text-amber-900">
          No company selected
        </h2>

        <p className="mt-2 text-sm text-amber-700">
          Select or create a company to open
          its workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full overflow-x-hidden">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-xl lg:p-7">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
              <Building2 size={28} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                Company Workspace
              </p>

              <h1 className="mt-2 break-words text-3xl font-bold sm:text-4xl">
                {companyName}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Monitor compliance performance,
                documents, risks, frameworks and
                audits from one workspace.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setUploadOpen(true)
            }
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50 sm:w-auto"
          >
            <Plus size={19} />
            Upload Document
          </button>
        </div>
      </section>

      <UploadDocumentModal
        open={uploadOpen}
        companyId={company.id}
        onClose={() =>
          setUploadOpen(false)
        }
        onUploaded={async () => {
          setUploadOpen(false);
          await loadDocuments();
        }}
      />

      {loading ? (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading compliance data...
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 min-w-0">
            <KPIGrid
              documents={documents.length}
              frameworks={frameworks.length}
              risks={openRisks}
              audits={audits.length}
            />
          </div>

          <div className="mt-6 grid min-w-0 items-start gap-6 xl:grid-cols-2">
            <div className="min-w-0">
              <FrameworkProgress
                frameworks={frameworks}
              />
            </div>

            <div className="min-w-0">
              <RiskDistribution
                high={riskCounts.high}
                medium={riskCounts.medium}
                low={riskCounts.low}
              />
            </div>
          </div>

          <div className="mt-6 grid min-w-0 items-start gap-6 xl:grid-cols-2">
            <div className="min-w-0">
              <RecentRisks risks={risks} />
            </div>

            <div className="min-w-0">
              <UpcomingAudits
                audits={audits}
              />
            </div>
          </div>

          <section className="mt-6 min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                  <FileText size={23} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-slate-900">
                    Compliance Documents
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {documents.length} document
                    {documents.length === 1
                      ? ""
                      : "s"}{" "}
                    uploaded
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setUploadOpen(true)
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
              >
                <Plus size={17} />
                Add Document
              </button>
            </div>

            <div className="p-5">
              {documentsLoading && (
                <div className="py-10 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

                  <p className="mt-3 text-sm text-slate-500">
                    Refreshing documents...
                  </p>
                </div>
              )}

              {!documentsLoading &&
                documents.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center sm:p-10">
                    <FileText
                      size={42}
                      className="mx-auto text-slate-300"
                    />

                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      No documents uploaded
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Upload your first compliance
                      document to begin AI analysis.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setUploadOpen(true)
                      }
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Plus size={17} />
                      Upload Document
                    </button>
                  </div>
                )}

              {!documentsLoading &&
                documents.length > 0 && (
                  <div className="min-w-0 space-y-4">
                    {documents.map(
                      (document) => (
                        <DocumentCard
                          key={document.id}
                          document={document}
                          onDelete={
                            loadDocuments
                          }
                        />
                      )
                    )}
                  </div>
                )}
            </div>
          </section>

          <section className="mt-6 min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="flex items-center gap-4 border-b border-slate-200 bg-gradient-to-r from-violet-50 to-blue-50 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <Sparkles size={23} />
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-bold text-slate-900">
                  AI Compliance Assistant
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Ask questions about company
                  documents and compliance posture.
                </p>
              </div>
            </div>

            <div className="min-w-0 p-5">
              <ChatBox
                companyId={company.id}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function LoadingWorkspace({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex min-h-[420px] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

        <p className="mt-4 text-sm font-medium text-slate-500">
          {message}
        </p>
      </div>
    </div>
  );
}