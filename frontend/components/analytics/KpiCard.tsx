import { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
}

export default function KpiCard({
  title,
  value,
  icon: Icon,
  color = "bg-blue-100",
}: Props) {
  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm text-gray-500">
            {title}
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </h2>

        </div>

        <div className={`rounded-xl p-4 ${color}`}>
          <Icon className="h-7 w-7 text-gray-700" />
        </div>

      </div>

    </div>
  );
}