import { NextResponse, NextRequest } from "next/server";
import { getBackendApiUrl } from "@/lib/backend-api";

export async function GET(request: NextRequest) {
  try {
    // Check for session cookie
    const sessionCookie = request.cookies.get("obrive_session")?.value;

    if (!sessionCookie) {
      return NextResponse.json(
        { user: null, role: null, authorized: false },
        { status: 200 }
      );
    }

    // Forward to backend to validate session
    const validateResponse = await fetch(getBackendApiUrl("/auth/me"), {
      method: "GET",
      headers: {
        Cookie: `accessToken=${sessionCookie}`,
      },
    });

    if (!validateResponse.ok) {
      // Clear invalid session
      const response = NextResponse.json({ user: null, role: null, authorized: false });
      response.cookies.delete("obrive_session");
      response.cookies.delete("obrive_role");
      response.cookies.delete("obrive_user_id");
      return response;
    }

    const responseData = await validateResponse.json();
    const userData = responseData.data;

    return NextResponse.json({
      user: userData,
      role: userData?.role,
      authorized: true,
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      { user: null, role: null, authorized: false },
      { status: 500 }
    );
  }
}