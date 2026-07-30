"use client";

import { TriangleAlert } from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

type Props = {
  high: number;
  medium: number;
  low: number;
};

export default function RiskDistribution({
  high,
  medium,
  low,
}: Props) {
  const data = [
    {
      name: "High",
      value: high,
      color: "#EF4444",
    },
    {
      name: "Medium",
      value: medium,
      color: "#F59E0B",
    },
    {
      name: "Low",
      value: low,
      color: "#22C55E",
    },
  ];

  const totalRisks =
    high + medium + low;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold">
          Risk Distribution
        </h2>

        <p className="text-sm text-slate-500">
          Current organization risk profile
        </p>
      </div>

      {totalRisks === 0 ? (
        <div className="flex h-[320px] items-center justify-center">
          <div className="max-w-sm text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <TriangleAlert
                size={30}
                className="text-slate-400"
              />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No risks recorded
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Create risks for this company to see
              the distribution chart.
            </p>
          </div>
        </div>
      ) : (
        <ResponsiveContainer
          width="100%"
          height={320}
        >
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={70}
              outerRadius={110}
              paddingAngle={3}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}