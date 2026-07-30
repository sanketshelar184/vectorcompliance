"use client";

interface Audit {
  id: number;
  title: string;
  description?: string;
  audit_type: string;
  status: string;
  scheduled_date?: string;
}

interface Props {
  audit: Audit;
  onView: (audit: Audit) => void;
  onEdit: (audit: Audit) => void;
  onDelete: (id: number) => void;
}

export default function AuditCard({
  audit,
  onView,
  onEdit,
  onDelete,
}: Props) {
  function statusColor(status: string) {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";

      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";

      case "PLANNED":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md">

      <div className="flex items-start justify-between">

        <div>

          <h2 className="text-xl font-semibold">
            {audit.title}
          </h2>

          <p className="mt-2 text-slate-500">
            {audit.description || "No description"}
          </p>

        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-medium ${statusColor(
            audit.status
          )}`}
        >
          {audit.status.replace("_", " ")}
        </span>

      </div>

      <div className="mt-6 flex flex-wrap gap-8 text-sm">

        <div>
          <span className="font-semibold">
            Type:
          </span>{" "}
          {audit.audit_type}
        </div>

        <div>
          <span className="font-semibold">
            Scheduled:
          </span>{" "}
          {audit.scheduled_date || "-"}
        </div>

      </div>

      <div className="mt-6 flex gap-3">

        <button
          onClick={() => onView(audit)}
          className="rounded-lg border px-4 py-2 hover:bg-slate-50"
        >
          View
        </button>

        <button
          onClick={() => onEdit(audit)}
          className="rounded-lg border px-4 py-2 hover:bg-slate-50"
        >
          Edit
        </button>

        <button
          onClick={() => onDelete(audit.id)}
          className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Delete
        </button>

      </div>

    </div>
  );
}