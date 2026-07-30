"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import {
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface Props {
  high: number;
  medium: number;
  low: number;
}

const COLORS = [
  "#ef4444",
  "#f59e0b",
  "#22c55e",
];

export default function ComplianceChart({
  high,
  medium,
  low,
}: Props) {
  const data = [
    {
      name: "High Risk",
      value: high,
    },
    {
      name: "Medium Risk",
      value: medium,
    },
    {
      name: "Low Risk",
      value: low,
    },
  ];

  const total = high + medium + low;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-lg">

      <div className="mb-8 flex items-center justify-between">

        <div>

          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
            Compliance Analytics
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            Risk Distribution
          </h2>

        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">

          <ShieldCheck size={28} />

        </div>

      </div>

      <div className="grid gap-8 lg:grid-cols-2">

        <div className="h-80">

          <ResponsiveContainer width="100%" height="100%">

            <PieChart>

              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={105}
                paddingAngle={4}
              >

                {data.map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index]}
                  />
                ))}

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>

        <div className="flex flex-col justify-center gap-5">

          <Metric
            color="bg-red-500"
            title="Critical Risks"
            value={high}
          />

          <Metric
            color="bg-amber-500"
            title="Medium Risks"
            value={medium}
          />

          <Metric
            color="bg-green-500"
            title="Low Risks"
            value={low}
          />

          <div className="mt-4 rounded-2xl bg-slate-50 p-5">

            <div className="flex items-center gap-2">

              <TrendingUp
                size={18}
                className="text-green-600"
              />

              <span className="font-semibold text-slate-700">
                Total Risks
              </span>

            </div>

            <p className="mt-2 text-4xl font-bold text-slate-900">
              {total}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

function Metric({
  color,
  title,
  value,
}: {
  color: string;
  title: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">

      <div className="flex items-center gap-3">

        <div className={`h-4 w-4 rounded-full ${color}`} />

        <span className="font-medium text-slate-700">
          {title}
        </span>

      </div>

      <span className="text-2xl font-bold text-slate-900">
        {value}
      </span>

    </div>
  );
}