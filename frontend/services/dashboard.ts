import { api } from "@/lib/api";

export function getDashboardStats(companyId: number) {
  return api.get(`/dashboard/company/${companyId}`);
}

export function getOverviewStats() {
  return api.get("/dashboard");
}
