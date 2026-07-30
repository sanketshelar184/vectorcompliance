interface Props {
  high: number;
  medium: number;
  low: number;
}

export default function ComplianceSummary({
  high,
  medium,
  low,
}: Props) {
  const total = high + medium + low;

  const risk =
    high > 0
      ? "High"
      : medium > 0
      ? "Medium"
      : "Low";

  const score =
    total === 0
      ? 100
      : Math.round(((low + medium * 0.6) / total) * 100);

  const scoreTone =
    score >= 90
      ? "from-emerald-500 to-teal-500"
      : score >= 75
      ? "from-blue-500 to-cyan-500"
      : "from-amber-500 to-orange-500";

  const riskTone =
    risk === "High"
      ? "bg-red-100 text-red-700 ring-red-200"
      : risk === "Medium"
      ? "bg-amber-100 text-amber-700 ring-amber-200"
      : "bg-emerald-100 text-emerald-700 ring-emerald-200";

  const items = [
    {
      label: "High",
      value: high,
      dot: "bg-red-500",
      panel: "from-red-50 to-red-100",
    },
    {
      label: "Medium",
      value: medium,
      dot: "bg-amber-500",
      panel: "from-amber-50 to-amber-100",
    },
    {
      label: "Low",
      value: low,
      dot: "bg-emerald-500",
      panel: "from-emerald-50 to-emerald-100",
    },
  ];

  return (
    <section className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
              Executive Snapshot
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Compliance Summary
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              A concise view of your current compliance posture.
            </p>
          </div>

          <div
            className={`rounded-2xl px-4 py-2 text-sm font-semibold ring-1 ${riskTone}`}
          >
            {risk} Risk
          </div>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-1 2xl:grid-cols-[1.05fr_0.95fr]">
        <div className="border-b border-slate-200 bg-slate-950 p-6 text-white 2xl:border-b-0 2xl:border-r">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-400">
            Compliance Score
          </p>

          <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className="text-5xl font-black tracking-tight sm:text-6xl">
              {score}%
            </span>
            <span className="pb-1 text-sm font-medium text-slate-400">
              based on risk distribution
            </span>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${scoreTone} transition-all duration-700`}
              style={{ width: `${score}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 text-center sm:grid-cols-3">
            <MiniStat label="High" value={high} tone="text-red-300" />
            <MiniStat
              label="Medium"
              value={medium}
              tone="text-amber-300"
            />
            <MiniStat label="Low" value={low} tone="text-emerald-300" />
          </div>
        </div>

        <div className="bg-white p-6">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl border border-slate-200 bg-gradient-to-r ${item.panel} p-4`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-3.5 w-3.5 rounded-full ${item.dot} shadow-sm`}
                    />
                    <span className="text-sm font-semibold text-slate-800">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 text-2xl font-bold text-slate-900">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Interpretation
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {risk === "High"
                ? "Immediate remediation is recommended. High-severity risks are present."
                : risk === "Medium"
                ? "Moderate attention is needed. Focus on closing the remaining medium-risk items."
                : "Current posture is healthy. Keep monitoring evidence and controls to preserve the score."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="rounded-2xl bg-white/5 p-3 backdrop-blur">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className={`mt-1 text-xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}
