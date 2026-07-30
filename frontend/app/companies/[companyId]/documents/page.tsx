"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  FileText,
  Plus,
  Search,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import { useCompany } from "@/context/CompanyContext";
import { getDocuments } from "@/services/document";

import DocumentCard from "@/components/documents/DocumentCard";
import UploadDocumentModal from "@/components/documents/UploadDocumentModal";

interface Document {
  id: number;
  filename: string;
  file_size: number;
  uploaded_at: string;
  summary?: string;
  compliance_score?: number;
  compliance_analysis?: string;
}

type StatusFilter =
  | "ALL"
  | "COMPLIANT"
  | "REVIEW"
  | "REJECTED";

export default function DocumentsPage() {
  const { company, loading: companyLoading } = useCompany();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!company) return;

    loadDocuments();
  }, [company]);

  async function loadDocuments() {
    if (!company) return;

    setLoading(true);

    try {
      const data = await getDocuments(company.id);

      setDocuments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load documents:", error);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }

  function getDocumentStatus(document: Document) {
    const score = document.compliance_score ?? 0;

    if (score >= 80) return "COMPLIANT";
    if (score >= 50) return "REVIEW";

    return "REJECTED";
  }

  const statistics = useMemo(() => {
    return documents.reduce(
      (result, document) => {
        const status = getDocumentStatus(document);

        result.total += 1;

        if (status === "COMPLIANT") {
          result.compliant += 1;
        }

        if (status === "REVIEW") {
          result.review += 1;
        }

        if (status === "REJECTED") {
          result.rejected += 1;
        }

        return result;
      },
      {
        total: 0,
        compliant: 0,
        review: 0,
        rejected: 0,
      }
    );
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return documents.filter((document) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        document.filename
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        getDocumentStatus(document) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [documents, search, statusFilter]);

  if (companyLoading || !company) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm text-slate-500">
            Loading company documents...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Document Management
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Compliance Documents
            </h1>

            <p className="mt-3 max-w-2xl text-blue-100">
              Upload, review and analyze company compliance
              documents using AI.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <Plus size={19} />
            Upload Document
          </button>
        </div>
      </section>

      <UploadDocumentModal
        open={uploadOpen}
        companyId={company.id}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => {
          setUploadOpen(false);
          loadDocuments();
        }}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Documents"
          value={statistics.total}
          icon={FileText}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Compliant"
          value={statistics.compliant}
          icon={CheckCircle2}
          style="bg-emerald-100 text-emerald-700"
        />

        <StatCard
          title="Needs Review"
          value={statistics.review}
          icon={TriangleAlert}
          style="bg-amber-100 text-amber-700"
        />

        <StatCard
          title="Rejected"
          value={statistics.rejected}
          icon={XCircle}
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
              placeholder="Search documents..."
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
            <option value="ALL">All statuses</option>
            <option value="COMPLIANT">Compliant</option>
            <option value="REVIEW">Needs review</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Document Library
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredDocuments.length} of{" "}
              {documents.length} documents
            </p>
          </div>

          <FileSearch
            size={24}
            className="text-slate-400"
          />
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-14 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

              <p className="mt-4 text-sm text-slate-500">
                Loading documents...
              </p>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
              <FileText
                size={44}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {documents.length === 0
                  ? "No documents uploaded"
                  : "No matching documents"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {documents.length === 0
                  ? "Upload your first document to begin compliance analysis."
                  : "Change the search text or status filter."}
              </p>

              {documents.length === 0 && (
                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Upload Document
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDocuments.map((document) => (
                <DocumentCard
                  key={document.id}
                  document={document}
                  onDelete={loadDocuments}
                />
              ))}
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
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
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
          className={`flex h-13 w-13 items-center justify-center rounded-2xl p-3 ${style}`}
        >
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}