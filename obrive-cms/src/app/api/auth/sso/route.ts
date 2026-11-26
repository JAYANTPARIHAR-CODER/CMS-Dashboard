
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

const ALLOWED_ROLES = ["supervisor", "admin", "super_admin"];

export async function POST(request: NextRequest) {
  try {
    // Accept the token from a POST form, never from the URL.
    const formData = await request.formData();
    const accessToken = formData.get("token");

    if (typeof accessToken !== "string" || !accessToken.trim()) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Validate the token using the existing backend authentication.
    const authResponse = await fetch(getBackendApiUrl("/auth/me"), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!authResponse.ok) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const responseData = await authResponse.json();
    const user = responseData.data;

    // Do not grant CMS access based only on a submitted role.
    const role = String(user?.role || "").toLowerCase();

    if (!user?.id || !ALLOWED_ROLES.includes(role)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Create the CMS session only after backend validation.
    const response = NextResponse.redirect(
      new URL("/dashboard", request.url),
      303
    );

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 86400,
    };

    response.cookies.set("obrive_session", accessToken, cookieOptions);
    response.cookies.set("obrive_role", role, cookieOptions);
    response.cookies.set("obrive_user_id", String(user.id), cookieOptions);

    return response;
  } catch (error) {
    console.error("CMS SSO error:", error);
    return NextResponse.redirect(new URL("/login", request.url));
  }
}
