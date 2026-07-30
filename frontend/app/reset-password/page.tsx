"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Lock, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { resetPassword } from "@/services/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
    setMessage("");

    if (!token) {
      setError("Reset token is missing.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const data = await resetPassword(token, password);
      setMessage(data.message || "Password updated successfully.");
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reset password");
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
              Create new password
            </h1>
            <p className="text-slate-500 mt-2 text-center">
              Choose a secure password for your account.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-700">New password</label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input
                  className="pl-11 h-12 rounded-xl border-slate-300 bg-white/90"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Confirm password</label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <Input
                  className="pl-11 h-12 rounded-xl border-slate-300 bg-white/90"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
              {loading ? "Updating..." : "Update password"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
