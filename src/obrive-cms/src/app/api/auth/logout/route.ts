import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;
  let backendLogoutFailed = false;

  if (accessToken) {
    try {
      const backendResponse = await fetch(
        `${getBackendApiUrl()}/auth/logout`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Cookie: `accessToken=${accessToken}`,
          },
          cache: "no-store",
        },
      );
      backendLogoutFailed = !backendResponse.ok;
    } catch (error) {
      backendLogoutFailed = true;
      console.error("Backend logout request failed", error);
    }
  }

  const loginUrl = new URL("/login", request.url);
  if (backendLogoutFailed) loginUrl.searchParams.set("logout", "unconfirmed");

  const response = NextResponse.redirect(loginUrl);
  for (const cookieName of [
    "accessToken",
    "refreshToken",
    "obrive_session",
    "obrive_role",
    "obrive_user_id",
  ]) {
    response.cookies.delete(cookieName);
  }
  return response;
}