import { api } from "@/lib/api";

export function generateTasks(companyId: number) {
  return api.post(
    `/remediation/generate/${companyId}`,
    {}
  );
}