"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { forgotPassword } from "@/services/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await forgotPassword(email);
      setMessage(data.message || "Reset link sent if the account exists.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to request reset");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 px-6 py-10 flex items-center justify-center">
      <Card className="w-full max-w-md border-0 rounded-3xl shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
        <CardContent className="p-8 sm:p-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center shadow-lg shadow-black/20">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
              Reset password
            </h1>
            <p className="text-slate-500 mt-2 text-center">
              We&apos;ll send a reset link to your email.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-700">Email</label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input
                  className="pl-11 h-12 rounded-xl border-slate-300 bg-white/90"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}
            {message && <p className="text-green-600 text-sm">{message}</p>}

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-12 text-base rounded-xl"
            >
              {loading ? "Sending..." : "Send reset link"}
            </Button>

            <button
              onClick={() => router.push("/login")}
              className="flex w-full items-center justify-center gap-2 text-sm font-medium text-blue-600 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to sign in
            </button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
