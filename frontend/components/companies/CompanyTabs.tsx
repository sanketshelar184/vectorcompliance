"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  FileText,
  ShieldCheck,
  ListChecks,
  BadgeCheck,
  TriangleAlert,
  ClipboardCheck,
  FileBarChart,
  Settings,
} from "lucide-react";

const tabs = [
  {
    name: "Overview",
    path: "",
    icon: LayoutDashboard,
  },
  {
    name: "Documents",
    path: "documents",
    icon: FileText,
  },
  {
    name: "Frameworks",
    path: "frameworks",
    icon: ShieldCheck,
  },
  {
    name: "Controls",
    path: "controls",
    icon: ListChecks,
  },
  {
    name: "Evidence",
    path: "evidence",
    icon: BadgeCheck,
  },
  {
    name: "Risks",
    path: "risks",
    icon: TriangleAlert,
  },
  {
    name: "Audits",
    path: "audits",
    icon: ClipboardCheck,
  },
  {
    name: "Reports",
    path: "reports",
    icon: FileBarChart,
  },
  {
    name: "Settings",
    path: "settings",
    icon: Settings,
  },
];

export default function CompanyTabs({
  companyId,
}: {
  companyId: string;
}) {
  const pathname = usePathname();

  const basePath = `/companies/${companyId}`;

  return (
    <div className="sticky top-0 z-20 mb-6 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-sm backdrop-blur">
      <div className="flex gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          const href = tab.path
            ? `${basePath}/${tab.path}`
            : basePath;

          const active = tab.path
            ? pathname === href ||
              pathname.startsWith(`${href}/`)
            : pathname === basePath;

          return (
            <Link
              key={tab.name}
              href={href}
              className={`group flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                active
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon
                size={17}
                className={
                  active
                    ? "text-white"
                    : "text-slate-400 transition group-hover:text-blue-600"
                }
              />

              {tab.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
} 