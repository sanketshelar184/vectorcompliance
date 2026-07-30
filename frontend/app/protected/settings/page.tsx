"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Bell,
  Building2,
  Check,
  FileBarChart,
  Palette,
  Save,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";

import AppShell from "@/components/layout/AppShell";
import { useCompany } from "@/context/CompanyContext";
import { getPlan } from "@/lib/plans";
import {
  getCurrentUserProfile,
  updateCurrentUserProfile,
} from "@/services/auth";
import {
  getCompany,
  updateCompany,
} from "@/services/company";

interface SettingsState {
  name: string;
  email: string;
  companyName: string;
  industry: string;
  enableAI: boolean;
  autoAnalysis: boolean;
  emailAlerts: boolean;
  weeklyReports: boolean;
}

const defaultSettings: SettingsState = {
  name: "Administrator",
  email: "admin@vectorcompliance.ai",
  companyName: "Vector Compliance",
  industry: "Technology",
  enableAI: true,
  autoAnalysis: true,
  emailAlerts: true,
  weeklyReports: false,
};

export default function SettingsPage() {
  const { company } = useCompany();

  const [settings, setSettings] =
    useState<SettingsState>(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [planTier, setPlanTier] = useState<string>("free");

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const profile =
          await getCurrentUserProfile();

        const companyData = company?.id
          ? await getCompany(company.id)
          : null;

        if (cancelled) return;

        setSettings({
          name:
            profile.full_name ??
            defaultSettings.name,
          email: profile.email ?? defaultSettings.email,
          companyName:
            companyData?.name ??
            company?.name ??
            defaultSettings.companyName,
          industry:
            companyData?.industry ??
            defaultSettings.industry,
          enableAI:
            companyData?.ai_analysis_enabled ??
            defaultSettings.enableAI,
          autoAnalysis:
            companyData?.auto_analysis_enabled ??
            defaultSettings.autoAnalysis,
          emailAlerts:
            companyData?.email_notifications_enabled ??
            defaultSettings.emailAlerts,
          weeklyReports:
            companyData?.weekly_reports_enabled ??
            defaultSettings.weeklyReports,
        });
        setPlanTier(profile.plan_tier ?? "free");
      } catch (error) {
        console.error(
          "Failed to load settings:",
          error
        );

        toast.error("Unable to load your settings.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, [company?.id, company?.name]);

  const plan = getPlan(planTier);
  const canUseScheduledReports = Boolean(
    plan.limits.scheduledReports
  );

  function handleChange<K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  async function saveSettings() {
    try {
      await updateCurrentUserProfile({
        full_name: settings.name,
      });

      if (company?.id) {
        await updateCompany(company.id, {
          name: settings.companyName,
          industry: settings.industry,
          ai_analysis_enabled: settings.enableAI,
          auto_analysis_enabled: settings.autoAnalysis,
          email_notifications_enabled:
            settings.emailAlerts,
          weekly_reports_enabled:
            settings.weeklyReports,
        });
      }

      setSaved(true);
      toast.success("Settings saved successfully");

      window.setTimeout(() => {
        setSaved(false);
      }, 2500);
    } catch (error) {
      console.error(
        "Failed to save settings:",
        error
      );

      toast.error("Unable to save settings.");
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[420px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading settings...
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-8 text-white shadow-xl">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative flex items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <Settings size={28} />
              </div>

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
                  Platform Configuration
                </p>

                <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                  Settings
                </h1>

                <p className="mt-3 max-w-2xl text-slate-300">
                  Manage your profile, organization, AI
                  features and notification preferences.
                </p>
              </div>
            </div>
          </div>
        </section>

        <SettingsSection
          title="Profile"
          description="Manage your personal account information."
          icon={UserRound}
          iconStyle="bg-blue-100 text-blue-700"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <InputField
              label="Full Name"
              value={settings.name}
              onChange={(value) =>
                handleChange("name", value)
              }
            />

            <InputField
              label="Email Address"
              type="email"
              value={settings.email}
              readOnly
              onChange={(value) =>
                handleChange("email", value)
              }
            />
          </div>
        </SettingsSection>

        <SettingsSection
          title="Company Settings"
          description="Configure your default organization information."
          icon={Building2}
          iconStyle="bg-emerald-100 text-emerald-700"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <InputField
              label="Company Name"
              value={settings.companyName}
              onChange={(value) =>
                handleChange("companyName", value)
              }
            />

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Industry
              </label>

              <select
                value={settings.industry}
                onChange={(event) =>
                  handleChange(
                    "industry",
                    event.target.value
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option>Technology</option>
                <option>Healthcare</option>
                <option>Finance</option>
                <option>Manufacturing</option>
                <option>Education</option>
              </select>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          title="AI Settings"
          description="Control AI-powered compliance features."
          icon={Sparkles}
          iconStyle="bg-violet-100 text-violet-700"
        >
          <div className="divide-y divide-slate-100">
            <PreferenceRow
              title="Enable AI Assistant"
              description="Use AI for compliance questions, recommendations and document insights."
              icon={Sparkles}
              iconStyle="bg-violet-100 text-violet-700"
              checked={settings.enableAI}
              onChange={(value) =>
                handleChange("enableAI", value)
              }
            />

            <PreferenceRow
              title="Automatic Document Analysis"
              description="Analyze newly uploaded documents automatically."
              icon={FileBarChart}
              iconStyle="bg-blue-100 text-blue-700"
              checked={settings.autoAnalysis}
              onChange={(value) =>
                handleChange("autoAnalysis", value)
              }
            />
          </div>
        </SettingsSection>

        <SettingsSection
          title="Notifications"
          description="Choose which compliance updates you receive."
          icon={Bell}
          iconStyle="bg-amber-100 text-amber-700"
        >
          <div className="divide-y divide-slate-100">
            <PreferenceRow
              title="Email Alerts"
              description="Receive important risk, audit and evidence notifications."
              icon={Bell}
              iconStyle="bg-amber-100 text-amber-700"
              checked={settings.emailAlerts}
              onChange={(value) =>
                handleChange("emailAlerts", value)
              }
            />

            <PreferenceRow
              title="Weekly Compliance Report"
              description="Receive a weekly summary of compliance activity."
              icon={FileBarChart}
              iconStyle="bg-emerald-100 text-emerald-700"
              checked={settings.weeklyReports}
              disabled={!canUseScheduledReports}
              badge={
                canUseScheduledReports
                  ? undefined
                  : "Requires Pro"
              }
              onChange={(value) =>
                handleChange("weeklyReports", value)
              }
            />
          </div>
        </SettingsSection>

        <SettingsSection
          title="Appearance"
          description="Current interface appearance."
          icon={Palette}
          iconStyle="bg-pink-100 text-pink-700"
        >
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Light Theme
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Optimized for enterprise compliance
                  workflows and dashboard readability.
                </p>
              </div>

              <span className="rounded-full bg-blue-100 px-4 py-2 text-xs font-bold text-blue-700">
                Active
              </span>
            </div>
          </div>
        </SettingsSection>

        <div className="flex items-center justify-end gap-4">
          {saved && (
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <Check size={18} />
              Settings saved
            </div>
          )}

          <button
            type="button"
            onClick={saveSettings}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>
    </AppShell>
  );
}

function SettingsSection({
  title,
  description,
  icon: Icon,
  iconStyle,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  iconStyle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center gap-4 border-b border-slate-200 bg-slate-50 p-6">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconStyle}`}
        >
          <Icon size={23} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-6">
        {children}
      </div>
    </section>
  );
}

function InputField({
  label,
  value,
  type = "text",
  readOnly = false,
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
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
