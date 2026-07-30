"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Mail, Lock, ShieldCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { login } from "@/services/auth";
import { saveToken } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setLoading(true);
    setError("");

    try {
      const data = await login(email, password);

      saveToken(data.access_token);

      router.push("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-xl border-0">
      <CardContent className="p-8">

        <div className="flex flex-col items-center mb-8">

          <div className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center">
            <ShieldCheck className="text-white w-7 h-7" />
          </div>

          <h1 className="mt-5 text-3xl font-bold">
            Vector Compliance AI
          </h1>

          <p className="text-gray-500 mt-2 text-center">
            AI Powered Document Intelligence
          </p>

        </div>

        <div className="space-y-5">

          <div>

            <label className="text-sm font-medium">
              Email
            </label>

            <div className="relative mt-2">

              <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />

              <Input
                className="pl-11 h-12"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

            </div>

          </div>

          <div>

            <label className="text-sm font-medium">
              Password
            </label>

            <div className="relative mt-2">

              <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />

              <Input
                className="pl-11 h-12"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

            </div>

          </div>

          {error && (
            <p className="text-red-500 text-sm">
              {error}
            </p>
          )}

          <Button
            onClick={handleLogin}
            disabled={loading}
            className="w-full h-12 text-base"
          >
            {loading ? "Signing In..." : "Sign In"}
          </Button>
          <button
            onClick={() => router.push("/forgot-password")}
            className="w-full text-sm font-medium text-blue-600 hover:underline"
          >
            Forgot password?
          </button>
            <p className="mt-5 text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <button
                onClick={() => router.push("/register")}
                className="font-semibold text-blue-600 hover:underline"
              >
                Sign Up
              </button>
            </p>
        </div>

      </CardContent>
    </Card>
  );
}
