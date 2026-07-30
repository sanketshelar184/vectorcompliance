"use client";

import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  ClipboardCheck,
  TrendingUp,
} from "lucide-react";

interface Props {
  documents: number;
  frameworks: number;
  risks: number;
  audits: number;
}

export default function KPIGrid({
  documents,
  frameworks,
  risks,
  audits,
}: Props) {
  const cards = [
    {
      title: "Documents",
      value: documents,
      subtitle: "Uploaded",
      trend: "+12%",
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
      trendColor: "text-green-600",
    },
    {
      title: "Frameworks",
      value: frameworks,
      subtitle: "Assigned",
      trend: "+3",
      icon: ShieldCheck,
      color: "bg-emerald-100 text-emerald-600",
      trendColor: "text-green-600",
    },
    {
      title: "Open Risks",
      value: risks,
      subtitle: "Need attention",
      trend: `${risks}`,
      icon: AlertTriangle,
      color: "bg-red-100 text-red-600",
      trendColor:
        risks > 0 ? "text-red-600" : "text-green-600",
    },
    {
      title: "Audits",
      value: audits,
      subtitle: "Scheduled",
      trend: "+1",
      icon: ClipboardCheck,
      color: "bg-violet-100 text-violet-600",
      trendColor: "text-green-600",
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">

      {cards.map((card) => {

        const Icon = card.icon;

        return (

          <div
            key={card.title}
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
          >

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <h2 className="mt-3 text-4xl font-bold text-slate-900">
                  {card.value}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {card.subtitle}
                </p>

              </div>

              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-all group-hover:scale-110 ${card.color}`}
              >

                <Icon size={26} />

              </div>

            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">

              <div
                className={`flex items-center gap-1 text-sm font-semibold ${card.trendColor}`}
              >

                <TrendingUp size={15} />

                {card.trend}

              </div>

              <span className="text-xs text-slate-400">
                Last 30 days
              </span>

            </div>

          </div>

        );

      })}

    </div>
  );
}