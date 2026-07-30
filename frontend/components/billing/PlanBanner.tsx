"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getPlan, type PlanKey } from "@/lib/plans";
import { getBillingPlan } from "@/services/billing";

export default function PlanBanner() {
  const [mounted, setMounted] = useState(false);
  const [planKey, setPlanKey] = useState<PlanKey | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);

    let cancelled = false;

    async function loadPlan() {
      try {
        const data = await getBillingPlan();

        if (!cancelled) {
          setPlanKey(data?.plan_tier ?? "free");
          setLoading(false);
        }
      } catch (error) {
        console.error("Failed to load billing plan:", error);

        if (!cancelled) {
          setPlanKey("free");
          setLoading(false);
        }
      }
    }

    loadPlan();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!mounted) {
    return null;
  }

  if (loading) {
    return null;
  }

  const plan = getPlan(planKey);

  if (plan.key !== "free") {
    return null;
  }

  return (
    <div className="mb-6 rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">
            Free Tier
          </p>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            You&apos;re on the free plan
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Great for trying the platform. Upgrade to increase uploads, AI usage,
            team seats, and report automation.
          </p>
        </div>

        <Link
          href="/pricing"
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          View plans
        </Link>
      </div>
    </div>
  );
}
