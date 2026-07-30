import { api } from "@/lib/api";

export function getRisks(companyId: number) {
  return api.get(`/risks/company/${companyId}`);
}   