export type PlanKey = "free" | "starter" | "pro" | "enterprise";

export type PlanLimits = {
  workspaces: number | "unlimited";
  seats: number | "unlimited";
  documentsPerMonth: number | "unlimited";
  aiMessagesPerMonth: number | "unlimited";
  exportsPerMonth: number | "unlimited";
  historyDays: number;
  scheduledReports: boolean;
  integrations: boolean;
  sso: boolean;
};

export type PlanDefinition = {
  key: PlanKey;
  name: string;
  price: string;
  description: string;
  accent: string;
  badge: string;
  cta: string;
  highlights: string[];
  limits: PlanLimits;
};

export const PLAN_STORAGE_KEY = "plan";

export const plans: PlanDefinition[] = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    description: "For individuals testing the platform and exploring core compliance workflows.",
    accent: "from-slate-900 via-blue-900 to-indigo-900",
    badge: "Best for trying it out",
    cta: "Start Free",
    highlights: [
      "1 workspace",
      "1 seat",
      "25 documents per month",
      "25 AI messages per month",
      "Basic reports",
      "30-day history",
    ],
    limits: {
      workspaces: 1,
      seats: 1,
      documentsPerMonth: 25,
      aiMessagesPerMonth: 25,
      exportsPerMonth: 3,
      historyDays: 30,
      scheduledReports: false,
      integrations: false,
      sso: false,
    },
  },
  {
    key: "starter",
    name: "Starter",
    price: "$29",
    description: "For small teams that need more uploads, more AI usage, and PDF reports.",
    accent: "from-blue-600 via-indigo-600 to-violet-600",
    badge: "Small teams",
    cta: "Upgrade to Starter",
    highlights: [
      "3 seats",
      "200 documents per month",
      "200 AI messages per month",
      "Unlimited reports",
      "90-day history",
      "Email alerts",
    ],
    limits: {
      workspaces: 1,
      seats: 3,
      documentsPerMonth: 200,
      aiMessagesPerMonth: 200,
      exportsPerMonth: 50,
      historyDays: 90,
      scheduledReports: false,
      integrations: false,
      sso: false,
    },
  },
  {
    key: "pro",
    name: "Pro",
    price: "$79",
    description: "For operational compliance teams that need automation and collaboration.",
    accent: "from-slate-950 via-indigo-950 to-violet-900",
    badge: "Most popular",
    cta: "Go Pro",
    highlights: [
      "10 seats",
      "Unlimited documents",
      "1,000 AI messages per month",
      "Scheduled reports",
      "Integrations",
      "365-day history",
    ],
    limits: {
      workspaces: 3,
      seats: 10,
      documentsPerMonth: "unlimited",
      aiMessagesPerMonth: 1000,
      exportsPerMonth: "unlimited",
      historyDays: 365,
      scheduledReports: true,
      integrations: true,
      sso: false,
    },
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: "Custom",
    description: "For large organizations that need SSO, audit controls, and dedicated support.",
    accent: "from-emerald-600 via-teal-600 to-cyan-600",
    badge: "Best for scale",
    cta: "Contact Sales",
    highlights: [
      "Unlimited seats",
      "Unlimited workspaces",
      "SSO and role controls",
      "Audit logs",
      "Custom retention",
      "Dedicated onboarding",
    ],
    limits: {
      workspaces: "unlimited",
      seats: "unlimited",
      documentsPerMonth: "unlimited",
      aiMessagesPerMonth: "unlimited",
      exportsPerMonth: "unlimited",
      historyDays: 3650,
      scheduledReports: true,
      integrations: true,
      sso: true,
    },
  },
];

export function getPlan(planKey?: string | null) {
  return plans.find((plan) => plan.key === planKey) ?? plans[0];
}

export function formatLimit(
  value: number | "unlimited"
) {
  return value === "unlimited" ? "Unlimited" : value.toLocaleString();
}
