
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";
import { getEmployeePortalUrl } from "@/lib/employee-portal";

function redirectToEmployeePortal() {
  const response = NextResponse.redirect(getEmployeePortalUrl(), 303);
  response.cookies.delete("obrive_session");
  response.cookies.delete("obrive_role");
  response.cookies.delete("obrive_user_id");
  return response;
}

export async function POST(request: NextRequest) {
  try {
    // Accept the token from a POST form, never from the URL.
    const formData = await request.formData();
    const accessToken = formData.get("token");

    if (typeof accessToken !== "string" || !accessToken.trim()) {
      console.warn("CMS SSO rejected: POST did not include a token field");
      return redirectToEmployeePortal();
    }

    // Validate both identity and current CMS authorization on the backend.
    const authResponse = await fetch(getBackendApiUrl("/cms/me"), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!authResponse.ok) {
      console.warn("CMS SSO backend authorization rejected", {
        status: authResponse.status,
      });
      return redirectToEmployeePortal();
    }

    const responseData = await authResponse.json();
    const user = responseData.data;
    if (!user?.userId) {
      console.warn("CMS SSO backend response missing authorized user id", {
        dataFields:
          responseData?.data && typeof responseData.data === "object"
            ? Object.keys(responseData.data)
            : [],
      });
      return redirectToEmployeePortal();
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
    response.cookies.set("obrive_role", String(user.role || ""), cookieOptions);
    response.cookies.set("obrive_user_id", String(user.userId), cookieOptions);
    console.info("CMS SSO authorized and CMS session cookie issued", {
      role: String(user.role || "unknown"),
      httpOnly: cookieOptions.httpOnly,
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      path: cookieOptions.path,
      maxAgeSeconds: cookieOptions.maxAge,
    });

    return response;
  } catch (error) {
    console.error("CMS SSO failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return redirectToEmployeePortal();
  }
}
