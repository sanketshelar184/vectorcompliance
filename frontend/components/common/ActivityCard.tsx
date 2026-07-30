import { LucideIcon, ChevronRight } from "lucide-react";

interface Props {
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

export default function ActivityCard({
  title,
  subtitle,
  icon: Icon,
}: Props) {
  return (
    <div className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">

      <div className="flex items-center gap-4">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">

          <Icon size={22} />

        </div>

        <div>

          <h3 className="font-semibold text-slate-900">
            {title}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {subtitle}
          </p>

        </div>

      </div>

      <ChevronRight
        size={18}
        className="text-slate-400 transition group-hover:translate-x-1"
      />

    </div>
  );
}