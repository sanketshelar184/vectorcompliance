"use client";

import Link from "next/link";
import {
  Upload,
  Building2,
  FileText,
  MessageSquare,
} from "lucide-react";

const actions = [
  {
    title: "Upload Document",
    description: "Upload compliance files",
    href: "/documents",
    icon: Upload,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Companies",
    description: "Manage organizations",
    href: "/companies",
    icon: Building2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Reports",
    description: "Executive reports",
    href: "/protected/reports",
    icon: FileText,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "AI Copilot",
    description: "Ask AI anything",
    href: "/copilot",
    icon: MessageSquare,
    color: "bg-orange-50 text-orange-600",
  },
];

export default function QuickActions() {
  return (
    <section className="mb-6">

      <div className="mb-4">

        <h2 className="text-xl font-semibold text-slate-900">
          Quick Actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Frequently used shortcuts
        </p>

      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        {actions.map((action) => {

          const Icon = action.icon;

          return (

            <Link
              key={action.title}
              href={action.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >

              <div className="flex items-center gap-4">

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.color}`}
                >

                  <Icon size={20} />

                </div>

                <div>

                  <h3 className="font-semibold text-slate-900">
                    {action.title}
                  </h3>

                  <p className="text-xs text-slate-500">
                    {action.description}
                  </p>

                </div>

              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 text-sm font-medium text-blue-600">

                Open →

              </div>

            </Link>

          );

        })}

      </div>

    </section>
  );
}
