interface Props {
  status?: string;
}

const statusStyles: Record<string, string> = {
  TODO: "bg-slate-100 text-slate-700",
  OPEN: "bg-blue-100 text-blue-700",
  PENDING: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  DONE: "bg-emerald-100 text-emerald-700",
  OVERDUE: "bg-red-100 text-red-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function TaskStatusBadge({
  status,
}: Props) {
  const normalizedStatus = status
    ? status
        .trim()
        .toUpperCase()
        .replaceAll(" ", "_")
    : "UNKNOWN";

  const displayStatus =
    normalizedStatus === "TODO"
      ? "To Do"
      : normalizedStatus
          .replaceAll("_", " ")
          .toLowerCase()
          .replace(/\b\w/g, (letter) =>
            letter.toUpperCase()
          );

  const classes =
    statusStyles[normalizedStatus] ??
    "bg-slate-100 text-slate-600";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${classes}`}
    >
      {displayStatus}
    </span>
  );
}