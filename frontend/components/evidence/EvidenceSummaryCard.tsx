interface Props {
    summary?: string | null;
  }
  
  export default function EvidenceSummaryCard({
    summary,
  }: Props) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-semibold">
          AI Summary
        </h3>
  
        {summary ? (
          <p className="leading-7 text-slate-600">
            {summary}
          </p>
        ) : (
          <p className="text-slate-400">
            No AI summary available.
          </p>
        )}
      </div>
    );
  }