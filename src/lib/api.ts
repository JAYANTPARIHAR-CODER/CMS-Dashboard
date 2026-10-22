// Base API URL already includes /api
const BASE_URL =
  typeof window !== "undefined"
    ? "/api" // Let Next.js rewrites handle the proxying
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Export for use in components (already includes /api)
export const API_BASE_URL = BASE_URL;

type FetchOptions = RequestInit & {
  retry?: boolean;
};

let isRedirecting = false;

export function clearAuthStorage() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem("token");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
  sessionStorage.removeItem("audio-room-session");
  window.dispatchEvent(new Event("auth:logout"));
}

export async function apiFetch(endpoint: string, options: FetchOptions = {}) {
  const { retry = true, ...rest } = options;

  // Get token from localStorage for fallback if cookie is not sent/working
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || localStorage.getItem("accessToken")
      : null;
  const headers = new Headers(rest.headers);
  if (!(rest.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...rest,
      cache: "no-store",
      credentials: "include",
      headers,
    });

    const isAuthEndpoint =
      endpoint.startsWith("/auth/login") ||
      endpoint.startsWith("/auth/client/login") ||
      endpoint.startsWith("/auth/register") ||
      endpoint.startsWith("/auth/forgot-password") ||
      endpoint.startsWith("/auth/verify-otp") ||
      endpoint.startsWith("/auth/reset-password") ||
      endpoint.startsWith("/auth/refresh");

    //  If access token expired on protected endpoints (usually 401)
    if (response.status === 401 && retry && !isAuthEndpoint) {
      const refreshed = await refreshAccessToken();

      if (refreshed) {
        // Retry original request ONCE
        return apiFetch(endpoint, { ...options, retry: false });
      } else {
        clearAuthStorage();

        if (typeof window !== "undefined" && !isRedirecting) {
          const currentPath = window.location.pathname;
          const isCommunityForum =
            currentPath.startsWith("/community-forum");
          const isAuthMe = endpoint.includes("/auth/me");
          const isAuthPage =
            currentPath === "/employee-login" ||
            currentPath === "/client-login" ||
            currentPath.startsWith("/forgot-password") ||
            currentPath.startsWith("/reset-password");

          if (!isAuthPage && !(isCommunityForum && isAuthMe)) {
            isRedirecting = true;
            const isClientRoute =
              currentPath.startsWith("/client") ||
              currentPath.includes("/dashboard/client");
            window.location.href = isClientRoute
              ? "/client-login"
              : "/employee-login";
          }
        }

        return Promise.reject(new Error("Session expired"));
      }
    }

    return response;
  } catch (error) {
    if (typeof window !== "undefined" && isRedirecting) {
      return new Response(
        JSON.stringify({ success: false, message: "Redirecting" }),
        {
          status: 499,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
    throw error;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include", // sends refresh token cookie
      });

      if (!res.ok) return false;

      const data = await res.json().catch(() => null);

      if (typeof window !== "undefined" && data?.data?.accessToken) {
        localStorage.setItem("accessToken", data.data.accessToken);
        localStorage.setItem("token", data.data.accessToken);
      }

      return true;
    } catch (_error) {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

//1. these functions are used in the app to make API calls with automatic token refresh handling.
//2. apiFetch is the main function that components will use to call APIs. It automatically includes the access token from localStorage (for fallback) and handles 401 responses by trying to refresh the token and retrying the request once.
//3. refreshAccessToken is a helper function that calls the refresh endpoint to get a new access token. It returns true if successful, false otherwise.
