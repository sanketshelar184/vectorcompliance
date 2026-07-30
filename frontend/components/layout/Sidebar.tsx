"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Building2,
  MessageSquare,
  FileText,
  Settings,
  BarChart3,
  ShieldCheck,
  CreditCard,
  Users2,
  Gauge,
} from "lucide-react";

import { getCurrentUserProfile } from "@/services/auth";
import { getOverviewStats } from "@/services/dashboard";
import { getToken } from "@/lib/auth";
import { isExactOwnerEmail } from "@/lib/owner-access";
import { getPlan } from "@/lib/plans";
import { useCompany } from "@/context/CompanyContext";

const menu = [
  {
    section: "MAIN",
    items: [
      { name: "Dashboard", href: "/", icon: Home },
      { name: "Analytics", href: "/analytics", icon: BarChart3 },
      { name: "Reports", href: "/protected/reports", icon: FileText },
    ],
  },
  {
    section: "MANAGEMENT",
    items: [
      { name: "Companies", href: "/companies", icon: Building2 },
      { name: "Documents", href: "/documents", icon: FileText },
    ],
  },
  {
    section: "AI",
    items: [
      { name: "AI Copilot", href: "/copilot", icon: MessageSquare },
    ],
  },
  {
    section: "SYSTEM",
    items: [
      { name: "Owner Dashboard", href: "/protected/owner", icon: Gauge },
      { name: "Team Management", href: "/protected/team", icon: Users2 },
      { name: "Settings", href: "/protected/settings", icon: Settings },
      { name: "Pricing", href: "/pricing", icon: CreditCard },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { company } = useCompany();
  const [isOwner, setIsOwner] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [storagePercent, setStoragePercent] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!getToken()) {
        if (!cancelled) {
          setIsOwner(false);
          setLoaded(true);
        }
        return;
      }

      try {
        const profile = await getCurrentUserProfile();
        if (!cancelled) {
          setIsOwner(
            Boolean(profile.is_owner) &&
              isExactOwnerEmail(profile.email)
          );
        }
      } catch {
        if (!cancelled) {
          setIsOwner(false);
        }
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadStorageUsage() {
      if (!getToken()) {
        if (!cancelled) {
          setStoragePercent(0);
        }
        return;
      }

      if (!company) {
        if (!cancelled) {
          setStoragePercent(0);
        }
        return;
      }

      try {
        const [stats, profile] = await Promise.all([
          getOverviewStats(),
          getCurrentUserProfile(),
        ]);

        if (cancelled) return;

        const documentsUsed =
          typeof stats.documents === "number"
            ? stats.documents
            : Number(stats.documents ?? 0);

        const plan = getPlan(profile.plan_tier);
        const limit = plan.limits.documentsPerMonth;

        if (limit === "unlimited") {
          setStoragePercent(Math.min(100, documentsUsed * 4));
          return;
        }

        const percent = Math.round((documentsUsed / limit) * 100);
        setStoragePercent(Math.max(0, Math.min(100, percent)));
      } catch (error) {
        console.error("Failed to load storage usage:", error);

        if (!cancelled) {
          setStoragePercent(0);
        }
      }
    }

    loadStorageUsage();

    return () => {
      cancelled = true;
    };
  }, [company]);

  const visibleMenu = menu.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.href === "/protected/owner" || item.href === "/protected/team") {
        return isOwner;
      }
      return true;
    }),
  }));

  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-col border-r border-slate-200 bg-white shadow-sm">

      {/* Logo */}
      <div className="border-b border-slate-200 bg-slate-50 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 text-white shadow-lg">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-wide text-slate-900">
              VectorCompliance
            </h1>
            <p className="text-xs text-slate-500">
              Enterprise AI Platform
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {!loaded ? (
          <div className="px-3 py-4 text-sm text-slate-500">
            Loading menu...
          </div>
        ) : null}
        {visibleMenu.map((group) => (
          <div key={group.section} className="mb-6">
            <p className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              {group.section}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 ${
                      active
                        ? "bg-blue-50 text-blue-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      size={18}
                      className={`transition-transform duration-200 ${
                        active
                          ? "text-blue-600"
                          : "group-hover:scale-110"
                      }`}
                    />
                    <span className="text-sm font-medium">
                      {item.name}
                    </span>
                    {active && (
                      <div className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 bg-slate-50 p-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-slate-500">Storage</span>
          <span className="font-semibold text-slate-700">
            {storagePercent}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300"
            style={{ width: `${storagePercent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Based on company documents used against your plan limit.
        </p>
        <div className="mt-3 border-t border-slate-200 pt-4">
          <p className="text-sm font-semibold text-slate-800">
            VectorCompliance AI
          </p>
          <p className="text-xs text-slate-500">
            Version 1.0.0
          </p>
        </div>
      </div>
    </aside>
  );
}
