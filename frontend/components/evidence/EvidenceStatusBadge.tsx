interface Props {
    status: string;
  }
  
  export default function EvidenceStatusBadge({
    status,
  }: Props) {
    const styles = {
      VERIFIED:
        "bg-green-100 text-green-700 border-green-200",
  
      PENDING:
        "bg-yellow-100 text-yellow-700 border-yellow-200",
  
      REJECTED:
        "bg-red-100 text-red-700 border-red-200",
    };
  
    return (
      <span
        className={`rounded-full border px-3 py-1 text-sm font-semibold ${
          styles[status as keyof typeof styles] ??
          "bg-slate-100 text-slate-700"
        }`}
      >
        {status}
      </span>
    );
  }