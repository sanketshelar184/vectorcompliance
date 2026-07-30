"use client";

import { useEffect, useMemo, useState } from "react";

import {
  FileText,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import DocumentCard from "@/components/documents/DocumentCard";
import UploadDocumentModal from "@/components/documents/UploadDocumentModal";

import { useCompany } from "@/context/CompanyContext";
import { getDocuments } from "@/services/document";

interface Document {
  id: number;
  filename: string;
  file_size: number;
  uploaded_at: string;
  summary?: string;
  compliance_score?: number;
  compliance_analysis?: string;
}

export default function DocumentsPage() {
  const {
    company,
    loading: companyLoading,
  } = useCompany();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!company) {
      setLoading(false);
      return;
    }

    loadDocuments();
  }, [company]);

  async function loadDocuments() {
    if (!company) return;

    setLoading(true);

    try {
      const data = await getDocuments(company.id);

      setDocuments(
        Array.isArray(data) ? data : []
      );
    } catch (error) {
      console.error(
        "Failed to load documents:",
        error
      );

      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredDocuments = useMemo(() => {
    const query = search
      .trim()
      .toLowerCase();

    if (!query) {
      return documents;
    }

    return documents.filter((document) =>
      document.filename
        .toLowerCase()
        .includes(query)
    );
  }, [documents, search]);

  if (companyLoading) {
    return (
      <AppShell>
        <div className="flex min-h-[420px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading company...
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
          <FileText
            size={46}
            className="mx-auto text-amber-500"
          />

          <h2 className="mt-4 text-2xl font-bold text-amber-900">
            Select a company first
          </h2>

          <p className="mt-2 text-sm text-amber-700">
            Choose a company before managing documents.
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                Document Management
              </p>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                Documents
              </h1>

              <p className="mt-3 max-w-2xl text-blue-100">
                Manage compliance documents for{" "}
                {company.name}.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <Plus size={18} />
              Upload Document
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row">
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

          <button
            type="button"
            onClick={loadDocuments}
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

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <FileText size={21} />
            </div>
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
                    ? "No documents found"
                    : "No matching documents"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {documents.length === 0
                    ? "Upload your first compliance document."
                    : "Try a different search term."}
                </p>

                {documents.length === 0 && (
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
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {filteredDocuments.map(
                  (document) => (
                    <DocumentCard
                      key={document.id}
                      document={document}
                      onDelete={loadDocuments}
                    />
                  )
                )}
              </div>
            )}
          </div>
        </section>

        <UploadDocumentModal
          open={uploadOpen}
          companyId={company.id}
          onClose={() =>
            setUploadOpen(false)
          }
          onUploaded={() => {
            setUploadOpen(false);
            loadDocuments();
          }}
        />
      </div>
    </AppShell>
  );
}