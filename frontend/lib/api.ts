import { getToken, logout } from "./auth";
import { getApiBaseUrl } from "./api-base";

async function request(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = getToken();
  const API_URL = getApiBaseUrl();
  const url = `${API_URL}${endpoint}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text || `Request failed (${response.status})`;

    try {
      const data = JSON.parse(text) as {
        detail?: string;
        message?: string;
      };
      message = data.detail || data.message || message;
    } catch {
      // Keep the plain-text response when the API does not return JSON.
    }

    if (response.status === 401) {
      logout();
      window.location.href = "/login";
      throw new Error("Unauthorized");
    }

    throw new Error(message);
  }

  return response.json();
}

export const api = {
  get: (endpoint: string) => request(endpoint),

  post: (endpoint: string, body: unknown) =>
    request(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  put: (endpoint: string, body: unknown) =>
    request(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  delete: (endpoint: string) =>
    request(endpoint, {
      method: "DELETE",
    }),
};
