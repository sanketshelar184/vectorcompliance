import { api } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api-base";

const API_URL = getApiBaseUrl();

export async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Invalid email or password");
  }

  return response.json();
}

export async function register(
  full_name: string,
  email: string,
  password: string
) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      full_name,
      email,
      password,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Registration failed");
  }

  return response.json();
}

export function getCurrentUserProfile() {
  return api.get("/auth/me") as Promise<{
    id: number;
    full_name: string;
    email: string;
    plan_tier: string;
    account_role: string;
    is_owner: boolean;
  }>;
}

export function updateCurrentUserProfile(payload: {
  full_name: string;
}) {
  return api.put("/auth/me", payload) as Promise<{
    id: number;
    full_name: string;
    email: string;
    plan_tier: string;
    account_role: string;
    is_owner: boolean;
  }>;
}

export async function verifyEmail(token: string) {
  const response = await fetch(
    `${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Verification failed");
  }

  return data;
}

export async function forgotPassword(email: string) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Unable to request password reset");
  }

  return data;
}

export async function resetPassword(token: string, new_password: string) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      new_password,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Unable to reset password");
  }

  return data;
}
