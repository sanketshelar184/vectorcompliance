"use client";

import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

interface Props {
  high: number;
  medium: number;
  low: number;
}

export default function RiskPieChart({
  high,
  medium,
  low,
}: Props) {
  const data = [
    { name: "High", value: high, color: "#ef4444" },
    { name: "Medium", value: medium, color: "#f59e0b" },
    { name: "Low", value: low, color: "#22c55e" },
  ];
  const total = high + medium + low;

    if (total === 0) {
    return (
        <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50">
        <p className="text-gray-500">
            No risk data available yet.
        </p>
        </div>
    );
    }
  return (
    <div className="flex justify-center">
      <PieChart width={420} height={320}>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          outerRadius={110}
          label
        >
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.color}
            />
          ))}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>
    </div>
  );
}