"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  User,
  Mail,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { register } from "@/services/auth";

export default function RegisterForm() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister() {
    setLoading(true);
    setError("");

    try {
      const data = await register(
        fullName,
        email,
        password
      );

      setSuccess(
        data?.message ||
          "Account created. Please check your email to verify your account."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-0 shadow-xl">
      <CardContent className="p-8">

        <div className="mb-8 flex flex-col items-center">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-black">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>

          <h1 className="mt-5 text-3xl font-bold">
            Create Account
          </h1>

          <p className="mt-2 text-center text-gray-500">
            Join Vector Compliance AI
          </p>

        </div>

        <div className="space-y-5">

          {/* Full Name */}

          <div>

            <label className="text-sm font-medium">
              Full Name
            </label>

            <div className="relative mt-2">

              <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />

              <Input
                className="h-12 pl-11"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) =>
                  setFullName(e.target.value)
                }
              />

            </div>

          </div>

          {/* Email */}

          <div>

            <label className="text-sm font-medium">
              Email
            </label>

            <div className="relative mt-2">

              <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />

              <Input
                className="h-12 pl-11"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
              />

            </div>

          </div>

          {/* Password */}

          <div>

            <label className="text-sm font-medium">
              Password
            </label>

            <div className="relative mt-2">

              <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />

              <Input
                className="h-12 pl-11"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
              />

            </div>

          </div>

          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </p>
          )}

        <Button
            onClick={handleRegister}
            disabled={loading || Boolean(success)}
            className="h-12 w-full text-base"
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </Button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/login")}
              className="font-semibold text-blue-600 hover:underline"
            >
              Sign In
            </button>
          </p>

        </div>

      </CardContent>
    </Card>
  );
}
