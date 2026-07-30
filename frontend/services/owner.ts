import { api } from "@/lib/api";

export type OwnerProfile = {
  id: number;
  full_name: string;
  email: string;
  plan_tier: string;
  account_role: string;
  is_owner: boolean;
};

export type OwnerCompanySummary = {
  id: number;
  name: string;
  document_count: number;
  member_count: number;
};

export type OwnerDashboardSummary = {
  total_companies: number;
  total_documents: number;
  total_members: number;
  companies: OwnerCompanySummary[];
};

export type OwnerUserSummary = {
  id: number;
  full_name: string;
  email: string;
  company_count: number;
  document_count: number;
};

export type OwnerUsersResponse = {
  total_users: number;
  users: OwnerUserSummary[];
};

export type OwnerDashboardInsightsResponse = {
  metrics: Array<{
    label: string;
    value: string;
    detail?: string | null;
  }>;
  companies: Array<{
    id: number;
    name: string;
    company_size?: string | null;
    industry: string;
    documents: number;
    risks: number;
    audits: number;
    average_score: number;
  }>;
  status: {
    risks: {
      total: number;
      open: number;
      in_progress: number;
      completed: number;
    };
    audits: {
      total: number;
      open: number;
      in_progress: number;
      completed: number;
    };
    evidence: {
      total: number;
      pending: number;
      verified: number;
      rejected: number;
    };
    tasks: {
      total: number;
      open: number;
      in_progress: number;
      completed: number;
    };
  };
  recent_activity: Array<{
    time: string;
    event: string;
  }>;
  health: Array<{
    label: string;
    value: string;
  }>;
};

export type TeamInvite = {
  id: number;
  email: string;
  role: string;
  token: string;
  status: string;
  invited_by: number | null;
  accepted_by: number | null;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
};

export async function getOwnerProfile() {
  return api.get("/owner/me") as Promise<OwnerProfile>;
}

export async function getOwnerDashboardSummary() {
  return api.get("/owner/dashboard/summary") as Promise<OwnerDashboardSummary>;
}

export async function getOwnerUsers() {
  return api.get("/owner/users") as Promise<OwnerUsersResponse>;
}

export async function getOwnerDashboardInsights() {
  return api.get("/owner/dashboard/insights") as Promise<OwnerDashboardInsightsResponse>;
}

export async function listTeamInvites() {
  return api.get("/owner/team/invites") as Promise<TeamInvite[]>;
}

export async function createTeamInvite(payload: {
  email: string;
  role: string;
}) {
  return api.post("/owner/team/invites", payload) as Promise<TeamInvite>;
}
