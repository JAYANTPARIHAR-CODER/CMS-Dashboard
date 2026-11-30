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

    // Verify CMS permission before returning the user's profile details.
    const validateResponse = await fetch(getBackendApiUrl("/cms/me"), {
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

    const profileResponse = await fetch(getBackendApiUrl("/auth/me"), {
      method: "GET",
      headers: {
        Cookie: `accessToken=${sessionCookie}`,
      },
      cache: "no-store",
    });

    if (!profileResponse.ok) {
      const response = NextResponse.json(
        { user: null, role: null, authorized: false },
        { status: 200 }
      );
      response.cookies.delete("obrive_session");
      response.cookies.delete("obrive_role");
      response.cookies.delete("obrive_user_id");
      return response;
    }

    const responseData = await profileResponse.json();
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
