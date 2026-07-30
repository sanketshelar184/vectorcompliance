"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  ClipboardList,
  Crown,
  RefreshCw,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

import AppShell from "@/components/layout/AppShell";
import { getCurrentUserProfile } from "@/services/auth";
import {
  getOwnerDashboardInsights,
  getOwnerProfile,
  getOwnerUsers,
  type OwnerDashboardInsightsResponse,
} from "@/services/owner";
import { isExactOwnerEmail } from "@/lib/owner-access";

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [profile, setProfile] = useState<null | {
    full_name: string;
    email: string;
    plan_tier: string;
    account_role: string;
    is_owner: boolean;
  }>(null);
  const [insights, setInsights] = useState<OwnerDashboardInsightsResponse | null>(null);
  const [users, setUsers] = useState<null | {
    total_users: number;
    users: Array<{
      id: number;
      full_name: string;
      email: string;
      company_count: number;
      document_count: number;
    }>;
  }>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const base = await getCurrentUserProfile();
        const owner = base.is_owner && isExactOwnerEmail(base.email)
          ? await getOwnerProfile()
          : base;

        if (!owner.is_owner || !isExactOwnerEmail(owner.email)) {
          if (!cancelled) {
            setProfile(owner);
            setLoading(false);
          }
          return;
        }

        const dashboardInsights = await getOwnerDashboardInsights();
        const ownerUsers = await getOwnerUsers();

        if (!cancelled) {
          setProfile(owner);
          setInsights(dashboardInsights);
          setUsers(ownerUsers);
        }
      } catch (error) {
        console.error("Failed to load owner dashboard:", error);
        toast.error("Unable to load owner dashboard.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    if (profile && (!profile.is_owner || !isExactOwnerEmail(profile.email))) {
      setRedirecting(true);
      router.replace("/");
    }
  }, [loading, profile, router]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[420px] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      </AppShell>
    );
  }

  if (redirecting || (profile && (!profile.is_owner || !isExactOwnerEmail(profile.email)))) {
    return null;
  }

  if (!profile) {
    return null;
  }

  const metrics = insights?.metrics ?? [];
  const companies = insights?.companies ?? [];
  const health = insights?.health ?? [];
  const status = insights?.status;
  const recentActivity = insights?.recent_activity ?? [];
  const ownerUsers = users?.users ?? [];

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-8 text-white shadow-xl">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold">
                <Crown size={16} />
                Owner Console
              </div>
              <h1 className="mt-4 text-4xl font-bold">Executive dashboard</h1>
              <p className="mt-3 max-w-2xl text-slate-300">
                A live operational view of compliance, evidence, risks, audits, tasks, notifications, and company growth.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Plan" value={profile.plan_tier} />
              <StatCard label="Role" value={profile.account_role} />
              <StatCard label="Access" value="Owner" />
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <Panel title="Health signals" icon={Shield}>
            <div className="space-y-4">
              {health.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                    <div className="text-xs text-slate-500">Based on live backend data</div>
                  </div>
                  <div className="text-lg font-bold text-slate-900">{item.value}</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Status breakdown" icon={BarChart3}>
            <div className="grid gap-4">
              <MiniStatus
                label="Risks"
                icon={AlertTriangle}
                total={status?.risks.total ?? 0}
                primary={status?.risks.open ?? 0}
                secondary={status?.risks.in_progress ?? 0}
                tertiary={status?.risks.completed ?? 0}
                colors={["bg-rose-50 text-rose-700", "bg-amber-50 text-amber-700", "bg-emerald-50 text-emerald-700"]}
              />
              <MiniStatus
                label="Audits"
                icon={ClipboardList}
                total={status?.audits.total ?? 0}
                primary={status?.audits.open ?? 0}
                secondary={status?.audits.in_progress ?? 0}
                tertiary={status?.audits.completed ?? 0}
                colors={["bg-blue-50 text-blue-700", "bg-indigo-50 text-indigo-700", "bg-emerald-50 text-emerald-700"]}
              />
              <MiniStatus
                label="Evidence"
                icon={BookOpen}
                total={status?.evidence.total ?? 0}
                primary={status?.evidence.pending ?? 0}
                secondary={status?.evidence.verified ?? 0}
                tertiary={status?.evidence.rejected ?? 0}
                colors={["bg-amber-50 text-amber-700", "bg-emerald-50 text-emerald-700", "bg-rose-50 text-rose-700"]}
              />
              <MiniStatus
                label="Tasks"
                icon={ClipboardList}
                total={status?.tasks.total ?? 0}
                primary={status?.tasks.open ?? 0}
                secondary={status?.tasks.in_progress ?? 0}
                tertiary={status?.tasks.completed ?? 0}
                colors={["bg-slate-100 text-slate-700", "bg-blue-50 text-blue-700", "bg-emerald-50 text-emerald-700"]}
              />
            </div>
          </Panel>

          <Panel title="Recent activity" icon={RefreshCw}>
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <div key={`${item.time}-${item.event}`} className="rounded-2xl border border-slate-200 p-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {item.time}
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{item.event}</div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
                  No recent owner activity yet.
                </div>
              )}
            </div>
          </Panel>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Company performance</h2>
              <p className="mt-1 text-sm text-slate-500">
                Each row uses live counts from documents, risks, audits, and compliance scores.
              </p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              {companies.length} companies
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Company</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Industry</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Size</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Docs</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Risks</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Audits</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Avg score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">{company.name}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{company.industry || "Not specified"}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{company.company_size || "Not specified"}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{company.documents}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{company.risks}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{company.audits}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">{company.average_score}%</td>
                  </tr>
                ))}
                {companies.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                      No companies found for this owner yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Login users</h2>
              <p className="mt-1 text-sm text-slate-500">
                All registered users with company ownership and document counts.
              </p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              {users?.total_users ?? 0} users
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Companies
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Documents
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {ownerUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {user.full_name}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {user.email}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {user.company_count}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {user.document_count}
                    </td>
                  </tr>
                ))}
                {ownerUsers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
      <div className="text-xs uppercase tracking-[0.18em] text-slate-300">{label}</div>
      <div className="mt-2 text-lg font-semibold">{value}</div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string | null;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
      <div className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className="mt-3 text-4xl font-black text-slate-950">{value}</div>
      {detail ? <p className="mt-3 text-sm leading-6 text-slate-500">{detail}</p> : null}
    </div>
  );
}

function Panel({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <Icon size={20} />
        </div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function MiniStatus({
  label,
  icon: Icon,
  total,
  primary,
  secondary,
  tertiary,
  colors,
}: {
  label: string;
  icon: React.ElementType;
  total: number;
  primary: number;
  secondary: number;
  tertiary: number;
  colors: [string, string, string];
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={16} className="text-slate-500" />
          <div className="text-sm font-semibold text-slate-900">{label}</div>
        </div>
        <div className="text-sm font-bold text-slate-900">{total}</div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className={`rounded-full px-2.5 py-1 ${colors[0]}`}>Primary: {primary}</span>
        <span className={`rounded-full px-2.5 py-1 ${colors[1]}`}>Secondary: {secondary}</span>
        <span className={`rounded-full px-2.5 py-1 ${colors[2]}`}>Tertiary: {tertiary}</span>
      </div>
    </div>
  );
}
