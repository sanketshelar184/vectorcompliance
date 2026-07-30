"use client";

import {
  TrendingUp,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

type Props = {
  current: number;
  predicted: number;
  confidence: number;
};

export default function AIPrediction({
  current,
  predicted,
  confidence,
}: Props) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-lg">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-white/20 p-3">
          <Sparkles size={24} />
        </div>

        <div>

          <h2 className="text-xl font-bold">
            AI Prediction
          </h2>

          <p className="text-sm text-blue-100">
            Next compliance forecast
          </p>

        </div>

      </div>

      <div className="mt-8 space-y-5">

        <div className="flex justify-between">

          <span>Current Score</span>

          <span className="font-bold">
            {current}%
          </span>

        </div>

        <div className="flex justify-between">

          <span>Predicted Score</span>

          <span className="font-bold text-green-300">
            {predicted}%
          </span>

        </div>

        <div className="flex justify-between">

          <span>Confidence</span>

          <span className="font-bold">
            {confidence}%
          </span>

        </div>

      </div>

      <div className="mt-8 rounded-2xl bg-white/10 p-4">

        <div className="flex items-center gap-2">

          <TrendingUp size={18} />

          <span className="font-semibold">
            Improving Trend
          </span>

        </div>

        <p className="mt-2 text-sm text-blue-100">
          Based on your current compliance activity,
          AI predicts continuous improvement if
          pending evidence is resolved.
        </p>

      </div>

    </div>
  );
}