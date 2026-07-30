"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

type Props = {
  high: number;
  medium: number;
  low: number;
};

const riskConfig = [
  {
    name: "High",
    color: "#ef4444",
    badge: "bg-red-100 text-red-700",
  },
  {
    name: "Medium",
    color: "#f59e0b",
    badge: "bg-amber-100 text-amber-700",
  },
  {
    name: "Low",
    color: "#22c55e",
    badge: "bg-emerald-100 text-emerald-700",
  },
];

export default function RiskDistribution({
  high,
  medium,
  low,
}: Props) {
  const data = [
    {
      ...riskConfig[0],
      value: high,
    },
    {
      ...riskConfig[1],
      value: medium,
    },
    {
      ...riskConfig[2],
      value: low,
    },
  ];

  const total = high + medium + low;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-300">
              Risk Analytics
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Risk Distribution
            </h2>

            <p className="mt-1 text-sm text-slate-300">
              Current organization risk profile
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
            <AlertTriangle size={30} />
          </div>
        </div>
      </div>

      <div className="p-6">
        {total === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <ShieldCheck size={32} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No Active Risks
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No organizational risks are currently recorded.
            </p>
          </div>
        ) : (
          <>
            <div className="relative h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={72}
                    outerRadius={108}
                    paddingAngle={5}
                    stroke="none"
                  >
                    {data.map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      `${value} risks`,
                      "Count",
                    ]}
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      boxShadow:
                        "0 10px 25px rgba(15, 23, 42, 0.12)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-4xl font-bold text-slate-900">
                  {total}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Total Risks
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {data.map((item) => {
                const percentage =
                  total > 0
                    ? Math.round(
                        (item.value / total) * 100
                      )
                    : 0;

                return (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${item.badge}`}
                      >
                        {item.name}
                      </span>

                      <span className="text-sm font-semibold text-slate-500">
                        {percentage}%
                      </span>
                    </div>

                    <p className="mt-4 text-3xl font-bold text-slate-900">
                      {item.value}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Recorded risks
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}