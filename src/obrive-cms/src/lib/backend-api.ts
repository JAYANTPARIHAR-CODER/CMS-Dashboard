const DEFAULT_BACKEND_API_URL =
  process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:5000/api"
    : "https://obrive.com/api";

export function getBackendApiUrl() {
  const configuredUrl =
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_BACKEND_API_URL;
  const normalizedUrl = configuredUrl.replace(/\/+$/, "");

  return normalizedUrl.endsWith("/api")
    ? normalizedUrl
    : `${normalizedUrl}/api`;
}
