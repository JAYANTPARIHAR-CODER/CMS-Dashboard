import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

async function validateCmsAccess(accessToken: string) {
  return fetch(`${getBackendApiUrl()}/cms/me`, {
    headers: {
      Accept: "application/json",
      Cookie: `accessToken=${accessToken}`,
    },
    cache: "no-store",
  });
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isDashboard = path === "/dashboard" || path.startsWith("/dashboard/");
  const isLogin = path === "/login";
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (!isDashboard && !isLogin) return NextResponse.next();

  if (!accessToken) {
    if (isDashboard) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  try {
    let activeAccessToken = accessToken;
    let accessResponse = await validateCmsAccess(activeAccessToken);

    if (accessResponse.status === 401 && refreshToken) {
      const refreshResponse = await fetch(
        `${getBackendApiUrl()}/auth/refresh`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Cookie: `refreshToken=${refreshToken}`,
          },
          cache: "no-store",
        },
      );
      const refreshData =
        (await refreshResponse.json().catch(() => null)) as
          | BackendEnvelope<{ accessToken?: string }>
          | null;

      if (refreshResponse.ok && refreshData?.data?.accessToken) {
        activeAccessToken = refreshData.data.accessToken;
        accessResponse = await validateCmsAccess(activeAccessToken);
      }
    }

    if (accessResponse.ok) {
      if (isLogin) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }

      const response = NextResponse.next();
      if (activeAccessToken !== accessToken) {
        response.cookies.set("accessToken", activeAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 86400,
        });
      }
      return response;
    }

    if (accessResponse.status >= 500) {
      return NextResponse.json(
        { message: "CMS access could not be verified. Please retry shortly." },
        { status: 503 },
      );
    }

    if (isLogin) {
      const response = NextResponse.next();
      if (accessResponse.status === 401) {
        response.cookies.delete("accessToken");
        response.cookies.delete("refreshToken");
      }
      return response;
    }

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      accessResponse.status === 403 ? "access" : "redirect",
      accessResponse.status === 403 ? "denied" : path,
    );
    return NextResponse.redirect(loginUrl);
  } catch (error) {
    console.error("CMS session validation failed", error);
    return NextResponse.json(
      { message: "CMS access could not be verified. Please retry shortly." },
      { status: 503 },
    );
  }
}

export const config = {
  matcher: ["/((?:login|dashboard).*)"],
};