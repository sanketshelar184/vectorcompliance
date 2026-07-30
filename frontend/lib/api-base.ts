export function getApiBaseUrl() {
  const configured =
    process.env.NEXT_PUBLIC_API_URL?.trim();

  if (configured) {
    return configured.replace(/\/$/, "");
  }

  if (typeof window !== "undefined") {
    const { hostname, protocol } = window.location;

    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1"
    ) {
      return `${protocol}//${hostname}:8000`;
    }
  }

  return "";
}
