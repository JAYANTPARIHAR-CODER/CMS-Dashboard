import { NextResponse, NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

type BackendEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

async function requestBackend(
  path: string,
  accessToken: string,
  method = "GET",
) {
  return fetch(`${getBackendApiUrl()}${path}`, {
    method,
    headers: {
      Accept: "application/json",
      Cookie: `accessToken=${accessToken}`,
    },
    cache: "no-store",
  });
}

export async function GET(request: NextRequest) {
  try {
    let accessToken = request.cookies.get("accessToken")?.value;
    const refreshToken = request.cookies.get("refreshToken")?.value;

    if (!accessToken) {
      return NextResponse.json(
        { user: null, role: null, authorized: false },
        { status: 401 }
      );
    }

    let authResponse = await requestBackend("/auth/me", accessToken);
    let rotatedAccessToken: string | null = null;

    if (authResponse.status === 401 && refreshToken) {
      const refreshResponse = await fetch(`${getBackendApiUrl()}/auth/refresh`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Cookie: `refreshToken=${refreshToken}`,
        },
        cache: "no-store",
      });
      const refreshData =
        (await refreshResponse.json().catch(() => null)) as
          | BackendEnvelope<{ accessToken?: string }>
          | null;
      if (refreshResponse.ok && refreshData?.data?.accessToken) {
        accessToken = refreshData.data.accessToken;
        rotatedAccessToken = accessToken;
        authResponse = await requestBackend("/auth/me", accessToken);
      }
    }

    const authData =
      (await authResponse.json().catch(() => null)) as
        | BackendEnvelope<Record<string, unknown>>
        | null;

    if (!authResponse.ok || !authData?.data) {
      const response = NextResponse.json(
        {
          user: null,
          role: null,
          authorized: false,
          error: authData?.message || "Your session is no longer valid.",
        },
        { status: authResponse.status || 401 },
      );
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      response.cookies.delete("obrive_session");
      response.cookies.delete("obrive_role");
      response.cookies.delete("obrive_user_id");
      return response;
    }

    const cmsResponse = await requestBackend("/cms/me", accessToken);
    const cmsData =
      (await cmsResponse.json().catch(() => null)) as
        | BackendEnvelope<{ role?: string }>
        | null;

    if (!cmsResponse.ok || !cmsData?.data) {
      return NextResponse.json(
        {
          user: authData.data,
          role: authData.data.role ?? null,
          authorized: false,
          error: cmsData?.message || "This account does not have CMS access.",
        },
        { status: cmsResponse.status || 403 },
      );
    }

    const response = NextResponse.json({
      user: authData.data,
      role: authData.data.role ?? null,
      authorized: true,
    });
    if (rotatedAccessToken) {
      response.cookies.set("accessToken", rotatedAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 86400,
      });
    }
    return response;
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      {
        user: null,
        role: null,
        authorized: false,
        error: "Unable to validate your session with the backend.",
      },
      { status: 502 }
    );
  }
}