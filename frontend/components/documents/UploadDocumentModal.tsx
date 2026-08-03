"use client";

import {
  ChangeEvent,
  DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CheckCircle2,
  FileText,
  UploadCloud,
  X,
} from "lucide-react";

import { uploadDocument } from "@/services/document";

interface Props {
  open: boolean;
  companyId: number;
  onClose: () => void;
  onUploaded: () => void | Promise<void>;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function UploadDocumentModal({
  open,
  companyId,
  onClose,
  onUploaded,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [file, setFile] =
    useState<File | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [dragging, setDragging] =
    useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] =
    useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (
        event.key === "Escape" &&
        !uploading
      ) {
        handleClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, uploading]);

  if (!open) return null;

  function validateFile(
    selectedFile: File
  ) {
    const isPdf =
      selectedFile.type ===
        "application/pdf" ||
      selectedFile.name
        .toLowerCase()
        .endsWith(".pdf");

    if (!isPdf) {
      setError(
        "Only PDF files are supported."
      );

      return false;
    }

    if (
      selectedFile.size >
      MAX_FILE_SIZE
    ) {
      setError(
        "The PDF must be smaller than 20 MB."
      );

      return false;
    }

    return true;
  }

  function selectFile(
    selectedFile: File | null
  ) {
    setError("");
    setSuccess(false);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!validateFile(selectedFile)) {
      setFile(null);
      return;
    }

    setFile(selectedFile);
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    selectFile(
      event.target.files?.[0] ?? null
    );
  }

  function handleDrop(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    setDragging(false);

    selectFile(
      event.dataTransfer.files?.[0] ??
        null
    );
  }

  function clearFile() {
    if (uploading) return;

    setFile(null);
    setError("");
    setSuccess(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleClose() {
    if (uploading) return;

    setFile(null);
    setDragging(false);
    setError("");
    setSuccess(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    onClose();
  }

  async function upload() {
    if (!file) {
      setError(
        "Select a PDF document first."
      );

      return;
    }

    setUploading(true);
    setError("");
    setSuccess(false);

    try {
      await uploadDocument(
        companyId,
        file
      );

      await onUploaded();

      setSuccess(true);
      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (error) {
      console.error(
        "Failed to upload document:",
        error
      );

      setError(
        error instanceof Error && error.message
          ? error.message
          : "Unable to upload the document."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !uploading
        ) {
          handleClose();
        }
      }}
    >
      <section className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <UploadCloud size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Upload Document
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Upload a compliance document
                for AI analysis.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={uploading}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragging(false);
            }}
            onDrop={handleDrop}
            onClick={() => {
              if (!uploading) {
                inputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragging
                ? "border-blue-500 bg-blue-50"
                : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
            }`}
          >
            <input
              ref={inputRef}
              id="pdf-upload"
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />

            <UploadCloud
              size={42}
              className="mx-auto text-blue-500"
            />

            <p className="mt-4 font-semibold text-slate-800">
              Drop your PDF here
            </p>

            <p className="mt-1 text-sm text-slate-500">
              or click to browse from your
              computer
            </p>

            <p className="mt-3 text-xs text-slate-400">
              PDF only · Maximum file size
              20 MB
            </p>
          </div>

          {file && (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <FileText size={21} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {file.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatFileSize(
                      file.size
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  clearFile();
                }}
                disabled={uploading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-red-600 disabled:cursor-not-allowed"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={18} />

              Document uploaded
              successfully.
            </div>
          )}

          <button
            type="button"
            onClick={upload}
            disabled={uploading || !file}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UploadCloud size={18} />

            {uploading
              ? "Uploading and analyzing..."
              : "Upload PDF"}
          </button>
        </div>
      </section>
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(
      bytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}
