import { NextResponse } from "next/server";
import { getEmployeePortalUrl } from "@/lib/employee-portal";

export async function GET() {
  try {
    // Clear the CMS session and return to the Employee Portal.
    const response = NextResponse.redirect(getEmployeePortalUrl());
    response.cookies.delete("obrive_session");
    response.cookies.delete("obrive_role");
    response.cookies.delete("obrive_user_id");
    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
