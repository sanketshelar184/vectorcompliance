const TOKEN_KEY = "token";

export function saveToken(token: string) {
  if (typeof window === "undefined") return;

  localStorage.setItem(TOKEN_KEY, token);

  localStorage.removeItem("companyId");
  localStorage.removeItem("user");
  localStorage.removeItem("userName");
  localStorage.removeItem("role");
}

export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(TOKEN_KEY);
}

export function logout() {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("companyId");
  localStorage.removeItem("user");
  localStorage.removeItem("userName");
  localStorage.removeItem("role");
}

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return getToken() !== null;
}