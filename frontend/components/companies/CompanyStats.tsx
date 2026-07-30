"use client";

import {
  Building2,
  CheckCircle2,
  ShieldCheck,
  FileText,
  TrendingUp,
} from "lucide-react";

interface Props {
  totalCompanies: number;
  activeCompanies: number;
  totalDocuments: number;
  averageCompliance: number;
}

export default function CompanyStats({
  totalCompanies,
  activeCompanies,
  totalDocuments,
  averageCompliance,
}: Props) {
  const stats = [
    {
      title: "Total Companies",
      value: totalCompanies,
      subtitle: "Organizations managed",
      icon: Building2,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Active Companies",
      value: activeCompanies,
      subtitle: "Currently operational",
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Documents",
      value: totalDocuments,
      subtitle: "Compliance files",
      icon: FileText,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Average Compliance",
      value: `${averageCompliance}%`,
      subtitle: "Across organizations",
      icon: ShieldCheck,
      color: "bg-violet-100 text-violet-700",
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-3 text-4xl font-bold text-slate-900">
                  {stat.value}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {stat.subtitle}
                </p>
              </div>

              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${stat.color}`}
              >
                <Icon size={26} />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-emerald-600">
              <TrendingUp size={16} />
              Live overview
            </div>
          </div>
        );
      })}
    </div>
  );
}