import { api } from "@/lib/api";

export type CompanyRole =
  | "OWNER"
  | "ADMIN"
  | "COMPLIANCE_MANAGER"
  | "AUDITOR"
  | "VIEWER";

export type CompanyMember = {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  role: CompanyRole;
  status: string;
  joined_at: string;
};

export type AddCompanyMemberRequest = {
  email: string;
  role: Exclude<CompanyRole, "OWNER">;
};

export function getCompanyMembers(
  companyId: number
): Promise<CompanyMember[]> {
  return api.get(
    `/companies/${companyId}/members`
  );
}

export function addCompanyMember(
  companyId: number,
  data: AddCompanyMemberRequest
): Promise<CompanyMember> {
  return api.post(
    `/companies/${companyId}/members`,
    data
  );
}

export function updateCompanyMemberRole(
  companyId: number,
  membershipId: number,
  role: Exclude<CompanyRole, "OWNER">
): Promise<CompanyMember> {
  return api.put(
    `/companies/${companyId}/members/${membershipId}`,
    { role }
  );
}

export function removeCompanyMember(
  companyId: number,
  membershipId: number
): Promise<{ message: string }> {
  return api.delete(
    `/companies/${companyId}/members/${membershipId}`
  );
}