"use client";

import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="max-w-md text-center">

        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-blue-100">
          <SearchX
            className="text-blue-600"
            size={46}
          />
        </div>

        <h1 className="mt-8 text-5xl font-bold text-slate-900">
          404
        </h1>

        <h2 className="mt-3 text-2xl font-semibold text-slate-800">
          Page Not Found
        </h2>

        <p className="mt-4 text-slate-500">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Dashboard
        </Link>

      </div>
    </main>
  );
}