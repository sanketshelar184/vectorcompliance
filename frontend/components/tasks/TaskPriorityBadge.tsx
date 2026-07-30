interface Props {
  priority?: string;
}

const priorityStyles: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700",
  HIGH: "bg-orange-100 text-orange-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  LOW: "bg-emerald-100 text-emerald-700",
};

export default function TaskPriorityBadge({
  priority,
}: Props) {
  const normalizedPriority = priority
    ? priority
        .trim()
        .toUpperCase()
        .replaceAll(" ", "_")
    : "UNKNOWN";

  const displayPriority = normalizedPriority
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const classes =
    priorityStyles[normalizedPriority] ??
    "bg-slate-100 text-slate-600";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${classes}`}
    >
      {displayPriority}
    </span>
  );
}