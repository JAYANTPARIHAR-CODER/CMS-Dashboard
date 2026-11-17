import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Clear authentication cookies and redirect to login
    const response = NextResponse.redirect(new URL("/login", request.url));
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