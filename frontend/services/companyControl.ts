import { api } from "@/lib/api";

export function getCompanyControl(id: number) {
  return api.get(`/company-controls/${id}`);
}

export function getCompanyControls(
  companyFrameworkId: number
) {
  return api.get(
    `/company-controls/company-framework/${companyFrameworkId}`
  );
}