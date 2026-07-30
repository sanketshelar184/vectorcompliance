import { api } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api-base";

const API_URL = getApiBaseUrl();

export function getDocuments(
  companyId: number
) {
  return api.get(
    `/documents/company/${companyId}`
  );
}

export async function uploadDocument(
  companyId: number,
  file: File
) {
  const token =
    localStorage.getItem("token");

  const formData = new FormData();

  formData.append(
    "company_id",
    String(companyId)
  );

  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/documents/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  const responseText =
    await response.text();

  if (!response.ok) {
    throw new Error(
      responseText ||
        "Unable to upload document."
    );
  }

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}

export function deleteDocument(
  documentId: number
) {
  return api.delete(
    `/documents/${documentId}`
  );
}
