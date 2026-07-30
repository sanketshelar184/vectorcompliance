import { stripMarkdown } from "@/lib/text";

interface Props {
  recommendations: string[];
}

export default function Recommendations({
  recommendations,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">
        AI Recommendations
      </h2>

      {recommendations.length === 0 ? (
        <p className="text-slate-500">
          No recommendations available.
        </p>
      ) : (
        <ul className="space-y-3">
          {recommendations.map((item, index) => (
            <li
              key={index}
              className="rounded-xl bg-blue-50 p-4 text-sm leading-6 text-slate-700"
            >
              {stripMarkdown(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
