"use client";

import AppShell from "@/components/layout/AppShell";
import PricingPlans from "@/components/billing/PricingPlans";

export default function PricingPage() {
  return (
    <AppShell>
      <div className="space-y-8">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-600">
            Billing
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Simple plans for every stage
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
            Start free, then upgrade when you need more uploads, more AI usage,
            more seats, and automated reporting.
          </p>
        </section>
        <PricingPlans />
      </div>
    </AppShell>
  );
}
