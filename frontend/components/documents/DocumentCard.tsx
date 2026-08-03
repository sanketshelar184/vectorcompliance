"use client";

import { useMemo, useState } from "react";

import {
  Bot,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  HardDrive,
  Lightbulb,
  MessageCircle,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import { getToken } from "@/lib/auth";
import { getApiBaseUrl } from "@/lib/api-base";
import { deleteDocument } from "@/services/document";
import DocumentChatModal from "@/components/chat/DocumentChatModal";

const API_URL = getApiBaseUrl();

interface ComplianceAnalysis {
  score?: number;
  risk_level?: string;
  passed_controls?: string[];
  missing_controls?: string[];
  strengths?: string[];
  missing?: string[];
  recommendations?: string[];
}

interface DocumentData {
  id: number;
  company_id?: number;
  filename: string;
  file_size?: number;
  uploaded_at?: string;
  created_at?: string;
  summary?: string;
  keywords?: string;
  document_type?: string;
  compliance_score?: number;
  compliance_analysis?: string;
}

interface Props {
  document: DocumentData;
  onDelete: () => void | Promise<void>;
}

export default function DocumentCard({
  document,
  onDelete,
}: Props) {
  const [showChat, setShowChat] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const analysis = useMemo(() => {
    if (!document.compliance_analysis) {
      return null;
    }

    try {
      return JSON.parse(
        document.compliance_analysis
      ) as ComplianceAnalysis;
    } catch (error) {
      console.error(
        "Invalid compliance analysis:",
        error
      );

      return null;
    }
  }, [document.compliance_analysis]);

  const score = Math.max(
    0,
    Math.min(
      100,
      Number(
        document.compliance_score ??
          analysis?.score ??
          0
      )
    )
  );

  const normalizedRisk = (
    analysis?.risk_level ??
    getRiskFromScore(score)
  )
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");

  const passedControls =
    analysis?.passed_controls ??
    analysis?.strengths ??
    [];

  const missingControls =
    analysis?.missing_controls ??
    analysis?.missing ??
    [];

  const recommendations =
    analysis?.recommendations ?? [];

  const keywords = document.keywords
    ? document.keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean)
    : [];

  const uploadedDate =
    document.uploaded_at ??
    document.created_at;

  async function handleViewPdf() {
    const token = getToken();

    if (!token) {
      setError("Please log in again to view this PDF.");
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/documents/view/${document.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        setError("Your session expired. Please log in again.");
        return;
      }

      if (!response.ok) {
        const responseText = await response.text();
        let message =
          responseText || "Unable to load the PDF.";

        try {
          const data = JSON.parse(responseText) as {
            detail?: string;
            message?: string;
          };
          message =
            data.detail || data.message || message;
        } catch {
          // Preserve plain-text API errors.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 60_000);
    } catch (viewError) {
      console.error("Failed to open PDF:", viewError);
      setError(
        viewError instanceof Error
          ? viewError.message
          : "Unable to open the PDF right now."
      );
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${document.filename}"?`
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      await deleteDocument(document.id);
      await onDelete();
    } catch (error) {
      console.error(
        "Failed to delete document:",
        error
      );

      setError(
        error instanceof Error && error.message
          ? error.message
          : "Unable to delete this document."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="border-b border-slate-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <FileText size={27} />
              </div>

              <div className="min-w-0">
                <h2 className="break-words text-xl font-bold text-slate-900">
                  {document.filename}
                </h2>

                <div className="mt-3 flex flex-wrap gap-2">
                  <MetadataBadge
                    icon={ShieldCheck}
                    text={
                      document.document_type ??
                      "Compliance Document"
                    }
                  />

                  <MetadataBadge
                    icon={CalendarDays}
                    text={
                      uploadedDate
                        ? new Date(
                            uploadedDate
                          ).toLocaleDateString()
                        : "Unknown date"
                    }
                  />

                  <MetadataBadge
                    icon={HardDrive}
                    text={formatBytes(
                      document.file_size ?? 0
                    )}
                  />
                </div>
              </div>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-bold ${getRiskStyle(
                normalizedRisk
              )}`}
            >
              {formatLabel(normalizedRisk)} Risk
            </span>
          </div>
        </div>

        <div className="space-y-7 p-6">
          <section>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Compliance Score
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  AI-generated document assessment
                </p>
              </div>

              <span
                className={`text-2xl font-bold ${getScoreTextStyle(
                  score
                )}`}
              >
                {score}/100
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${getScoreBarStyle(
                  score
                )}`}
                style={{
                  width: `${score}%`,
                }}
              />
            </div>
          </section>

          {document.summary && (
            <section className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <Bot size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-blue-900">
                    AI Summary
                  </h3>

                  <p className="text-xs text-blue-600">
                    Key content extracted from the
                    document
                  </p>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {document.summary}
              </p>
            </section>
          )}

          {keywords.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-slate-900">
                Keywords
              </h3>

              <div className="mt-3 flex flex-wrap gap-2">
                {keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </section>
          )}

          {analysis && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Compliance Analysis
                  </h3>

                  <p className="text-xs text-slate-500">
                    Controls and recommendations
                    identified by AI
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 xl:grid-cols-3">
                <AnalysisSection
                  title="Passed Controls"
                  items={passedControls}
                  emptyText="No passed controls detected."
                  icon={CheckCircle2}
                  style="border-emerald-200 bg-emerald-50 text-emerald-700"
                />

                <AnalysisSection
                  title="Missing Controls"
                  items={missingControls}
                  emptyText="No missing controls detected."
                  icon={TriangleAlert}
                  style="border-red-200 bg-red-50 text-red-700"
                />

                <AnalysisSection
                  title="Recommendations"
                  items={recommendations}
                  emptyText="No recommendations available."
                  icon={Lightbulb}
                  style="border-amber-200 bg-amber-50 text-amber-700"
                />
              </div>
            </section>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={handleViewPdf}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <Eye size={17} />
              View PDF
            </button>

            <button
              type="button"
              onClick={() => setShowChat(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <MessageCircle size={17} />
              Ask AI
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto"
            >
              <Trash2 size={17} />

              {deleting
                ? "Deleting..."
                : "Delete"}
            </button>
          </div>
        </div>
      </article>

      {showChat && (
        <DocumentChatModal
          documentId={document.id}
          companyId={document.company_id ?? 0}
          filename={document.filename}
          onClose={() => setShowChat(false)}
        />
      )}
    </>
  );
}

function MetadataBadge({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600">
      <Icon size={14} />
      {text}
    </span>
  );
}

function AnalysisSection({
  title,
  items,
  emptyText,
  icon: Icon,
  style,
}: {
  title: string;
  items: string[];
  emptyText: string;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${style}`}
    >
      <div className="flex items-center gap-2">
        <Icon size={18} />

        <h4 className="text-sm font-bold">
          {title}
        </h4>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 text-sm opacity-80">
          {emptyText}
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-start gap-2 text-sm leading-6"
            >
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) {
    return "Unknown size";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

function getRiskFromScore(score: number) {
  if (score >= 80) return "LOW";
  if (score >= 60) return "MEDIUM";
  if (score >= 40) return "HIGH";

  return "CRITICAL";
}

function getRiskStyle(risk: string) {
  switch (risk) {
    case "LOW":
      return "bg-emerald-100 text-emerald-700";

    case "MEDIUM":
      return "bg-amber-100 text-amber-700";

    case "HIGH":
      return "bg-orange-100 text-orange-700";

    case "CRITICAL":
      return "bg-red-100 text-red-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getScoreBarStyle(score: number) {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  if (score >= 40) return "bg-orange-500";

  return "bg-red-500";
}

function getScoreTextStyle(score: number) {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  if (score >= 40) return "text-orange-600";

  return "text-red-600";
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}
