import axios from "axios";
import { getApiBaseUrl } from "@/lib/api-base";

const API = axios.create({
  baseURL: getApiBaseUrl(),
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export async function getCompanyReport(companyId: number) {
  const response = await API.get(`/reports/company/${companyId}`);
  return response.data;
}

export async function downloadCompanyReport(companyId: number) {
  try {
    const response = await API.get(
      `/reports/company/${companyId}/pdf`,
      {
        responseType: "blob",
      }
    );

    return response.data as Blob;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data;
      const fallback =
        "You are not allowed to download this report.";

      if (data instanceof Blob) {
        const text = await data.text().catch(() => "");
        const parsed = parseDownloadError(text);
        throw new Error(parsed || fallback);
      }

      if (typeof data === "string") {
        const parsed = parseDownloadError(data);
        throw new Error(parsed || fallback);
      }

      if (data && typeof data === "object") {
        const detail = (data as { detail?: string }).detail;
        throw new Error(detail || fallback);
      }

      throw new Error(
        error.response?.status === 403
          ? fallback
          : error.message || "Failed to download report."
      );
    }

    throw error;
  }
}

function parseDownloadError(text: string) {
  if (!text) return "";

  try {
    const payload = JSON.parse(text) as {
      detail?: string;
      message?: string;
    };

    return payload.detail || payload.message || "";
  } catch {
    return text
      .replace(/^\{"detail":"?/, "")
      .replace(/"?\}$/, "")
      .replace(/\\"/g, '"')
      .trim();
  }
}
