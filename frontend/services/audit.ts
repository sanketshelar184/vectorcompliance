import { api } from "@/lib/api";

/* -----------------------------
   Audits
------------------------------ */

export function getAudits(companyId: number) {
  return api.get(`/audits/company/${companyId}`);
}

export function getAudit(auditId: number) {
  return api.get(`/audits/${auditId}`);
}

export function createAudit(data: {
  company_id: number;
  framework_id?: number | null;
  title: string;
  description?: string;
  audit_type: string;
  scheduled_date?: string | null;
  auditor_id?: number | null;
}) {
  return api.post("/audits", data);
}

export function updateAudit(
  auditId: number,
  data: any
) {
  return api.put(`/audits/${auditId}`, data);
}

export function deleteAudit(
  auditId: number
) {
  return api.delete(`/audits/${auditId}`);
}

/* -----------------------------
   Findings
------------------------------ */

export function getFindings(
  auditId: number
) {
  return api.get(`/audits/${auditId}/findings`);
}

export function createFinding(data: {
  audit_id: number;
  control_id?: number | null;
  risk_id?: number | null;
  title: string;
  description?: string;
  severity: string;
  recommendation?: string;
}) {
  return api.post("/audits/findings", data);
}

export function updateFinding(
  findingId: number,
  data: any
) {
  return api.put(
    `/audits/findings/${findingId}`,
    data
  );
}

export function deleteFinding(
  findingId: number
) {
  return api.delete(
    `/audits/findings/${findingId}`
  );
}