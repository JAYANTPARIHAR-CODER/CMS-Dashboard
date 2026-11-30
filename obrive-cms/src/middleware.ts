import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";
import { getEmployeePortalUrl } from "@/lib/employee-portal";

function redirectToEmployeePortal() {
  const response = NextResponse.redirect(getEmployeePortalUrl());
  response.cookies.delete("obrive_session");
  response.cookies.delete("obrive_role");
  response.cookies.delete("obrive_user_id");
  return response;
}

export async function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get("obrive_session")?.value;

  if (!sessionCookie) {
    return redirectToEmployeePortal();
  }

  try {
    const validateResponse = await fetch(getBackendApiUrl("/cms/me"), {
      method: "GET",
      headers: { Authorization: `Bearer ${sessionCookie}` },
      cache: "no-store",
    });

    if (validateResponse.ok) return NextResponse.next();
  } catch {
    // Fail closed if the backend cannot confirm the account and CMS permission.
  }

  return redirectToEmployeePortal();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
