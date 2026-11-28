import { NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const authResponse = await fetch(`${getBackendApiUrl()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const authData = await authResponse.json().catch(() => null);
    if (!authResponse.ok) {
      return NextResponse.json(
        { error: authData?.message || "Invalid credentials" },
        { status: authResponse.status }
      );
    }

    const accessToken = authData?.data?.accessToken;
    const refreshToken = authData?.data?.refreshToken;
    const user = authData?.data?.user;

    if (!accessToken || !user) {
      return NextResponse.json(
        { error: "The backend login response did not include a valid session." },
        { status: 502 }
      );
    }

    const cmsAccessResponse = await fetch(`${getBackendApiUrl()}/cms/me`, {
      headers: {
        Accept: "application/json",
        Cookie: `accessToken=${accessToken}`,
      },
      cache: "no-store",
    });
    const cmsAccessData = await cmsAccessResponse.json().catch(() => null);

    if (!cmsAccessResponse.ok) {
      return NextResponse.json(
        { error: cmsAccessData?.message || "This account does not have CMS access." },
        { status: cmsAccessResponse.status }
      );
    }

    const response = NextResponse.json({
      success: true,
      authorized: true,
      user,
    });

    response.cookies.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400, // 24 hours
    });

    if (refreshToken) {
      response.cookies.set("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 86400,
      });
    }

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to connect to the authentication service." },
      { status: 502 }
    );
  }
}