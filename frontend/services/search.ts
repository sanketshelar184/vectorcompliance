import { api } from "@/lib/api";

export function globalSearch(
  companyId: number,
  query: string
) {
  return api.get(
    `/search?q=${encodeURIComponent(query)}&company_id=${companyId}`
  );
}