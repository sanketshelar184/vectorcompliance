export function getApiBaseUrl() {
  const configured =
    process.env.NEXT_PUBLIC_API_URL?.trim();

  if (typeof window !== "undefined") {
    const { hostname, protocol } = window.location;

    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1"
    ) {
      return configured?.replace(/\/$/, "") ??
        `${protocol}//${hostname}:8000`;
    }

    // Keep browser requests on the frontend origin. Next.js proxies them
    // to the configured backend, avoiding cross-site browser restrictions.
    return "/api";
  }

  if (configured) {
    return configured.replace(/\/$/, "");
  }

  return "";
}
