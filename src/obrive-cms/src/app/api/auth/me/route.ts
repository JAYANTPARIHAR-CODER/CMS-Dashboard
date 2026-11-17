import { NextResponse, NextRequest } from "next/server";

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
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://obrive.com/api";

    const validateResponse = await fetch(`${backendUrl}/auth/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cookie": `obrive_session=${sessionCookie}`,
      },
      credentials: "include",
    });

    if (!validateResponse.ok) {
      // Clear invalid session
      const response = NextResponse.json({ user: null, role: null, authorized: false });
      response.cookies.delete("obrive_session");
      response.cookies.delete("obrive_role");
      response.cookies.delete("obrive_user_id");
      return response;
    }

    const userData = await validateResponse.json();

    return NextResponse.json({
      user: userData.user,
      role: userData.user?.role,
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