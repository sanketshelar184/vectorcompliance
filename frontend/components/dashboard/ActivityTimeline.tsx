"use client";

import {
  Clock3,
  FileText,
  ShieldAlert,
  Brain,
  CheckCircle2,
} from "lucide-react";

type Activity = {
  id: number;
  title: string;
  time: string;
  type: "upload" | "analysis" | "risk";
};

const config = {
  upload: {
    icon: FileText,
    color: "bg-blue-100 text-blue-600",
    badge: "Document",
  },
  analysis: {
    icon: Brain,
    color: "bg-violet-100 text-violet-600",
    badge: "AI Analysis",
  },
  risk: {
    icon: ShieldAlert,
    color: "bg-red-100 text-red-600",
    badge: "Risk",
  },
};

export default function ActivityTimeline({
  activities,
}: {
  activities: Activity[];
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-lg">

      <div className="flex items-center justify-between border-b border-slate-100 p-6">

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Activity Timeline
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest compliance events
          </p>

        </div>

        <div className="rounded-xl bg-slate-100 p-3">

          <Clock3
            size={20}
            className="text-slate-600"
          />

        </div>

      </div>

      <div className="relative p-6">

        <div className="absolute left-[39px] top-6 bottom-6 w-px bg-slate-200" />

        <div className="space-y-6">

          {activities.map((activity) => {

            const item = config[activity.type];
            const Icon = item.icon;

            return (

              <div
                key={activity.id}
                className="relative flex gap-4"
              >

                <div
                  className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white shadow ${item.color}`}
                >

                  <Icon size={18} />

                </div>

                <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition-all hover:bg-white hover:shadow-md">

                  <div className="flex items-center justify-between">

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${item.color}`}
                    >
                      {item.badge}
                    </span>

                    <span className="text-xs text-slate-500">
                      {activity.time}
                    </span>

                  </div>

                  <h3 className="mt-3 font-semibold text-slate-900">
                    {activity.title}
                  </h3>

                  <div className="mt-3 flex items-center gap-2 text-sm text-green-600">

                    <CheckCircle2 size={16} />

                    Successfully processed

                  </div>

                </div>

              </div>

            );

          })}

        </div>

      </div>

    </div>
  );
}