import { api } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api-base";
import { getToken, logout } from "@/lib/auth";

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
  const token = getToken();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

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
    let message =
      responseText || "Unable to upload document.";

    try {
      const data = JSON.parse(responseText) as {
        detail?: string;
        message?: string;
      };
      message = data.detail || data.message || message;
    } catch {
      // Keep a plain-text API error.
    }

    if (response.status === 401) {
      logout();
      window.location.href = "/login";
    }

    throw new Error(message);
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
