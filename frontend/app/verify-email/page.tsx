"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

import { verifyEmail } from "@/services/auth";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [message, setMessage] = useState("Verifying your email...");
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!token) {
      setMessage("Verification token is missing.");
      setIsError(true);
      setIsLoading(false);
      return;
    }

    let active = true;

    async function runVerification() {
      try {
        const data = await verifyEmail(token);
        if (!active) {
          return;
        }
        setMessage(data.message || "Email verified successfully.");
        setIsError(false);
      } catch (err) {
        if (!active) {
          return;
        }
        setMessage(err instanceof Error ? err.message : "Verification failed.");
        setIsError(true);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void runVerification();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 p-6">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
        {isLoading ? (
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-slate-700" />
        ) : isError ? (
          <AlertCircle className="mx-auto h-14 w-14 text-red-600" />
        ) : (
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        )}

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Email Verification
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          {message}
        </p>

        <button
          type="button"
          onClick={() => router.push("/login")}
          className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Go to Login
        </button>
      </div>
    </main>
  );
}
