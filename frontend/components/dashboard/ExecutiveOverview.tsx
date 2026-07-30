"use client";

import {
  TrendingUp,
  ShieldCheck,
  TriangleAlert,
  FileCheck,
  ArrowUpRight,
} from "lucide-react";

type Props = {
  averageScore: number;
  verifiedEvidence: number;
  pendingEvidence: number;
  highRisk: number;
};

export default function ExecutiveOverview({
  averageScore,
  verifiedEvidence,
  pendingEvidence,
  highRisk,
}: Props) {
  const cards = [
    {
      title: "Compliance Health",
      value: `${averageScore}%`,
      subtitle: "Overall organization score",
      trend: "+4.2%",
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-700",
      trendColor: "text-green-600",
    },
    {
      title: "Verified Evidence",
      value: verifiedEvidence,
      subtitle: "Successfully verified",
      trend: "+12",
      icon: FileCheck,
      color: "bg-green-100 text-green-700",
      trendColor: "text-green-600",
    },
    {
      title: "Pending Reviews",
      value: pendingEvidence,
      subtitle: "Awaiting verification",
      trend: "-3",
      icon: ShieldCheck,
      color: "bg-amber-100 text-amber-700",
      trendColor: "text-amber-600",
    },
    {
      title: "Critical Risks",
      value: highRisk,
      subtitle: "Need immediate attention",
      trend: `${highRisk}`,
      icon: TriangleAlert,
      color: "bg-red-100 text-red-700",
      trendColor: "text-red-600",
    },
  ];

  return (
    <section className="mb-8">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 md:text-2xl">
            Executive Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Real-time compliance health across your organization
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {card.title}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-slate-900 md:text-4xl">
                    {card.value}
                  </h3>

                  <div
                    className={`mt-2 flex items-center gap-1 text-sm font-medium ${card.trendColor}`}
                  >
                    <ArrowUpRight size={14} />
                    {card.trend}
                  </div>

                  <p className="mt-3 text-sm text-slate-500">
                    {card.subtitle}
                  </p>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${card.color} transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon size={26} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
