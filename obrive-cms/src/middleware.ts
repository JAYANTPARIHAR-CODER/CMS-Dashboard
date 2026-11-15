import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/dashboard", "/dashboard/(.*)"];
const PUBLIC_ROUTES = ["/login", "/"];

export async function middleware(request: NextRequest) {
  // ==========================================
  // DEVELOPMENT BYPASS: 
  // If running locally, skip the login screen and let them through
  if (process.env.NODE_ENV === "development") {
    return NextResponse.next();
  }
  // ==========================================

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
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://obrive.com/api";
      const validateResponse = await fetch(`${backendUrl}/auth/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cookie": `obrive_session=${sessionCookie}`,
        },
        credentials: "include",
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
    // If already logged in, redirect to dashboard
    if (sessionCookie) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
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