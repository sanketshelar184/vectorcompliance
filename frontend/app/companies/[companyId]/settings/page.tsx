"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CompanyMembers from "@/components/company/CompanyMembers";
import {
  Bell,
  Building2,
  Check,
  FileBarChart,
  Save,
  Settings,
  Sparkles,
} from "lucide-react";

import { useCompany } from "@/context/CompanyContext";
import { getPlan } from "@/lib/plans";
import {
  getCompany,
  updateCompany,
} from "@/services/company";
import { getCurrentUserProfile } from "@/services/auth";

interface Preferences {
  aiAnalysis: boolean;
  emailNotifications: boolean;
  weeklyReports: boolean;
}

const defaultPreferences: Preferences = {
  aiAnalysis: true,
  emailNotifications: true,
  weeklyReports: false,
};

export default function CompanySettingsPage() {
  const params = useParams();
  const companyId = Number(params.companyId);

  const { company, loading } = useCompany();

  const [companyInfo, setCompanyInfo] =
    useState<{
      name?: string;
      industry?: string;
      country?: string;
      ai_analysis_enabled?: boolean;
      auto_analysis_enabled?: boolean;
      email_notifications_enabled?: boolean;
      weekly_reports_enabled?: boolean;
    } | null>(null);

  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  const [saved, setSaved] = useState(false);
  const [planTier, setPlanTier] = useState<string>("free");

  useEffect(() => {
    if (!companyId) return;

    let cancelled = false;

    async function loadCompanySettings() {
      try {
        const [data, profile] = await Promise.all([
          getCompany(companyId),
          getCurrentUserProfile(),
        ]);

        if (cancelled) return;

        setCompanyInfo(data);
        setPlanTier(profile.plan_tier ?? "free");
        setPreferences({
          aiAnalysis:
            data.auto_analysis_enabled ?? true,
          emailNotifications:
            data.email_notifications_enabled ?? true,
          weeklyReports:
            data.weekly_reports_enabled ?? false,
        });
      } catch (error) {
        console.error(
          "Failed to read company preferences:",
          error
        );
      }
    }

    loadCompanySettings();

    return () => {
      cancelled = true;
    };
  }, [companyId]);

  function updatePreference(
    key: keyof Preferences,
    value: boolean
  ) {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  function handleSave() {
    updateCompany(companyId, {
      auto_analysis_enabled: preferences.aiAnalysis,
      email_notifications_enabled:
        preferences.emailNotifications,
      weekly_reports_enabled:
        preferences.weeklyReports,
    })
      .then((updatedCompany) => {
        setCompanyInfo(updatedCompany);
        setSaved(true);

        window.setTimeout(() => {
          setSaved(false);
        }, 2500);
      })
      .catch((error) => {
        console.error(
          "Failed to save company settings:",
          error
        );
      });
  }

  if (loading || !company) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company settings...
          </p>
        </div>
      </div>
    );
  }

  const plan = getPlan(planTier);
  const canUseScheduledReports = Boolean(
    plan.limits.scheduledReports
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 p-8 text-white shadow-xl">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
              Organization Configuration
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Company Settings
            </h1>

            <p className="mt-3 max-w-2xl text-slate-300">
              Manage organization information, AI features
              and notification preferences.
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur sm:flex">
            <Settings size={32} />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center gap-4 border-b border-slate-200 bg-slate-50 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <Building2 size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Company Information
            </h2>
            <CompanyMembers companyId={companyId} />
            <p className="mt-1 text-sm text-slate-500">
              Basic organization details
            </p>
          </div>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <Field
            label="Company Name"
            value={
              companyInfo?.name ??
              company?.name ??
              ""
            }
          />

          <Field
            label="Company ID"
            value={String(companyId)}
          />

          <Field
            label="Industry"
            value={
              companyInfo?.industry ??
              "Not specified"
            }
          />

          <Field
            label="Country"
            value={
              companyInfo?.country ??
              "Not specified"
            }
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center gap-4 border-b border-slate-200 bg-slate-50 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <Settings size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Preferences
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Configure company-level platform features
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 p-6">
          <PreferenceRow
            title="AI Compliance Analysis"
            description="Automatically analyze uploaded documents and generate compliance insights."
            icon={Sparkles}
            iconStyle="bg-violet-100 text-violet-700"
            checked={preferences.aiAnalysis}
            onChange={(value) =>
              updatePreference("aiAnalysis", value)
            }
          />

          <PreferenceRow
            title="Email Notifications"
            description="Receive notifications for compliance risks, evidence and audit activity."
            icon={Bell}
            iconStyle="bg-blue-100 text-blue-700"
            checked={preferences.emailNotifications}
            onChange={(value) =>
              updatePreference(
                "emailNotifications",
                value
              )
            }
          />

          <PreferenceRow
            title="Weekly Compliance Reports"
            description="Receive a weekly summary of compliance score, risks and pending actions."
            icon={FileBarChart}
            iconStyle="bg-emerald-100 text-emerald-700"
            checked={preferences.weeklyReports}
            disabled={!canUseScheduledReports}
            badge={
              canUseScheduledReports
                ? undefined
                : "Requires Pro"
            }
            onChange={(value) =>
              updatePreference("weeklyReports", value)
            }
          />
        </div>
      </section>

      <div className="flex items-center justify-end gap-4">
        {saved && (
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
            <Check size={18} />
            Settings saved
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
        >
          <Save size={18} />
          Save Settings
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        value={value}
        readOnly
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none"
      />
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  icon: Icon,
  iconStyle,
  checked,
  disabled = false,
  badge,
  onChange,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  iconStyle: string;
  checked: boolean;
  disabled?: boolean;
  badge?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-5 first:pt-0 last:pb-0">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
        >
          <Icon size={20} />
        </div>

        <div>
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-slate-900">
              {title}
            </h3>
            {badge && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-700">
                {badge}
              </span>
            )}
          </div>

          <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            onChange(!checked);
          }
        }}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked
            ? "bg-blue-600"
            : "bg-slate-300"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
