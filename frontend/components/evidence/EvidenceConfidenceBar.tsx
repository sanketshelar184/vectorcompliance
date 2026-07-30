interface EvidenceItem {
  confidence?: number;
  ai_confidence?: number;
  score?: number;
}

interface Props {
  confidence?: number;
  evidences?: EvidenceItem[];
}

export default function EvidenceConfidenceBar({
  confidence,
  evidences = [],
}: Props) {
  const evidenceScores = evidences
    .map(
      (evidence) =>
        evidence.confidence ??
        evidence.ai_confidence ??
        evidence.score
    )
    .filter(
      (value): value is number =>
        typeof value === "number"
    );

  const calculatedConfidence =
    evidenceScores.length > 0
      ? evidenceScores.reduce(
          (total, value) => total + value,
          0
        ) / evidenceScores.length
      : 0;

  const resolvedConfidence = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        confidence ?? calculatedConfidence
      )
    )
  );

  const barColor =
    resolvedConfidence >= 80
      ? "bg-emerald-500"
      : resolvedConfidence >= 60
      ? "bg-amber-500"
      : resolvedConfidence >= 40
      ? "bg-orange-500"
      : "bg-red-500";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            AI Confidence
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Based on linked evidence quality
          </p>
        </div>

        <span className="text-2xl font-bold text-slate-900">
          {resolvedConfidence}%
        </span>
      </div>

      <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{
            width: `${resolvedConfidence}%`,
          }}
        />
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {evidences.length} evidence item
        {evidences.length === 1 ? "" : "s"} analyzed
      </p>
    </div>
  );
}