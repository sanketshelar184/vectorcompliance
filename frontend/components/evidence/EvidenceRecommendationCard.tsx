interface EvidenceItem {
  recommendation?: string | null;
  recommendations?: string[] | string | null;
  ai_recommendation?: string | null;
  ai_recommendations?: string[] | string | null;
  status?: string;
}

interface Props {
  recommendations?: string[];
  evidences?: EvidenceItem[];
}

export default function EvidenceRecommendationCard({
  recommendations = [],
  evidences = [],
}: Props) {
  const evidenceRecommendations =
    evidences.flatMap((evidence) =>
      normalizeRecommendations(
        evidence.ai_recommendations ??
          evidence.recommendations ??
          evidence.ai_recommendation ??
          evidence.recommendation ??
          null
      )
    );

  const allRecommendations = Array.from(
    new Set([
      ...recommendations,
      ...evidenceRecommendations,
    ])
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">
        AI Recommendations
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Suggested actions based on linked evidence
      </p>

      {allRecommendations.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-500">
          No recommendations available.
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {allRecommendations.map(
            (item, index) => (
              <li
                key={`${item}-${index}`}
                className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"
              >
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />

                <span>{item}</span>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}

function normalizeRecommendations(
  value: string[] | string | null
) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return value
    .split("\n")
    .map((item) =>
      item
        .replace(/^[-•]\s*/, "")
        .trim()
    )
    .filter(Boolean);
}