import { api } from "@/lib/api";

export function getCompanies() {
  return api.get("/companies");
}
export function getCompanyFrameworks(companyId: number) {
  return api.get(`/companies/${companyId}/frameworks`);
}

export function getCompany(companyId: number) {
  return api.get(`/companies/${companyId}`);
}

export function createCompany(data: {
  name: string;
  industry: string;
  country?: string;
  company_size?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  logo_url?: string;
}) {
  return api.post("/companies", data);
}

export function updateCompany(
  companyId: number,
  data: any
) {
  return api.put(
    `/companies/${companyId}`,
    data
  );
}

export function deleteCompany(
  companyId: number
) {
  return api.delete(
    `/companies/${companyId}`
  );
}
