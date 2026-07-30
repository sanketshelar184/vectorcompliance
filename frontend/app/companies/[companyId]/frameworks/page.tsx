"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  Layers3,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { getCompanyFrameworks } from "@/services/company";

import ComplianceOverview from "@/components/dashboard/ComplianceOverview";
import FrameworkProgress from "@/components/companies/dashboard/FrameworkProgress";

interface FrameworkApiResponse {
  id: number;
  framework_name?: string;
  name?: string;
  progress?: number;
  score?: number;
  compliance_score?: number;
  framework?: {
    name?: string;
    framework_name?: string;
  };
}

interface Framework {
  id: number;
  framework_name: string;
  progress: number;
}

export default function CompanyFrameworksPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!companyId) return;

    loadFrameworks();
  }, [companyId]);

  async function loadFrameworks() {
    setLoading(true);

    try {
      const data = await getCompanyFrameworks(companyId);

      const normalizedFrameworks = Array.isArray(data)
        ? data.map((item: FrameworkApiResponse) => {
            const rawProgress =
              item.progress ??
              item.score ??
              item.compliance_score ??
              0;

            return {
              id: item.id,
              framework_name:
                item.framework_name ??
                item.name ??
                item.framework?.framework_name ??
                item.framework?.name ??
                "Compliance Framework",
              progress: Math.max(
                0,
                Math.min(100, Number(rawProgress))
              ),
            };
          })
        : [];

      setFrameworks(normalizedFrameworks);
    } catch (error) {
      console.error("Failed to load frameworks:", error);
      setFrameworks([]);
    } finally {
      setLoading(false);
    }
  }

  const average = useMemo(() => {
    if (frameworks.length === 0) return 0;

    const total = frameworks.reduce(
      (sum, framework) => sum + framework.progress,
      0
    );

    return Math.round(total / frameworks.length);
  }, [frameworks]);

  const completedFrameworks = useMemo(() => {
    return frameworks.filter(
      (framework) => framework.progress >= 80
    ).length;
  }, [frameworks]);

  const grade =
    average >= 90
      ? "A+"
      : average >= 80
      ? "A"
      : average >= 70
      ? "B"
      : average >= 60
      ? "C"
      : "D";

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading frameworks...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Compliance Frameworks
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Framework Management
            </h1>

            <p className="mt-3 max-w-2xl text-emerald-100">
              Track framework implementation progress and overall
              compliance readiness.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <ShieldCheck size={32} />
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          title="Assigned Frameworks"
          value={frameworks.length}
          icon={Layers3}
          style="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Average Progress"
          value={`${average}%`}
          icon={TrendingUp}
          style="bg-violet-100 text-violet-700"
        />

        <StatCard
          title="On Track"
          value={completedFrameworks}
          icon={ShieldCheck}
          style="bg-emerald-100 text-emerald-700"
        />
      </div>

      <ComplianceOverview
        score={average}
        grade={grade}
      />

      <FrameworkProgress frameworks={frameworks} />
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  style,
}: {
  title: string;
  value: number | string;
  icon: React.ElementType;
  style: string;
}) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-4xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${style}`}
        >
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}