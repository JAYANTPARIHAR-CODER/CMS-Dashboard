import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

const PROTECTED_ROUTES = ["/dashboard", "/dashboard/(.*)"];
const PUBLIC_ROUTES = ["/login", "/"];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_ROUTES.some((route) => new RegExp(`^${route}$`).test(path));
  const isPublic = PUBLIC_ROUTES.includes(path);

  // Check for session
  const sessionCookie = request.cookies.get("obrive_session")?.value;

  if (isProtected) {
    if (!sessionCookie) {
      // Redirect to login
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }

    // Validate session with backend before allowing access
    try {
      const validateResponse = await fetch(getBackendApiUrl("/cms/me"), {
        method: "GET",
        headers: {
          Cookie: `accessToken=${sessionCookie}`,
        },
      });

      if (!validateResponse.ok) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", path);
        return NextResponse.redirect(loginUrl);
      }
    } catch (error) {
      // On validation failure, redirect to login
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  if (isPublic) {
    // Only redirect existing sessions after confirming current CMS access.
    if (path === "/login" && sessionCookie) {
      try {
        const validateResponse = await fetch(getBackendApiUrl("/cms/me"), {
          method: "GET",
          headers: { Cookie: `accessToken=${sessionCookie}` },
          cache: "no-store",
        });
        if (validateResponse.ok) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      } catch {
        // Keep the login page available when validation cannot reach the backend.
      }
    }
    // If there's a redirect param from login, include it
    const redirectPath = request.nextUrl.searchParams.get("redirect");
    // No action needed, let the page handle it
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?:login|dashboard).*)"],
};
