import { api } from "@/lib/api";

export function getControlEvidence(
  companyControlId: number
) {
  return api.get(
    `/company-controls/${companyControlId}/evidence`
  );
}

export function getEvidence(
  evidenceId: number
) {
  return api.get(
    `/evidence/${evidenceId}`
  );
}

export function createEvidence(
  companyControlId: number,
  data: {
    title: string;
    description?: string;
    evidence_type?: string;
    document_id?: number;
  }
) {
  return api.post(
    `/company-controls/${companyControlId}/evidence`,
    data
  );
}

export function updateEvidence(
  evidenceId: number,
  data: {
    title?: string;
    description?: string;
    status?: string;
  }
) {
  return api.put(
    `/evidence/${evidenceId}`,
    data
  );
}

export function deleteEvidence(
  evidenceId: number
) {
  return api.delete(
    `/evidence/${evidenceId}`
  );
}